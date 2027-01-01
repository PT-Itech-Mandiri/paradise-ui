// controls.mjs [axe] [frames] [style,style] [light,dark] [only=id,id]: every control you feel on its own page, before, while and after a hand
// uses it: axe, whether anything on the page moves, and what a frame costs while it is dragged.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { DO } from "./acts.mjs";
import { site } from "./browser.mjs";
import { slow } from "./slow.mjs";

const args = process.argv.slice(2);
const want = (a) => args.includes(a) || !args.some((x) => ["axe", "frames"].includes(x));
const styles = (
  args.find((a) => /^(lobby|steel|outline|pop|console|linen|foundry|brand)/.test(a)) ?? "console"
).split(",");
const modes = (args.find((a) => /^(light|dark)/.test(a)) ?? "light,dark").split(",");
const only = args
  .find((a) => a.startsWith("only="))
  ?.slice(5)
  .split(",");
const axe = readFileSync(
  resolve(import.meta.dirname, "../node_modules/axe-core/axe.min.js"),
  "utf8",
);
const { go, end } = await site(Number(process.env.PORT ?? 4479));
let bad = 0;
const check = (ok, what) => {
  if (!ok) bad += 1;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
};
/** The same hand in real time. */
const live = (p) => {
  const s = { x: 400, y: 100 };
  s.frame = () => p.waitForTimeout(16);
  s.rest = (ms) => p.waitForTimeout(ms);
  s.at = async (x, y) => {
    [s.x, s.y] = [x, y];
    await p.mouse.move(x, y);
  };
  s.to = async (x, y, ms = 300) => {
    const [sx, sy, k] = [s.x, s.y, Math.max(1, Math.round(ms / 8))];
    for (let i = 1; i <= k; i++) await s.at(sx + ((x - sx) * i) / k, sy + ((y - sy) * i) / k);
  };
  s.middle = async (l, dx = 0.5, dy = 0.45) =>
    ((b) => [b.x + b.width * dx, b.y + b.height * dy])(await l.boundingBox());
  s.tap = async (l, hold = 90, dx, dy) => (
    await s.at(...(await s.middle(l, dx, dy))),
    await p.mouse.down(),
    await s.rest(hold),
    await p.mouse.up()
  );
  s.pull = async (l, [dx, dy], ms, [ax, ay] = [0.5, 0.5]) => {
    await s.at(...(await s.middle(l, ax, ay)));
    await p.mouse.down();
    const [x, y] = [s.x, s.y];
    for (let i = 0; i < 2; i++) {
      await s.to(x + dx, y + dy, ms);
      await s.to(x, y, ms);
    }
    await p.mouse.up();
  };
  s.turn = async (l, radius, from, to) => {
    const [cx, cy] = await s.middle(l, 0.5, 0.5);
    const on = (deg) => [
      cx + Math.sin((deg * Math.PI) / 180) * radius,
      cy - Math.cos((deg * Math.PI) / 180) * radius,
    ];
    await s.at(...on(from));
    await p.mouse.down();
    for (let i = 0; i <= 100; i++)
      await s.at(...on(from + (to - from) * Math.sin((i / 100) * Math.PI)));
    await p.mouse.up();
  };
  return s;
};
if (want("frames")) {
  for (const [id, [find, act]] of Object.entries(DO)) {
    if (only && !only.includes(id)) continue;
    const p = await go(
      `components/${id}`,
      { style: styles[0], mode: modes[0] },
      { width: 900, height: 800 },
      { motion: true, wait: 300 },
    );
    // The unseen thumbs of Base UI go along with the finger, and the browser counts that as a page that moves. They stand still
    // here, so that what is left is what someone would see.
    await p.addStyleTag({
      content: "[data-slot=range-faders] [data-index] { inset-inline-start: 0 !important }",
    });
    const l = find(p);
    const cdp = await p.context().newCDPSession(p);
    await cdp.send("Performance.enable");
    const metrics = async () =>
      Object.fromEntries(
        (await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]),
      );
    await p.evaluate(() => {
      window.frames = [];
      window.shifts = 0;
      let last = performance.now();
      const tick = (t) => (
        window.frames.push(t - last),
        (last = t),
        (window.ticking = requestAnimationFrame(tick))
      );
      requestAnimationFrame(tick);
      window.moved = new Set();
      new PerformanceObserver((list) =>
        list.getEntries().forEach((e) => {
          window.shifts += e.value;
          e.sources.forEach((x) =>
            window.moved.add(
              `${x.node?.nodeName} ${x.node?.className ?? x.node?.textContent}`.slice(0, 80),
            ),
          );
        }),
      ).observe({ type: "layout-shift" });
      const part = document.querySelector("[data-stage] [data-feel]");
      const box = () =>
        ((r) => [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 2) / 2).join())(
          part.getBoundingClientRect(),
        );
      window.was = box();
      window.now = () => [box(), document.documentElement.scrollHeight];
      window.high = document.documentElement.scrollHeight;
    });
    const a = await metrics();
    try {
      await act(live(p), l);
      // A download runs on by itself after the finger is gone.
      await p.waitForTimeout(id === "download-morph-button" ? 1500 : 250);
    } catch (e) {
      check(false, `${id}: ${e.message.slice(0, 120)}`);
    }
    const z = await metrics();
    const r = await p.evaluate(() => {
      cancelAnimationFrame(window.ticking);
      const f = window.frames.slice(2).sort((x, y) => x - y);
      const [box, high] = window.now();
      return {
        n: f.length,
        half: f[Math.floor(f.length / 2)],
        most: f[Math.floor(f.length * 0.95)],
        shifts: window.shifts,
        moved: [...window.moved].join(" | "),
        still: box === window.was && high === window.high,
        box: `${window.was} > ${box}`,
      };
    });
    const each = (k) => ((z[k] - a[k]) / Math.max(1, r.n)) * 1000;
    const busy = each("ScriptDuration") + each("LayoutDuration") + each("RecalcStyleDuration");
    // Eight thousandths of a second leave half of a frame free, also on this small server without a graphics card.
    check(
      busy < 8 && r.shifts < 0.001 && r.still,
      `${id.padEnd(22)} ${r.n} frames, ${r.half.toFixed(1)} ms each, 95 % under ${r.most.toFixed(1)}, our work ${busy.toFixed(2)} ms a frame, ${((z.LayoutCount - a.LayoutCount) / r.n).toFixed(2)} layouts a frame${r.shifts ? `, page moved ${r.shifts.toFixed(4)} by ${r.moved}` : ""}${r.still ? "" : `, its box changed ${r.box}`}`,
    );
    await p.context().close();
  }
}
if (want("axe")) {
  const todo = styles.flatMap((style) =>
    modes.flatMap((mode) =>
      Object.entries(DO).map(([id, [find, act]]) => ({ style, mode, id, find, act })),
    ),
  );
  const one = async ({ style, mode, id, find, act }) => {
    if (only && !only.includes(id)) return;
    const p = await go(
      `components/${id}`,
      { style, mode },
      { width: 900, height: 800 },
      { motion: true, wait: 150 },
    );
    const s = await slow(p, { hand: false });
    await p.evaluate(axe);
    const look = async (when) => {
      const { violations } = await p.evaluate(() =>
        globalThis.axe.run(document.querySelector("[data-stage]"), { resultTypes: ["violations"] }),
      );
      const v = violations.filter((x) => ["serious", "critical"].includes(x.impact));
      if (v.length)
        check(
          false,
          `axe ${id} ${when}, ${style} ${mode}: ${v.map((x) => `${x.id} ${x.nodes[0].target.join(" ").slice(0, 90)} ${(x.nodes[0].any[0]?.message ?? "").slice(0, 150)}`).join("; ")}`,
        );
      return !v.length;
    };
    let ok = await look("at rest");
    await act(s, find(p));
    await s.rest(1500);
    ok = (await look("after it was used")) && ok;
    if (ok) check(true, `axe ${id}, ${style} ${mode}`);
    await p.context().close();
  };
  // Nothing is timed here, so several pages can be open at once: LANES=4 where there are processors for it.
  const lane = async () => {
    for (let next = todo.shift(); next; next = todo.shift())
      await one(next).catch((e) =>
        check(false, `axe ${next.id}, ${next.style} ${next.mode}: ${e.message.slice(0, 200)}`),
      );
  };
  await Promise.all(Array.from({ length: Number(process.env.LANES ?? 1) }, lane));
}
await end();
console.log(bad ? `\n${bad} of the checks failed` : "\nall good");
process.exit(bad ? 1 : 0);
