// motion.mjs <style,style> [scene,scene] [light|dark] [dist]: what moves, one frame at a time. Every frame is exactly one
// sixtieth of a second, however slow this machine is. Frames in out/ui/motion/<style>/<scene>, and a strip of them as a picture.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { SCENES } from "./scenes.mjs";

const [styles = "lobby,steel", only = "", mode = "light", name = "motion"] = process.argv.slice(2);
const OUT = resolve(import.meta.dirname, "../../out/ui", name);
const { site, launch } = await import("./browser.mjs");
const { go, end } = await site(Number(process.env.PORT ?? 4481));
const MS = 1000 / 60;
const sheets = await launch();
for (const style of styles.split(","))
  for (const [id, scene] of Object.entries(SCENES)) {
    if (only && !only.split(",").includes(id)) continue;
    const dir = `${OUT}/${style}/${id}`;
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const size = scene.size ?? { width: 640, height: 420 };
    const p = await go(
      scene.path,
      { style, mode },
      { width: 1000, height: 640 },
      { motion: true, wait: 500 },
    );
    await p.addStyleTag({ content: "[data-stage]{border-color:transparent!important}" });
    await p.clock.install();
    const cdp = await p.context().newCDPSession(p);
    // Time stands still but for what `frame` gives, also between a press and the first picture.
    await cdp.send("Animation.enable");
    await cdp.send("Animation.setPlaybackRate", { playbackRate: 0 });
    const shots = [];
    // The stage stands beside the sidebar, so the picture is cut round the stage and not round the window.
    const stage = await p
      .locator(scene.round ?? "[data-stage]")
      .first()
      .boundingBox()
      .catch(() => null);
    const within = (v, most) => Math.round(Math.max(0, Math.min(v, most)));
    const at = scene.at ?? {
      x: within((stage?.x ?? 0) + (stage?.width ?? 1000) / 2 - size.width / 2, 1000 - size.width),
      y: within((stage?.y ?? 0) - 24, 640 - size.height),
    };
    const frame = async (keep = true) => {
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
        clip: { x: at.x + left, y: at.y + top, ...size, scale: 1 },
      });
      if (!keep) return;
      const jpg = Buffer.from(data, "base64");
      writeFileSync(`${dir}/${String(shots.length).padStart(4, "0")}.jpg`, jpg);
      shots.push(data);
    };
    const marks = [];
    /** Lets `ms` pass and names what happened at its start. */
    const run = async (ms, what) => {
      if (what) marks.push([shots.length, what]);
      for (let i = 0; i < Math.round(ms / MS); i++) await frame();
    };
    try {
      await scene.play(p, run, async (ms) => {
        for (let i = 0; i < Math.round(ms / MS); i++) await frame(false);
      });
    } catch (e) {
      console.log("ERR", style, id, String(e).slice(0, 300));
    }
    // The strip: from each mark every second frame, eight of them.
    const row = marks.map(([n, what]) => ({
      what,
      list: Array.from({ length: 8 }, (_, i) => n + i * 2)
        .filter((i) => i < shots.length)
        .map((i) => ({ i: Math.round((i - n + 1) * MS), src: shots[i] })),
    }));
    const w = 230;
    const s = await sheets.newPage({ viewport: { width: 8 * (w + 8) + 24, height: 400 } });
    await s.setContent(
      `<style>body{margin:0;padding:12px;background:#e9e6e0;font:600 13px sans-serif}h2{font-size:15px;margin:10px 0 4px}div{display:flex;gap:8px}figure{margin:0;width:${w}px}img{width:100%;display:block}figcaption{font-weight:400;color:#555}</style>${row
        .map(
          (r) =>
            `<h2>${style}, ${id}: ${r.what}</h2><div>${r.list.map((f) => `<figure><img src="data:image/jpeg;base64,${f.src}"><figcaption>${f.i} ms</figcaption></figure>`).join("")}</div>`,
        )
        .join("")}`,
    );
    await s.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
    await s.screenshot({ path: `${OUT}/${style}-${id}.png`, fullPage: true });
    await s.close();
    await p.context().close();
    console.log(style, id, shots.length, "frames");
  }
await sheets.close();
await end();
