// picture.mjs <dist> <out>: a built project of install.sh, its block and its own page, with the dialog open
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { launch } from "./browser.mjs";

const [dist, out] = process.argv.slice(2);
const TYPE = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};
const s = createServer(async (q, r) => {
  const f = join(dist, q.url === "/" ? "index.html" : q.url.split("?")[0]);
  try {
    r.writeHead(200, { "content-type": TYPE[extname(f)] ?? "application/octet-stream" }).end(
      await readFile(f),
    );
  } catch {
    r.writeHead(404).end();
  }
}).listen(4489);
const b = await launch();
const p = await b.newPage({ viewport: { width: 1280, height: 860 } });
let bad = 0;
p.on("pageerror", (e) => (bad++, console.log("ERR", e.message)));
await p.goto("http://127.0.0.1:4489/");
await p.waitForTimeout(900);
await p.screenshot({ path: `${out}-block.png` });
await p.goto("about:blank");
await p.goto("http://127.0.0.1:4489/#try");
await p.waitForTimeout(500);
await p.screenshot({ path: `${out}-parts.png` });
await p.getByRole("button", { name: "Open", exact: true }).click();
await p.waitForTimeout(400);
await p.screenshot({ path: `${out}-dialog.png` });
await b.close();
s.close();
console.log(bad ? "the page has errors" : "the pages run without an error");
process.exit(bad ? 1 : 0);
