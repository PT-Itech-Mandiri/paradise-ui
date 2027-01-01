// pace-show.mjs [scene,scene] [phone]: how long the frames are while someone plays with the showpieces, in real time with
// the processor four times slower. There is no graphics card here, so painting counts as well: a phone does better.
import { appendFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { site } from "./browser.mjs";
import { PLAYS } from "./plays.mjs";

const args = process.argv.slice(2);
const phone = args.includes("phone");
const slower = Number(process.env.SLOWER ?? 4);
const only = args.find((a) => a !== "phone")?.split(",") ?? Object.keys(PLAYS);
const OUT = resolve(import.meta.dirname, "../../out/show");
mkdirSync(OUT, { recursive: true });
const { go, end } = await site(Number(process.env.PORT ?? 4500 + (process.pid % 400)));
/** With TRACE=1: the longest pieces of work and what was in them. */
function tasks(all) {
  const main = all.find((e) => e.name === "UpdateLayoutTree");
  const own = all.filter((e) => e.ph === "X" && e.pid === main?.pid && e.tid === main.tid);
  for (const t of own
    .filter((e) => e.name === "RunTask")
    .toSorted((a, b) => (b.tdur ?? 0) - (a.tdur ?? 0))
    .slice(0, 4)) {
    const parts = {};
    for (const e of own)
      if (e !== t && e.ts >= t.ts && e.ts < t.ts + t.dur && e.dur > 400)
        parts[e.name] = (parts[e.name] ?? 0) + (e.tdur ?? 0) / 1000;
    const styled = own.reduce(
      (n, e) => n + (e.ts >= t.ts && e.ts < t.ts + t.dur ? (e.args?.elementCount ?? 0) : 0),
      0,
    );
    console.log(
      `  ${((t.tdur ?? 0) / 1000).toFixed(0)} ms of work (${(t.dur / 1000).toFixed(0)} ms on the clock) at ${((t.ts - own[0].ts) / 1000).toFixed(0)}, ${styled} elements styled:`,
      Object.entries(parts)
        .toSorted((a, b) => b[1] - a[1])
        .slice(0, 9)
        .map(([n, ms]) => `${n} ${ms.toFixed(0)}`)
        .join(", "),
    );
  }
}
const smooth = (t) => t * t * (3 - 2 * t);
for (const id of only) {
  const p = await go(
    PLAYS[id].path,
    {},
    phone ? { width: 390, height: 780 } : { width: 1180, height: 900 },
    { motion: true, wait: 900, touch: phone },
  );
  const cdp = await p.context().newCDPSession(p);
  await cdp.send("Performance.enable");
  await p.evaluate(() => {
    const s = document.querySelector("[data-stage]");
    s.style.scrollMarginTop = "68px";
    s.scrollIntoView({ block: "start" });
  });
  const stage = await p.locator("[data-stage]").boundingBox();
  const clip = {
    x: Math.max(0, stage.x),
    y: Math.max(0, stage.y),
    width: stage.width,
    height: stage.height,
  };
  let at = [clip.x + clip.width / 2, clip.y + 20];
  const run = (ms) => p.waitForTimeout(ms);
  const hand = {
    p,
    clip,
    run,
    mark() {},
    async to(x, y, ms = 420) {
      const [sx, sy] = at;
      const began = Date.now();
      for (let s = 0; s < 1;) {
        s = Math.min(1, (Date.now() - began) / ms);
        at = [sx + (x - sx) * smooth(s), sy + (y - sy) * smooth(s)];
        await p.mouse.move(...at);
        await run(12);
      }
    },
    down: () => p.mouse.down(),
    up: () => p.mouse.up(),
    async click(l, ms = 380) {
      const b = await l.boundingBox();
      await hand.to(b.x + b.width / 2, b.y + b.height / 2, ms);
      await p.mouse.down();
      await run(70);
      await p.mouse.up();
    },
  };
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: slower });
  await p.evaluate(() => {
    globalThis.frames = [];
    let last = 0;
    const tick = (now) => {
      if (last) globalThis.frames.push(now - last);
      last = now;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    globalThis.shifts = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) globalThis.shifts += e.value;
    }).observe({ type: "layout-shift", buffered: false });
  });
  const cost = async () =>
    Object.fromEntries(
      (await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]),
    );
  if (process.env.TRACE)
    await p
      .context()
      .browser()
      .startTracing(p, {
        categories: [
          "devtools.timeline",
          "disabled-by-default-devtools.timeline",
          "v8",
          "cc",
          "blink",
          "toplevel.flow",
        ],
      });
  const before = await cost();
  try {
    await PLAYS[id].play(hand);
  } catch (e) {
    console.log("ERR", id, String(e).slice(0, 300));
  }
  const after = await cost();
  if (process.env.TRACE)
    tasks(JSON.parse(String(await p.context().browser().stopTracing())).traceEvents);
  const [f, shifts] = await p.evaluate(() => [globalThis.frames, globalThis.shifts]);
  const sorted = f.toSorted((a, b) => a - b);
  const part = (q) => (sorted[Math.floor((sorted.length - 1) * q)] ?? 0).toFixed(1);
  const each = (name) => (((after[name] - before[name]) * 1000) / f.length).toFixed(1);
  const line = `${id}${phone ? " phone" : ""}: ${f.length} frames, half under ${part(0.5)} ms, 95 of 100 under ${part(0.95)} ms, longest ${part(1)} ms, over 25 ms: ${f.filter((ms) => ms > 25).length}; main thread per frame ${each("TaskDuration")} ms (script ${each("ScriptDuration")}, style ${each("RecalcStyleDuration")}, layout ${each("LayoutDuration")}); layout shift ${shifts.toFixed(4)}`;
  console.log(line);
  appendFileSync(resolve(OUT, "pace.txt"), `${line}\n`);
  await p.context().close();
}
await end();
