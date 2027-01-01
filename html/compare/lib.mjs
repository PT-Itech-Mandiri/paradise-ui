// lib.mjs: the four pages (React, HTML, PHP, Blade) on their own ports, and a browser to look at them
import { spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { homedir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium, firefox } from "playwright-core";

export const UI = resolve(import.meta.dirname, "../..");
export const TOOLS = process.env.PD_TOOLS ?? `${homedir()}/code/pb-ui-html-tools`;
export const OUT = resolve(UI, "out/html");
/** Where the pages to look at are made. PD_TRY and PD_TOOLS give a run a place of its own beside another. */
export const TRY = resolve(process.env.PD_TRY ?? join(UI, "dist/html-try"));
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
};
// Ports of its own, so several checks can run beside each other.
const FIRST = 21000 + (process.pid % 3000) * 8;
const PORT = { react: FIRST, html: FIRST + 1, php: FIRST + 2, blade: FIRST + 3 };
export const url = (kind, path = "") => `http://127.0.0.1:${PORT[kind]}/${path}`;
const still = (dir, port) =>
  new Promise((ready) => {
    const s = createServer(async (req, res) => {
      const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
      try {
        const data = await readFile(join(dir, path.endsWith("/") ? `${path}index.html` : path));
        res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "text/html" }).end(data);
      } catch {
        res.writeHead(404).end();
      }
    }).listen(port, "127.0.0.1", () => ready(() => s.close()));
  });
async function php(dir, port, args = [], version = "php85") {
  const p = spawn(`${TOOLS}/${version}/php`, ["-S", `127.0.0.1:${port}`, ...args], {
    cwd: dir,
    stdio: ["ignore", "ignore", "pipe"],
    detached: true,
    env: { ...process.env, PHP_CLI_SERVER_WORKERS: "4" },
  });
  // PHP with workers is five processes in a group of their own. All of them go, also when a check breaks off.
  const end = () => {
    try {
      process.kill(-Number(p.pid));
    } catch {
      // Gone already.
    }
  };
  process.on("exit", end);
  for (const s of ["SIGTERM", "SIGINT", "SIGHUP"]) process.on(s, () => process.exit(1));
  p.stderr.on(
    "data",
    (d) => /error|warning|notice|deprecated/i.test(d) && console.log(`php: ${d}`),
  );
  for (let i = 0; i < 50; i++) {
    await new Promise((r) => setTimeout(r, 100));
    if (
      await fetch(`http://127.0.0.1:${port}/`).then(
        () => true,
        () => false,
      )
    )
      break;
  }
  return end;
}
export async function serve(...kinds) {
  const stop = [];
  if (kinds.includes("react")) stop.push(await still(`${UI}/dist/compare`, PORT.react));
  if (kinds.includes("html")) stop.push(await still(`${TRY}/html`, PORT.html));
  if (kinds.includes("php"))
    stop.push(await php(`${TRY}/php`, PORT.php, [], process.env.PD_PHP ?? "php85"));
  if (kinds.includes("blade"))
    stop.push(
      await php(`${TOOLS}/laravel/public`, PORT.blade, [
        `${TOOLS}/laravel/vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php`,
      ]),
    );
  return () => stop.forEach((s) => s());
}
/** chromium, firefox, old-chromium or old-firefox: the last two are from before commandfor and a select that can be styled. */
export async function launch(kind = process.env.ENGINE || "chromium") {
  if (kind.startsWith("old-")) {
    const [, engine] = kind.split("-");
    const pw = await import(
      pathToFileURL(`${TOOLS}/old/node_modules/playwright-core/index.mjs`).href
    );
    const at = { chromium: "chromium/chrome-linux/chrome", firefox: "firefox/firefox/firefox" }[
      engine
    ];
    return pw[engine].launch({ executablePath: `${TOOLS}/old/${at}` });
  }
  if (kind === "firefox") {
    const base = [`${TOOLS}/browsers`, `${homedir()}/.cache/ms-playwright`].find(
      (d) => existsSync(d) && readdirSync(d).some((f) => f.startsWith("firefox-")),
    );
    const dir = readdirSync(base)
      .filter((d) => d.startsWith("firefox-"))
      .sort()
      .at(-1);
    return firefox.launch({ executablePath: `${base}/${dir}/firefox/firefox` });
  }
  const base = `${homedir()}/.cache/ms-playwright/`;
  const dir = `${base}${readdirSync(base)
    .filter((d) => d.startsWith("chromium_headless_shell"))
    .sort()
    .at(-1)}/`;
  const sub = readdirSync(dir).find((d) => existsSync(`${dir}${d}/chrome-headless-shell`));
  return chromium.launch({
    executablePath: `${dir}${sub}/chrome-headless-shell`,
    args: ["--disable-gpu", "--font-render-hinting=none"],
  });
}
/** A page in a look: go(browser, "html", { style: "pop", mode: "dark" }, { width: 360, touch: true }). */
export async function go(b, kind, look = {}, o = {}) {
  const c = await b.newContext({
    viewport: { width: o.width ?? 1440, height: o.height ?? 900 },
    reducedMotion: o.motion ? "no-preference" : "reduce",
    hasTouch: o.touch ?? false,
    ...(o.touch && b.browserType().name() === "chromium" && { isMobile: true }),
  });
  const p = await c.newPage();
  // A shared machine can stand still for half a minute.
  p.setDefaultTimeout(90000);
  p.on("pageerror", (e) => console.log(`ERR ${kind}: ${e.message}`));
  p.on(
    "console",
    (m) =>
      m.type() === "error" &&
      !/42[02]/.test(m.text()) &&
      console.log(`LOG ${kind}: ${m.text().slice(0, 200)}`),
  );
  p.on("response", async (r) => {
    if (kind !== "blade" || r.status() !== 500) return;
    const log = await readFile(`${TOOLS}/laravel/storage/logs/laravel.log`, "utf8").catch(() => "");
    const last = log
      .split("\n")
      .filter((l) => l.includes(".ERROR: "))
      .at(-1);
    console.log(`500 ${r.url()}: ${last?.slice(0, 400)}`);
  });
  await c.addInitScript(
    (l) =>
      localStorage.getItem("paradise-look") ??
      localStorage.setItem("paradise-look", JSON.stringify(l)),
    {
      style: "lobby",
      accent: "red",
      density: null,
      mode: "light",
      ...look,
    },
  );
  await p.goto(o.url ?? url(kind, o.path), { waitUntil: "load" });
  await p.waitForSelector(".pd-table td, [data-slot=table-cell], [data-c], [data-ready]");
  await p.evaluate(() => document.fonts.ready);
  return p;
}
/** Runs in the page: what is visible, in order, with what makes its look. */
export const read = (sel) =>
  [...document.querySelectorAll(sel)]
    .filter((e) => e.checkVisibility({ visibilityProperty: true }))
    .map((e) => {
      const r = e.getBoundingClientRect();
      const s = getComputedStyle(e);
      const sides = ["Top", "Right", "Bottom", "Left"];
      const shadow = s.boxShadow
        .split(/,(?![^(]*\))/)
        .map((x) => x.trim())
        .filter((x) => x !== "none" && !x.startsWith("rgba(0, 0, 0, 0)"))
        .join();
      return {
        words: e.textContent.trim().slice(0, 24),
        x: r.x,
        y: r.y,
        w: r.width,
        h: r.height,
        look: {
          // React keeps the grey of "Choose one" on the words inside, a <select> has it itself.
          color: getComputedStyle(e.querySelector("[data-placeholder]") ?? e).color,
          background: s.backgroundColor,
          line: sides
            .map((d) =>
              Number.parseFloat(s[`border${d}Width`])
                ? `${s[`border${d}Width`]} ${s[`border${d}Color`]}`
                : "0",
            )
            .join(),
          radius: [s.borderTopLeftRadius, s.borderBottomRightRadius]
            .map((v) => (v.includes("e+") ? "999px" : v))
            .join(),
          shadow,
          font: `${s.fontSize} ${s.fontWeight} ${s.letterSpacing} ${s.fontFamily.split(",")[0]}`,
          opacity: s.opacity,
        },
      };
    });
/** Another look on the same page: both sides read it from <html>. Nothing moves, so what is read is where it ends. */
export const wear = (p, style, mode) =>
  p.evaluate(
    ([s, m]) => {
      const r = document.documentElement;
      if (globalThis.Paradise) Paradise.look({ style: s, mode: m });
      else {
        r.dataset.style = s;
        r.classList.toggle("dark", m === "dark");
      }
      // Another style makes the parts under an open popup another size. Popups placed by script hear of that by a resize.
      dispatchEvent(new Event("resize"));
      return new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      );
    },
    [style, mode],
  );
// Nor does the browser scroll along when a style makes the page above longer: React holds the scroll while its list is open.
export const calm = (p) =>
  p.addStyleTag({
    content:
      "*,*::before,*::after{transition:none!important;animation:none!important;overflow-anchor:none!important}",
  });
