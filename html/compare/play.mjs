// play.mjs <id,id|all> [out folder]: each showpiece alone on its page, light and dark, wide and narrow, with what went wrong.
// Build and pack first. PARADISE_HTML is the folder that was built into.
import { mkdirSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const UI = resolve(import.meta.dirname, "../..");
const dist = resolve(process.env.PARADISE_HTML ?? join(UI, "dist/html"));
const out = resolve(process.argv[3] ?? join(UI, "out/play"));
mkdirSync(out, { recursive: true });
const all = readdirSync(join(dist, "parts")).filter((f) => f.endsWith(".html"));
const ids =
  process.argv[2] === "all" || !process.argv[2]
    ? all.map((f) => f.slice(0, -5))
    : process.argv[2].split(",");
const b = await chromium.launch();
let bad = 0;
for (const id of ids)
  for (const [name, width, mode, less] of [
    ["light", 900, "light", "no-preference"],
    ["dark", 900, "dark", "no-preference"],
    ["narrow", 360, "light", "reduce"],
  ]) {
    const page = await b.newPage({ viewport: { width, height: 640 }, reducedMotion: less });
    const wrong = [];
    page.on("pageerror", (e) => wrong.push(e.message));
    page.on("console", (m) => m.type() === "error" && wrong.push(m.text()));
    await page.goto(pathToFileURL(join(dist, "parts", `${id}.html`)).href);
    if (mode === "dark") await page.evaluate(() => document.documentElement.classList.add("dark"));
    await page.waitForTimeout(500);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (wide > 0) wrong.push(`${wide}px too wide`);
    await page.screenshot({ path: join(out, `${id}-${name}.png`), fullPage: true });
    if (wrong.length) {
      bad += 1;
      console.log(`${id} ${name}: ${wrong.join("; ")}`);
    }
    await page.close();
  }
await b.close();
console.log(`${ids.length} parts looked at, ${bad} pages with trouble. Pictures in ${out}`);
