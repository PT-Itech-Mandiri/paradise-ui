// shots.mjs <style,style> <light,dark> [part,part] [rtl]: the native parts in a browser at phone size, each beside its web version.
// Needs both built: `expo export --platform web` here and `vp build` in ui/. Pictures in out/native.
import { readFile } from "node:fs/promises";
import { mkdirSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { launch } from "../../tools/browser.mjs";
import { serve } from "../../tools/serve.mjs";

const [
  styles = "lobby,pop",
  modes = "light,dark",
  only = "button,field,switch,card,tabs,list-row,drawer,toast",
] = process.argv.slice(2);
const rtl = process.argv[5] === "rtl";
const DIST = resolve(import.meta.dirname, "../dist");
const OUT = resolve(import.meta.dirname, "../../../out/native");
mkdirSync(OUT, { recursive: true });
const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".ttf": "font/ttf",
  ".css": "text/css",
  ".json": "application/json",
};
const own = createServer(async (q, r) => {
  const at = decodeURIComponent(new URL(q.url, "http://x").pathname);
  try {
    r.setHeader("content-type", TYPES[extname(at)] ?? "text/html");
    r.end(await readFile(join(DIST, at === "/" ? "index.html" : at)));
  } catch {
    r.writeHead(404).end();
  }
}).listen(4481, "127.0.0.1");
const theirs = await serve(4482);
const b = await launch();
const size = { width: 390, height: 844 };
const page = async (look) => {
  const c = await b.newContext({
    viewport: size,
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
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
const settle = async (p, ms = 350) => {
  await p.evaluate(() => document.fonts.ready.then(() => {}));
  await p.waitForTimeout(ms);
};
/** Both open the sheet, or call two messages, and are taken as a whole screen. */
const WHOLE = {
  drawer: async (p) => {
    await p.getByRole("button", { name: "From below" }).tap();
    await settle(p, 700);
  },
  toast: async (p) => {
    await p.getByRole("button", { name: "Bad news" }).tap();
    await p.waitForTimeout(250);
    await p.getByRole("button", { name: "With undo" }).tap();
    await settle(p, 800);
  },
};
async function one(look, part) {
  const [n, w] = await Promise.all([page(look), page(look)]);
  const webless = rtl || part === "list-row";
  await Promise.all([
    n.goto(
      `http://127.0.0.1:4481/?part=${part}&style=${look.style}&mode=${look.mode}${rtl ? "&rtl=1" : ""}`,
      { waitUntil: "networkidle" },
    ),
    webless
      ? null
      : w.goto(`http://127.0.0.1:4482/ui/#/components/${part}`, { waitUntil: "networkidle" }),
  ]);
  const shot = { native: null, web: null };
  await n.getByTestId("stage").waitFor({ timeout: 15000 });
  await settle(n);
  if (WHOLE[part]) {
    await WHOLE[part](n);
    shot.native = await n.screenshot();
  } else {
    const box = await n.getByTestId("stage").boundingBox();
    shot.native = await n.screenshot({
      clip: {
        x: 0,
        y: Math.max(0, box.y - 20),
        width: 390,
        height: Math.min(box.height + 40, 800),
      },
    });
  }
  if (!webless) {
    await w.locator("[data-stage] > *").first().waitFor({ timeout: 15000 });
    // The showcase has a frame round the stage. Without it the part has the same room as on the phone.
    await w.addStyleTag({
      content:
        "main{padding-inline:0!important}[data-stage]{border:0!important;border-radius:0!important;padding:20px!important;min-height:0!important;display:block!important}",
    });
    await settle(w);
    if (WHOLE[part]) {
      await WHOLE[part](w);
      shot.web = await w.screenshot();
    } else shot.web = await w.locator("[data-stage]").screenshot();
  }
  await Promise.all([n.context().close(), w.context().close()]);
  return { part, ...shot };
}
for (const style of styles.split(","))
  for (const mode of modes.split(",")) {
    const look = { style, mode, accent: "red", density: null };
    const parts = only.split(",");
    const got = [];
    for (let i = 0; i < parts.length; i += 2)
      got.push(
        ...(await Promise.all(
          parts
            .slice(i, i + 2)
            .map((x) =>
              one(look, x).catch(
                (e) => (console.log("FAIL", style, mode, x, e.message.slice(0, 500)), null),
              ),
            ),
        )),
      );
    const img = (d) =>
      d
        ? `<img src="data:image/png;base64,${d.toString("base64")}">`
        : `<p>${rtl ? "" : "No web part. A list row is new here."}</p>`;
    const sheet = await b.newPage({ viewport: { width: 1720, height: 900 }, deviceScaleFactor: 1 });
    await sheet.setContent(`<style>body{margin:0;padding:24px;font:600 15px sans-serif;background:#8b9098;color:#111;display:grid;grid-template-columns:repeat(2,1fr);gap:28px;width:max-content}
      section{display:grid;grid-template-columns:390px 390px;gap:10px;align-items:start;align-content:start}h2{grid-column:1/-1;margin:0;font-size:18px}h3{margin:0;font-size:13px}img{width:390px;display:block}p{margin:0;font-weight:400}</style>
      ${got
        .filter(Boolean)
        .map(
          (g) =>
            `<section><h2>${g.part}, ${style} ${mode}</h2><h3>Web</h3><h3>Native</h3><div>${img(g.web)}</div><div>${img(g.native)}</div></section>`,
        )
        .join("")}`);
    await sheet.screenshot({
      path: `${OUT}/pairs-${style}-${mode}${rtl ? "-rtl" : ""}${only.length < 40 ? "-few" : ""}.png`,
      fullPage: true,
    });
    await sheet.close();
  }
await b.close();
own.close();
theirs.close();
