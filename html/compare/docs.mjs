// docs.mjs <folder>: the pages "HTML, PHP and Laravel" of the built public site, with the headers it gets online. Every part shows
// itself in its frame, has its three ways to copy, follows the look and is clean for axe. Pictures in out/html/docs-*.png.
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { serve } from "../../../tools/cloud-ui.mjs";
import { launch, OUT, UI } from "./lib.mjs";

const out = resolve(process.argv[2] ?? join(UI, "../out/cloud-ui"));
const PORT = 8800 + (process.pid % 200);
const s = await serve(out, PORT);
const b = await launch();
const axe = readFileSync(`${UI}/node_modules/axe-core/axe.min.js`, "utf8");
mkdirSync(OUT, { recursive: true });
const ids = readdirSync(join(out, "html/parts"))
  .filter((f) => f.endsWith(".html"))
  .map((f) => f.slice(0, -5));
let bad = 0;
const fail = (what) => {
  bad++;
  console.log(`FAIL ${what}`);
};
const SHOW = ["", "button", "dialog", "sidebar", "pagination", "toast", "empty"];
async function see(lane, width, mode) {
  const c = await b.newContext({
    viewport: { width, height: 900 },
    reducedMotion: "reduce",
    hasTouch: width < 500,
    isMobile: width < 500,
  });
  await c.addInitScript(
    (m) =>
      localStorage.setItem(
        "paradise-ui",
        JSON.stringify({ style: "steel", accent: "navy", density: null, mode: m }),
      ),
    mode,
  );
  const p = await c.newPage();
  let now = "";
  p.on("pageerror", (e) => fail(`${now}: ${e.message.slice(0, 200)}`));
  p.on("console", (m) => m.type() === "error" && fail(`${now}: ${m.text().slice(0, 240)}`));
  for (const id of lane) {
    now = `${id || "all"} ${width} ${mode}`;
    await p.goto(`http://127.0.0.1:${PORT}/#/html${id && `/${id}`}`, { waitUntil: "load" });
    if (!id) await p.getByRole("heading", { level: 1, name: "HTML, PHP and Laravel" }).waitFor();
    else {
      await p
        .locator(`iframe[src$="/${id}.html"]:visible`)
        .waitFor({ timeout: 30000 })
        .catch(() => fail(`${now}: no preview`));
      // The letters of the part may come a moment later and make it higher.
      await p.waitForTimeout(150);
      const r = await p.evaluate(() => {
        const f = document.querySelector("iframe");
        const d = f?.contentDocument;
        return {
          style: d?.documentElement.dataset.style,
          dark: d?.documentElement.classList.contains("dark"),
          room: d ? d.body.scrollHeight - f.clientHeight : 0,
          wide: d ? d.documentElement.scrollWidth - f.clientWidth : 0,
          part: d?.querySelectorAll("[class^=pd-], [data-pd-toast]").length,
        };
      });
      if (r.style !== "steel" || r.dark !== (mode === "dark"))
        fail(`${now}: the preview has another look: ${JSON.stringify(r)}`);
      if (r.room > 1 || r.wide > 1 || !r.part)
        fail(`${now}: the preview is cut off or empty: ${JSON.stringify(r)}`);
      for (const [kind, sign] of [
        ["PHP", "<?"],
        ["Blade", "x-pd."],
        ["HTML", "pd-"],
      ]) {
        await p.getByRole("radio", { name: kind, exact: true }).click();
        await p
          .waitForFunction((t) => document.querySelector("pre")?.textContent.includes(t), sign, {
            timeout: 4000,
          })
          .catch(() => fail(`${now}: no ${kind} to copy`));
      }
    }
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (wide > 0) fail(`${now}: scrolls sideways by ${wide}`);
    await p.evaluate(axe);
    const r = await p.evaluate(() =>
      globalThis.axe.run(document, { resultTypes: ["violations"], preload: false }),
    );
    for (const v of r.violations)
      fail(`${now}: ${v.id} ${v.nodes.length} (${v.nodes[0].target.join(" ").slice(0, 120)})`);
    if (SHOW.includes(id)) {
      await p.waitForTimeout(200);
      await p.screenshot({
        path: `${OUT}/docs-${id || "all"}-${width}-${mode}.png`,
        fullPage: true,
      });
    }
  }
  await c.close();
}
const all = ["", ...ids];
const third = (n) => all.filter((_, i) => i % 3 === n);
await Promise.all(
  [0, 1, 2].flatMap((n) => [see(third(n), 1440, "light"), see(third(n), 360, "dark")]),
);
await b.close();
s.close();
console.log(bad ? `${bad} FAILED` : `${all.length} pages of the docs are right`);
process.exit(bad ? 1 : 0);
