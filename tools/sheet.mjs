// sheet.mjs <out> <columns> <width of one> <file=caption>...: pictures side by side with their names, for a preview
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { launch } from "./browser.mjs";

const [out, columns, width, ...list] = process.argv.slice(2);
const DIR = resolve(import.meta.dirname, "../../out");
const b = await launch();
const p = await b.newPage({
  viewport: { width: Number(columns) * (Number(width) + 40) + 40, height: 600 },
});
const font = readFileSync(
  resolve(
    import.meta.dirname,
    "../node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2",
  ),
).toString("base64");
await p.setContent(`<style>@font-face{font-family:J;src:url(data:font/woff2;base64,${font});font-weight:200 800}
body{margin:0;padding:40px;background:#e9e1cf;font:700 26px J;color:#15181e;display:grid;gap:40px;grid-template-columns:repeat(${columns},${width}px);align-items:start}
figure{margin:0}img{width:100%;display:block;border-radius:10px;box-shadow:0 8px 30px rgb(30 20 60/.22)}figcaption{margin-bottom:12px}</style>
${list
  .map((l) => {
    const at = l.indexOf("=");
    return `<figure><figcaption>${l.slice(at + 1).replaceAll("_", " ")}</figcaption><img src="data:image/png;base64,${readFileSync(resolve(DIR, l.slice(0, at))).toString("base64")}"></figure>`;
  })
  .join("")}`);
await p.evaluate(() =>
  Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]),
);
await p.screenshot({ path: resolve(DIR, out), fullPage: true });
await b.close();
