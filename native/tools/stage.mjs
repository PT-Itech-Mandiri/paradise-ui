// stage.mjs: the web export of the app in a browser at phone size, and the web showcase beside it.
import { readFile } from "node:fs/promises";
import { mkdirSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { launch } from "../../tools/browser.mjs";
import { serve } from "../../tools/serve.mjs";

const DIST = resolve(import.meta.dirname, "../dist");
export const OUT = resolve(import.meta.dirname, "../../../out/native");
mkdirSync(OUT, { recursive: true });
const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".ttf": "font/ttf",
  ".css": "text/css",
  ".json": "application/json",
};
/** A folder with an app of one page: what is not a file is the app. */
export const folder = (dir, port) =>
  createServer(async (q, r) => {
    const at = decodeURIComponent(new URL(q.url, "http://x").pathname);
    const file = extname(at) ? at : "index.html";
    try {
      const data = await readFile(join(dir, file));
      r.setHeader("content-type", TYPES[extname(file)] ?? "application/octet-stream");
      r.end(data);
    } catch {
      r.writeHead(404).end();
    }
  }).listen(port, "127.0.0.1");
const own = folder(DIST, 4481);
const theirs = await serve(4482);
export const b = await launch();
const size = { width: 390, height: 844 };
/** A page with this look. `still` leaves the motion out, which a picture needs. */
export const page = async (look, still = true) => {
  const c = await b.newContext({
    viewport: size,
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
    reducedMotion: still ? "reduce" : "no-preference",
  });
  const p = await c.newPage();
  p.on("pageerror", (e) => console.log("ERR", p.url(), e.message.slice(0, 400)));
  p.on(
    "console",
    (m) => m.type() === "error" && console.log("LOG", p.url(), m.text().slice(0, 300)),
  );
  await p.addInitScript((l) => localStorage.setItem("paradise-ui", JSON.stringify(l)), look);
  return p;
};
export const settle = async (p, ms = 350) => {
  await p.evaluate(() => document.fonts.ready.then(() => {}));
  await p.waitForTimeout(ms);
};
/** The address of one native part, and of the web part with the same name. */
export const native = (part, look, rtl) =>
  `http://127.0.0.1:4481/?part=${part}&style=${look.style}&mode=${look.mode}${rtl ? "&rtl=1" : ""}`;
export const web = (part) => `http://127.0.0.1:4482/ui/#/components/${part}`;
export const close = async () => {
  await b.close();
  own.close();
  theirs.close();
};
