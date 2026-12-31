// browser.mjs: the site in headless Chromium, in any look
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { chromium } from "playwright-core";
import { serve } from "./serve.mjs";

export async function launch() {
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
export async function site(PORT = 4471) {
  const server = await serve(PORT);
  const b = await launch();
  /** A page in a look: `go("frame/dashboard", { style: "pop", mode: "dark" }, { width: 390, height: 844 })`. */
  const go = async (path, look = {}, size = { width: 1440, height: 900 }, o = {}) => {
    const c = await b.newContext({
      viewport: size,
      reducedMotion: o.motion ? "no-preference" : "reduce",
      deviceScaleFactor: o.scale ?? 1,
      hasTouch: o.touch ?? false,
      isMobile: o.touch ?? false,
    });
    const p = await c.newPage();
    p.on("pageerror", (e) => console.log("ERR", path, e.message));
    p.on(
      "console",
      (m) => m.type() === "error" && console.log("LOG", path, m.text().slice(0, 300)),
    );
    await p.addInitScript((l) => localStorage.setItem("paradise-ui", JSON.stringify(l)), {
      style: "lobby",
      accent: "red",
      density: null,
      mode: "light",
      ...look,
    });
    if (o.before) await p.addInitScript(...o.before);
    await p.goto(`http://127.0.0.1:${PORT}/ui/#/${path}`, { timeout: 60000 });
    // With frames in it a page may never count as idle, though it asks for nothing any more. What must be there is waited for below.
    if (!path.startsWith("view/"))
      await p.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
    await p
      .waitForFunction(
        () =>
          !document.querySelector("[data-page-loading], [data-stage-loading]") &&
          (document.querySelector("main")?.children.length ?? 1) > 0,
        null,
        { timeout: 15000 },
      )
      .catch(() => {});
    await p.evaluate(() =>
      Promise.all([
        document.fonts.ready,
        ...[...document.images].filter((i) => !i.complete).map((i) => i.decode().catch(() => {})),
      ]),
    );
    await p.waitForTimeout((o.wait ?? 450) + (path.startsWith("view/") ? 2000 : 0));
    return p;
  };
  return { b, go, end: async () => (await b.close(), server.close()) };
}
