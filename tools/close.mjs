// close.mjs [style] [light|dark] [id,id]: the controls in the middle of what they do, eight moments each, in out/ui/moments-*.png
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { site } from "./browser.mjs";
import { DO } from "./acts.mjs";
import { slow } from "./slow.mjs";

const [style = "console", mode = "light", only = ""] = process.argv.slice(2);
const OUT = resolve(import.meta.dirname, "../../out/ui");
mkdirSync(OUT, { recursive: true });
const { b, go, end } = await site(Number(process.env.PORT ?? 4478));
const rows = [];
for (const [id, [find, act, step]] of Object.entries(DO)) {
  if (only && !only.split(",").includes(id)) continue;
  const p = await go(
    `components/${id}`,
    { style, mode },
    { width: 860, height: 760 },
    { motion: true, wait: 250 },
  );
  const stage = p.locator("[data-stage]");
  const s = await slow(p);
  const l = find(p);
  await l.waitFor({ state: "attached" });
  const all = [];
  let on = false;
  let since = 0;
  const box = async () => {
    // A demo can have more than one of them.
    const all = await Promise.all(
      (await stage.locator(`[data-slot=${id}]`).all()).map((x) => x.boundingBox()),
    );
    const [x0, y0] = [Math.min(...all.map((b) => b.x)), Math.min(...all.map((b) => b.y))];
    const part = {
      x: x0,
      y: y0,
      width: Math.max(...all.map((b) => b.x + b.width)) - x0,
      height: Math.max(...all.map((b) => b.y + b.height)) - y0,
    };
    const r = await stage.boundingBox();
    const [x, y] = [Math.max(r.x, part.x - 34), Math.max(r.y, part.y - 30)];
    return {
      x,
      y,
      width: Math.min(r.x + r.width, part.x + part.width + 34) - x,
      height: Math.min(r.y + r.height, part.y + part.height + 34) - y,
    };
  };
  const clip = await box();
  s.each = async () => {
    // From the moment the hand is there.
    if (on && since++ % step === 0 && all.length < 8) all.push(await p.screenshot({ clip }));
  };
  const down = p.mouse.down.bind(p.mouse);
  p.mouse.down = async () => ((on = true), down());
  try {
    if (id === "code-lock" || id === "paper-tray") on = true;
    await act(s, l);
    for (let i = 0; all.length < 8 && i < 400; i++) await s.frame();
  } catch (e) {
    console.log("FAIL", id, e.message.slice(0, 200));
  }
  rows.push({ id, all });
  await p.context().close();
}
// Six parts to a sheet, each at its real size.
for (let i = 0; i < rows.length; i += 6) {
  const p = await b.newPage({ viewport: { width: 1900, height: 400 } });
  await p.setContent(
    `<style>body{margin:0;padding:14px;background:#6d6a66;font:600 13px sans-serif;color:#fff}section{display:flex;gap:6px;margin:4px 0 16px;overflow:hidden}img{display:block;max-width:none}</style>${rows
      .slice(i, i + 6)
      .map(
        ({ id, all }) =>
          `${id}<section>${all.map((d) => `<img src="data:image/png;base64,${Buffer.from(d).toString("base64")}">`).join("")}</section>`,
      )
      .join("")}`,
  );
  await p.evaluate(() => {
    for (const s of document.querySelectorAll("section")) {
      const wide = [...s.children].reduce((n, x) => n + x.naturalWidth + 6, 0);
      if (wide > 1872)
        for (const x of s.children) x.style.width = `${(x.naturalWidth * 1872) / wide}px`;
    }
  });
  await p.screenshot({ path: `${OUT}/moments-${style}-${mode}-${i / 6 + 1}.png`, fullPage: true });
}
await end();
