// play.mjs <scene,scene> [style] [light|dark] [phone] [film]: someone plays with the showpieces, one frame at a time. Every
// frame is a sixtieth of a second, however slow this machine is. Strips of single frames at real size, and with `film` a
// film, in out/show. The frames themselves stay in the temporary folder.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { launch, site } from "./browser.mjs";
import { PLAYS } from "./plays.mjs";

const [which = "", ...rest] = process.argv.slice(2);
const mode = rest.includes("dark") ? "dark" : "light";
const phone = rest.includes("phone");
const film = rest.includes("film");
const style = rest.find((a) => !["light", "dark", "phone", "film"].includes(a)) ?? "lobby";
const OUT = resolve(import.meta.dirname, "../../out/show");
mkdirSync(OUT, { recursive: true });
const TMP = mkdtempSync(join(tmpdir(), "play-"));
const MS = 1000 / 60;
const { go, end } = await site(Number(process.env.PORT ?? 4500 + (process.pid % 400)));
const sheets = await launch();
const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
for (const id of which ? which.split(",") : Object.keys(PLAYS)) {
  const scene = PLAYS[id];
  // What happens over the whole page is filmed there.
  const size = phone
    ? { width: 390, height: 780 }
    : scene.full
      ? { width: 900, height: 760 }
      : { width: 1180, height: 900 };
  const p = await go(scene.path, { style, mode }, size, {
    motion: true,
    wait: 700,
    touch: phone,
    scale: phone ? 2 : 1,
  });
  await p.addStyleTag({
    content: "[data-stage]{border-color:transparent!important;padding:0!important}",
  });
  await p.clock.install();
  // Nothing moves unless a frame is taken.
  await p.clock.pauseAt(new Date(Date.now() + 2000));
  const cdp = await p.context().newCDPSession(p);
  await cdp.send("Animation.enable");
  await cdp.send("Animation.setPlaybackRate", { playbackRate: 0 });
  await p.evaluate(
    (bar) => {
      const s = document.querySelector("[data-stage]");
      s.style.scrollMarginTop = bar;
      s.scrollIntoView({ block: "start" });
      // The bar of a phone has two rows.
    },
    phone ? "116px" : "68px",
  );
  await p.evaluate(() => {
    const hand = document.createElement("div");
    hand.style.cssText =
      "position:fixed;left:-13px;top:-13px;width:26px;height:26px;border-radius:50%;z-index:99;pointer-events:none;background:rgb(20 20 30/.25);border:2px solid #fff;box-shadow:0 0 0 1.5px rgb(20 20 30/.6);transform:translate(-90px,-90px)";
    document.body.append(hand);
    for (const t of ["pointermove", "pointerdown", "pointerup"])
      addEventListener(
        t,
        (e) =>
          (hand.style.transform = `translate(${e.clientX}px,${e.clientY}px) scale(${e.buttons ? 0.72 : 1})`),
        true,
      );
  });
  const stage = scene.full
    ? { x: 0, y: 0, ...size }
    : await p.locator("[data-stage]").boundingBox();
  const clip = {
    x: Math.max(0, stage.x),
    y: Math.max(0, stage.y),
    width: Math.min(stage.width, size.width),
    height: Math.min(stage.height, size.height - Math.max(0, stage.y)),
  };
  const dir = join(TMP, id);
  mkdirSync(dir);
  let n = 0;
  const marks = [];
  const frame = async () => {
    await p.clock.runFor(MS);
    await p.evaluate((ms) => {
      for (const a of document.getAnimations()) {
        a.pause();
        const t = Number(a.currentTime ?? 0) + ms;
        const all = Number(a.effect?.getComputedTiming().endTime ?? 0);
        if (Number.isFinite(all) && t >= all) a.finish();
        else a.currentTime = t;
      }
    }, MS);
    const [left, top] = await p.evaluate(() => [scrollX, scrollY]);
    const { data } = await cdp.send("Page.captureScreenshot", {
      format: "jpeg",
      quality: 90,
      clip: { ...clip, x: clip.x + left, y: clip.y + top, scale: 1 },
    });
    writeFileSync(join(dir, `${String(n).padStart(5, "0")}.jpg`), Buffer.from(data, "base64"));
    n++;
  };
  /** Lets time pass. `what` names a strip that starts here: `[every, how many]` frames of it. */
  const run = async (ms, what, every = 4, many = 12) => {
    if (what) marks.push({ from: n, what, every, many });
    for (let i = 0; i < Math.round(ms / MS); i++) await frame();
  };
  let at = [clip.x + clip.width / 2, clip.y + clip.height - 20];
  const hand = {
    p,
    clip,
    run,
    mark: (what, every = 4, many = 12) => marks.push({ from: n, what, every, many }),
    /** The hand goes to a place in `ms`. */
    async to(x, y, ms = 420) {
      const [sx, sy] = at;
      const k = Math.max(1, Math.round(ms / MS));
      for (let i = 1; i <= k; i++) {
        const s = smooth(i / k);
        at = [sx + (x - sx) * s, sy + (y - sy) * s];
        await p.mouse.move(...at);
        await frame();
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
  try {
    await scene.play(hand);
  } catch (e) {
    console.log("ERR", id, String(e).slice(0, 500));
  }
  const name = `${id}-${style}-${mode}${phone ? "-phone" : ""}`;
  for (const [i, m] of marks.entries()) {
    const list = Array.from({ length: m.many }, (_, k) => m.from + k * m.every).filter(
      (f) => f < n,
    );
    const columns = phone ? 6 : 4;
    const s = await sheets.newPage({
      viewport: { width: columns * (clip.width + 10) + 10, height: 400 },
    });
    writeFileSync(
      join(dir, "strip.html"),
      `<!doctype html><style>body{margin:0;padding:10px;background:#bbb;font:700 20px sans-serif;display:grid;gap:10px;grid-template-columns:repeat(${columns},${clip.width}px)}h2{grid-column:1/-1;margin:0}figure{margin:0;position:relative}img{width:100%;display:block}figcaption{position:absolute;left:6px;top:4px;font-size:15px;color:#a00}</style><h2>${id}: ${m.what}</h2>${list
        .map(
          (f) =>
            `<figure><img src="file://${dir}/${String(f).padStart(5, "0")}.jpg"><figcaption>${Math.round((f - m.from) * MS)} ms</figcaption></figure>`,
        )
        .join("")}`,
    );
    await s.goto(`file://${dir}/strip.html`, { waitUntil: "domcontentloaded" });
    await s.evaluate(() => Promise.all([...document.images].map((x) => x.decode())));
    await s.screenshot({
      path: join(OUT, `strip-${name}-${i + 1}.jpg`),
      type: "jpeg",
      quality: 84,
      fullPage: true,
    });
    await s.close();
  }
  if (film)
    execFileSync("ffmpeg", [
      "-v",
      "error",
      "-y",
      "-framerate",
      "60",
      "-i",
      `${dir}/%05d.jpg`,
      "-vf",
      "crop=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p",
      "-c:v",
      "libx264",
      "-crf",
      "19",
      "-movflags",
      "+faststart",
      join(OUT, `${name}.mp4`),
    ]);
  await p.context().close();
  console.log(name, n, "frames", marks.length, "strips");
}
await sheets.close();
await end();
execFileSync("rm", ["-rf", TMP]);
