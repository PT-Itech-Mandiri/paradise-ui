// prove-window.mjs <folder of a built Tauri app> <folder for pictures>: its page in Chromium, as its window has it on each
// system. The answers of Tauri are played, and the page gets the policy of its tauri.conf.json, so what that forbids shows here.
// The real window is WebView2, WebKit or WebKitGTK: this finds mistakes of the page, not those of a webview.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { launch } from "./browser.mjs";

const app = resolve(process.argv[2]);
const out = resolve(process.argv[3]);
const conf = JSON.parse(readFileSync(join(app, "src-tauri/tauri.conf.json"), "utf8"));
const dist = join(app, "src-tauri", conf.build.frontendDist);
const page = readFileSync(join(dist, "index.html"), "utf8");
/** The starter without React: its dialog is the browser's own, which holds everything behind it, and dark is one button. */
const plain = !/id="root"/.test(page);
const BAR = plain ? ".window-bar" : "[data-slot=title-bar]";
// Tauri writes the same sums into the policy when it builds the app.
const sums = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
  (m) => `'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`,
);
const csp = Object.entries({ "script-src": `'self' ${sums.join(" ")}`, ...conf.app.security.csp })
  .map((e) => e.join(" "))
  .join("; ");
const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};
const server = createServer((q, r) => {
  const f = q.url === "/" ? "/index.html" : q.url.split("?")[0];
  try {
    const body = readFileSync(join(dist, f));
    r.writeHead(200, {
      "content-type": TYPES[extname(f)] ?? "application/octet-stream",
      "content-security-policy": csp,
    }).end(body);
  } catch {
    r.writeHead(404).end();
  }
}).listen(0, "127.0.0.1");
await new Promise((go) => server.on("listening", go));
const url = `http://127.0.0.1:${server.address().port}/`;
mkdirSync(out, { recursive: true });
let bad = 0;
const said = (what, ok, more = "") => {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "BAD "} ${what}${more ? `: ${more}` : ""}`);
};
const AGENTS = {
  windows:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0",
  mac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko)",
  linux:
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15",
};
const wait = (ms) => new Promise((go) => setTimeout(go, ms));
const b = await launch();
await Promise.all(
  Object.entries(AGENTS).map(async ([system, userAgent]) => {
    const c = await b.newContext({
      userAgent,
      viewport: { width: 1080, height: 720 },
      colorScheme: "light",
      reducedMotion: "reduce",
    });
    const p = await c.newPage();
    const errors = new Set();
    p.on("pageerror", (e) => errors.add(e.message.slice(0, 300)));
    p.on(
      "console",
      (m) => ["error", "warning"].includes(m.type()) && errors.add(m.text().slice(0, 300)),
    );
    await p.addInitScript((plain) => {
      const is = { maximized: false, fullscreen: false };
      window.asked = [];
      window.is = is;
      window.isTauri = true;
      window.__TAURI_INTERNALS__ = {
        metadata: {
          currentWindow: { label: "main" },
          currentWebview: { label: "main", windowLabel: "main" },
        },
        transformCallback: () => 0,
        invoke: async (what) => {
          window.asked.push(what);
          if (/is_maximized/.test(what)) return is.maximized;
          if (/is_fullscreen/.test(what)) return is.fullscreen;
          if (/toggle_maximize/.test(what)) {
            is.maximized = !is.maximized;
            setTimeout(() => dispatchEvent(new Event("resize")));
          }
          return null;
        },
      };
      const ask = (what) => () => window.__TAURI_INTERNALS__.invoke(`plugin:window|${what}`);
      if (plain)
        window.__TAURI__ = {
          window: {
            getCurrentWindow: () => ({
              minimize: ask("minimize"),
              toggleMaximize: ask("toggle_maximize"),
              close: ask("close"),
              isMaximized: ask("is_maximized"),
              isFullscreen: ask("is_fullscreen"),
            }),
          },
        };
    }, plain);
    const shot = (what) => p.screenshot({ path: join(out, `${system}-${what}.png`) });
    const asked = (what) => p.evaluate((w) => window.asked.some((a) => a.endsWith(w)), what);
    const dark = () => p.evaluate(() => document.documentElement.classList.contains("dark"));
    try {
      await p.goto(url, { waitUntil: "networkidle" });
      await wait(300);
      await shot("light");
      const bar = p.locator(BAR);
      said(`${system}: the title bar is at the top`, (await bar.boundingBox())?.y === 0);
      said(
        `${system}: the bar moves the window`,
        await bar.evaluate(
          (e) =>
            e.hasAttribute("data-tauri-drag-region") && document.elementFromPoint(400, 10) === e,
        ),
      );
      if (system === "mac")
        said("mac: no buttons of ours", (await bar.getByRole("button").count()) === 0);
      else {
        await bar.getByRole("button", { name: "Maximise" }).click();
        await bar.getByRole("button", { name: "Restore" }).waitFor({ timeout: 2000 });
        await bar.getByRole("button", { name: "Restore" }).click();
        await bar.getByRole("button", { name: "Minimise" }).click();
        said(
          `${system}: maximise, restore and minimise reach Tauri`,
          (await asked("|toggle_maximize")) && (await asked("|minimize")),
        );
      }
      const wide = await p.evaluate(() => [
        document.documentElement.scrollHeight > innerHeight,
        document.querySelector(".window-body").scrollWidth > innerWidth,
      ]);
      said(`${system}: only the pages move, not the window`, !wide[0] && !wide[1]);
      await p.locator(".window-body").evaluate((e) => e.scrollTo(0, 9999));
      await wait(150);
      said(
        `${system}: the bar and the menu stay when the page moves`,
        await p.evaluate((BAR) => {
          const t = document.querySelector(BAR).getBoundingClientRect();
          const top = document.querySelector(".pd-top-bar")?.getBoundingClientRect();
          if (top) return t.top === 0 && Math.abs(top.top - t.bottom) < 1;
          const s = document.querySelector("[data-slot=sidebar]").getBoundingClientRect();
          return (
            t.top === 0 && Math.abs(s.top - t.bottom) < 1 && Math.abs(s.bottom - innerHeight) < 1
          );
        }, BAR),
      );
      await shot("scrolled");
      await p.locator(".window-body").evaluate((e) => e.scrollTo(0, 0));

      await p.getByRole("button", { name: "New order" }).click();
      await wait(400);
      await shot("dialog");
      if (!plain) {
        const under = await p.evaluate((BAR) => {
          const t = document.querySelector(BAR);
          return {
            hit: t.contains(document.elementFromPoint(400, 10)),
            inert: Boolean(t.closest("[inert]")),
          };
        }, BAR);
        said(
          `${system}: the window can be moved while a dialog is open`,
          under.hit && !under.inert,
          JSON.stringify(under),
        );
        if (system !== "mac") {
          await p.locator(`${BAR} button[aria-label=Close]`).click({ timeout: 2000 });
          said(`${system}: and closed`, await asked("|close"));
          said(
            `${system}: a press on the bar leaves the dialog open`,
            await p.getByRole("dialog").isVisible(),
          );
        }
      }
      await p.keyboard.press("Escape");
      await wait(300);
      if (plain && system !== "mac") {
        await p.locator(`${BAR} button[aria-label=Close]`).click({ timeout: 2000 });
        said(`${system}: Close reaches Tauri`, await asked("|close"));
      }

      await p.emulateMedia({ colorScheme: "dark" });
      await wait(200);
      said(`${system}: turns dark with the system`, await dark());
      await shot("dark");
      await p.getByRole("button", { name: plain ? "Dark" : "Light", exact: true }).click();
      await p.emulateMedia({ colorScheme: "light" });
      await p.emulateMedia({ colorScheme: "dark" });
      await wait(200);
      said(`${system}: a choice of one's own stays`, !(await dark()));
      await p.reload({ waitUntil: "networkidle" });
      said(`${system}: also after a new start`, !(await dark()));
      await p.getByRole("button", { name: "Dark", exact: true }).click();
      await p.emulateMedia({ colorScheme: "light" });
      await wait(200);
      said(`${system}: choosing what the system has goes along with it again`, !(await dark()));
      if (!plain) await p.goto(`${url}#/look`);
      await p.getByRole("combobox").first().click();
      await wait(300);
      await shot("select");
      await p.keyboard.press("Escape");
      await p.evaluate(
        readFileSync(join(import.meta.dirname, "../node_modules/axe-core/axe.min.js"), "utf8"),
      );
      const r = await p.evaluate(() => axe.run(document, { resultTypes: ["violations"] }));
      said(
        `${system}: axe`,
        !r.violations.length,
        r.violations.map((x) => `${x.id} ${x.nodes[0].target.join(" ").slice(0, 100)}`).join("; "),
      );
      await p.evaluate(() => {
        window.is.fullscreen = true;
        dispatchEvent(new Event("resize"));
      });
      await wait(200);
      said(`${system}: no bar when it fills the screen`, !(await bar.isVisible()));
    } catch (e) {
      said(system, false, e.message.split("\n").slice(0, 4).join(" "));
      await shot("fail");
    }
    said(`${system}: nothing in the console`, !errors.size, [...errors].join(" | "));
  }),
);
await b.close();
server.close();
console.log(bad ? `${bad} bad` : "all good");
process.exit(bad ? 1 : 0);
