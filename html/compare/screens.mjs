// screens.mjs [styles] [names]: every screen as React, HTML, PHP and Blade, at 360 and 1280, light and dark. Pictures in
// out/html/screens; says when a page runs wider than the window, or a script fails. After `node html/compare/assemble.mjs`.
// The React pictures need the built site in dist/ (vp build). KINDS=html,php narrows it.
import { mkdirSync } from "node:fs";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { launch, OUT, serve, UI, url } from "./lib.mjs";
import { SCREENS } from "../screens.ts";

const styles = (process.argv[2] || "lobby").split(",");
const names = process.argv[3] ? process.argv[3].split(",") : SCREENS;
const kinds = (process.env.KINDS || "react,html,php,blade").split(",");
const to = join(OUT, "screens");
mkdirSync(to, { recursive: true });
const stop = await serve(...kinds.filter((k) => k !== "react"));
const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};
const site = createServer(async (req, res) => {
  const path = normalize(new URL(req.url, "http://x").pathname).replace(/^\/ui\//, "/");
  try {
    const data = await readFile(join(UI, "dist", path === "/" ? "index.html" : path));
    res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "text/html" }).end(data);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((ready) => site.listen(0, "127.0.0.1", ready));
const REACT = `http://127.0.0.1:${site.address().port}/`;
const AT = {
  react: (id) => `${REACT}#/screens/${id}`,
  html: (id) => url("html", `screens/${id}.html`),
  php: (id) => url("php", `screens/${id}.php`),
  blade: (id) => url("blade", `screens/${id}`),
};
const b = await launch();
let bad = 0;
for (const id of names)
  for (const kind of kinds)
    for (const width of [1280, 360])
      for (const mode of ["light", "dark"])
        for (const style of styles) {
          const c = await b.newContext({
            viewport: { width, height: 800 },
            reducedMotion: "reduce",
          });
          // The React site keeps its look under another name than paradise.js does.
          const keep = (l) => {
            for (const key of ["paradise-look", "paradise-ui"])
              localStorage.setItem(key, JSON.stringify(l));
          };
          await c.addInitScript(keep, {
            style,
            accent: "red",
            density: null,
            mode,
          });
          const p = await c.newPage();
          const say = (what) => {
            bad++;
            console.log(`${id} ${kind} ${width} ${style} ${mode}: ${what}`);
          };
          p.on("pageerror", (e) => say(e.message));
          p.on(
            "console",
            (m) => m.type() === "error" && say(`${m.text().slice(0, 200)} ${m.location().url}`),
          );
          const r = await p.goto(AT[kind](id), { waitUntil: "load" });
          if (r && r.status() >= 400) say(`status ${r.status()}`);
          await p.evaluate(() => document.fonts.ready);
          await p.waitForTimeout(kind === "react" ? 900 : 300);
          const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
          if (over > 0) say(`${over}px wider than the window`);
          await p.screenshot({ path: join(to, `${id}-${kind}-${width}-${style}-${mode}.png`) });
          await c.close();
        }
await b.close();
stop();
site.close();
console.log(bad ? `${bad} to look at` : "all fit, no script failed");
process.exit(bad ? 1 : 0);
