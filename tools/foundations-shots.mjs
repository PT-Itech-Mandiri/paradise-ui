// foundations-shots.mjs: pictures of the pages under "Foundations", of the loaders frame by frame, and of the pasted HTML with
// scripts off, into out/show. Also measures: width at 390, jumps of the page, and which way a loader moves.
import { mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { site } from "./browser.mjs";

const OUT = resolve(import.meta.dirname, "../../out/show");
const only = process.argv.slice(2);
const want = (what) => !only.length || only.includes(what);
mkdirSync(OUT, { recursive: true });
const PORT = Number(process.env.PORT ?? 4481);
const { b, go, end } = await site(PORT);
const jobs = [];
/** @param {string} path */
const pages = async (path) => {
  for (const mode of ["light", "dark"])
    for (const [width, height, touch] of /** @type {const} */ ([
      [1440, 900, false],
      [390, 844, true],
    ])) {
      const p = await go(path, { mode }, { width, height }, { wait: 900, touch });
      const wide = await p.evaluate(() => {
        const w = document.documentElement.clientWidth;
        const out = [...document.querySelectorAll("main *")]
          .filter(
            (e) =>
              e.getBoundingClientRect().right > w + 0.5 &&
              !e.closest("pre,iframe,.overflow-x-auto"),
          )
          .slice(0, 3)
          .map((e) => `${e.tagName}.${String(e.className).slice(0, 60)}`);
        return { doc: document.documentElement.scrollWidth, w, out };
      });
      console.log(
        wide.doc > wide.w || wide.out.length ? "FAIL" : "ok  ",
        path,
        mode,
        width,
        JSON.stringify(wide),
      );
      await p.screenshot({ path: `${OUT}/${path}-${mode}-${width}.png`, fullPage: true });
      await p.context().close();
    }
};
for (const path of ["system", "colours", "type", "sizes", "motion", "loading"])
  if (want(path)) jobs.push(() => pages(path));
if (want("frames"))
  jobs.push(async () => {
    const p = await go("loading", {}, { width: 1440, height: 900 }, { motion: true, scale: 2 });
    const stage = p.locator("[data-loader-stage]");
    for (const [id, label, ms] of [
      ["ring", "Ring", 2200],
      ["flange", "Flange", 1800],
      ["dots", "Pipe ends", 1200],
    ]) {
      await p.getByRole("button", { name: label, exact: true }).click();
      await p.waitForTimeout(200);
      // The clock of the animations is set by hand, so the frames are evenly apart whatever the machine does.
      for (let i = 0; i < 8; i++) {
        await p.evaluate(
          (t) => {
            for (const a of document
              .querySelector("[data-loader-stage]")
              .getAnimations({ subtree: true })) {
              a.pause();
              a.currentTime = t;
            }
          },
          (ms * i) / 8,
        );
        await stage.screenshot({ path: `${OUT}/frame-${id}-${i}.png`, animations: "allow" });
      }
    }
    await p.context().close();
  });
if (want("screens")) {
  // Every loading screen as it stands over the app, half way: on a computer in light, on a phone in dark.
  const { LOADING_NAMES } = await import("../loading/names.ts");
  for (const { id, value } of LOADING_NAMES)
    for (const [mode, width, height] of /** @type {const} */ ([
      ["light", 1280, 800],
      ["dark", 390, 844],
    ]))
      jobs.push(async () => {
        const path = `starts/${id}${value ? "-steps" : ""}/hold`;
        const p = await go(path, { mode }, { width, height }, { motion: true, wait: 900 });
        await p.waitForSelector(`#pd-loading${value ? "[data-value='46']" : ""}`);
        await p.waitForTimeout(900);
        const wide = await p.evaluate(() => {
          const box = document.getElementById("pd-loading");
          return [...box.querySelectorAll("p,span,b,.pd-logo")].filter((e) => {
            const r = e.getBoundingClientRect();
            return (
              r.width > 1 &&
              !e.closest("svg,.pd-wet") &&
              getComputedStyle(e).visibility !== "hidden" &&
              (r.right > innerWidth + 1 || r.left < -1)
            );
          }).length;
        });
        console.log(wide ? "FAIL" : "ok  ", "screen", id, mode, width, wide);
        await p.screenshot({
          path: `${OUT}/screen-${id}-${mode}-${width}.png`,
          animations: "allow",
        });
        await p.context().close();
      });
}
if (only.includes("exits")) {
  // How every loading screen leaves, every 80 ms: while nobody knew how long, on a computer in light, and from 46 % on, on a
  // phone in dark. The clock is set by hand, so a busy machine does not skip a frame.
  const { LOADING_NAMES } = await import("../loading/names.ts");
  for (const { id, value } of LOADING_NAMES.filter(
    (s) => !process.env.ONLY || s.id === process.env.ONLY,
  ))
    for (const [known, mode, width, height] of /** @type {const} */ ([
      [false, "light", 1280, 800],
      [true, "dark", 390, 844],
    ]))
      jobs.push(async () => {
        const path = `starts/${id}${known && value ? "-steps" : ""}/hold`;
        const p = await go(path, { mode }, { width, height }, { motion: true, wait: 900 });
        await p.waitForSelector("#pd-loading");
        await p.waitForTimeout(900);
        // The same as loadingDone() does, and every movement stopped where it is at that moment.
        const long = await p.evaluate(() => {
          const el = document.getElementById("pd-loading");
          if (el.dataset.value !== undefined) {
            el.dataset.value = "100";
            el.style.setProperty("--p-value", "100");
          }
          el.dataset.done = "";
          el.getBoundingClientRect();
          window.all = el.getAnimations({ subtree: true }).map((a) => {
            a.pause();
            const first = a instanceof CSSTransition;
            return { a, from: first ? 0 : Number(a.currentTime ?? 0) };
          });
          return Math.max(
            ...window.all
              .filter(({ a }) => a instanceof CSSTransition)
              .map(({ a }) => Number(a.effect.getComputedTiming().endTime)),
          );
        });
        // After 600 ms it is taken away, whatever still moves.
        console.log(long < 601 ? "ok  " : "FAIL", "exit", id, known ? "known" : "idle", long);
        for (let i = 0; i < 8; i++) {
          await p.evaluate((t) => {
            for (const { a, from } of window.all) a.currentTime = from + t;
          }, i * 80);
          await p.screenshot({
            path: `${OUT}/exit-${id}-${known ? "known" : "idle"}-${i}.png`,
            animations: "allow",
          });
        }
        await p.context().close();
      });
}
if (want("html"))
  jobs.push(async () => {
    for (const id of ["loading-bar", "loading-app"])
      for (const scheme of ["light", "dark"])
        for (const [width, height] of /** @type {const} */ ([
          [1440, 900],
          [390, 844],
        ])) {
          const c = await b.newContext({
            viewport: { width, height },
            colorScheme: scheme,
            javaScriptEnabled: false,
          });
          const p = await c.newPage();
          const html = readFileSync(
            resolve(import.meta.dirname, `../registry/paradise/blocks/${id}/${id}.html`),
            "utf8",
          );
          await p.setContent(
            `<!doctype html><html><body style="margin:0">${html}<main>app</main></body></html>`,
          );
          await p.waitForTimeout(700);
          await p.screenshot({
            path: `${OUT}/html-${id}-${scheme}-${width}.png`,
            animations: "allow",
          });
          await c.close();
        }
  });
if (want("keys"))
  for (const path of ["system", "colours", "type", "sizes", "motion", "loading"])
    jobs.push(async () => {
      // Every stop of the Tab key: seen, inside the window, with a line round it. The rest is in audit.mjs.
      const p = await go(path, {}, { width: 1280, height: 900 }, { wait: 700 });
      await p.evaluate(() => {
        const main = document.querySelector("main");
        main.tabIndex = -1;
        main.focus();
      });
      const lost = [];
      let stops = 0;
      for (; stops < 200; stops++) {
        await p.keyboard.press("Tab");
        const at = await p.evaluate(() => {
          const e = document.activeElement;
          if (!e || !e.closest("main")) return null;
          const near = e.closest("label") ?? e;
          const lined = [e, e.parentElement, near, near.parentElement, e.nextElementSibling].some(
            (x) => {
              const s = x && getComputedStyle(x);
              return s && s.outlineStyle !== "none" && s.outlineWidth !== "0px";
            },
          );
          const r = near.getBoundingClientRect();
          return {
            name: `${e.tagName} ${e.getAttribute("aria-label") ?? e.textContent?.slice(0, 24)}`,
            ok:
              e.tagName === "IFRAME" ||
              (lined && r.width > 0 && r.bottom > 0 && r.top < innerHeight),
          };
        });
        if (!at) break;
        if (!at.ok) lost.push(at.name);
        if (at.name.includes("Ask for a price"))
          await p.screenshot({ path: `${OUT}/keyboard-ring.png` });
      }
      console.log(
        lost.length || stops < 5 || stops === 200 ? "FAIL" : "ok  ",
        "keys",
        path,
        stops,
        "stops",
        lost.slice(0, 5).join(" | "),
      );
      await p.context().close();
    });
if (want("fade"))
  jobs.push(async () => {
    for (const id of ["loading-bar-steps", "loading-app"]) {
      const p = await go(
        `starts/${id}/hold`,
        {},
        { width: 1280, height: 800 },
        { motion: true, wait: 700 },
      );
      await p.screenshot({ path: `${OUT}/start-${id}-0.png` });
      const box = () =>
        p.evaluate(() =>
          [...document.querySelectorAll("#root nav, #root header, #root h1, #root table")].map(
            (e) =>
              ["x", "y", "width", "height"]
                .map((k) => Math.round(e.getBoundingClientRect()[k]))
                .join(),
          ),
        );
      const before = await box();
      // Where the grey frame says the menu and the bar are, against where they are.
      if (id === "loading-app")
        console.log(
          "frame against app",
          await p.evaluate(() => {
            const r = (s) => {
              const e = document.querySelector(s);
              const q = e?.getBoundingClientRect();
              return q && [q.x, q.y, q.width, q.height].map(Math.round).join();
            };
            return {
              side: [r(".pd-side"), r("[data-slot=sidebar]")],
              top: [r(".pd-top"), r("[data-slot=top-bar]")],
              title: [r(".pd-title"), r("[data-slot=page-header]")],
              list: [r(".pd-list"), r("[data-slot=card]")],
              row: [r(".pd-row:nth-child(2)"), r("[data-slot=table-body] tr")],
              item: [r(".pd-item:nth-child(3)"), r("[data-slot=sidebar-item]:nth-child(2)")],
            };
          }),
        );
      await p.evaluate(() => {
        document.getElementById("pd-loading").dataset.done = "";
      });
      // The clock of the fade is set by hand, like that of the loaders.
      for (const [i, at] of (id === "loading-app" ? [180, 240, 310] : [280, 360, 460]).entries()) {
        await p.evaluate((t) => {
          for (const a of document.getElementById("pd-loading").getAnimations({ subtree: true })) {
            if (!(a instanceof CSSTransition)) continue;
            a.pause();
            a.currentTime = t;
          }
        }, at);
        await p.screenshot({ path: `${OUT}/start-${id}-${i + 1}.png`, animations: "allow" });
      }
      await p.evaluate(() =>
        document
          .getElementById("pd-loading")
          .getAnimations({ subtree: true })
          .forEach((a) => a instanceof CSSTransition && a.finish()),
      );
      await p.waitForTimeout(100);
      await p.screenshot({ path: `${OUT}/start-${id}-4.png` });
      console.log(
        JSON.stringify(before) === JSON.stringify(await box()) ? "ok   " : "FAIL ",
        id,
        "nothing moved when it left",
      );
      await p.context().close();
    }
  });
await Promise.all(jobs.map((j) => j().catch((e) => console.log("FAIL", e.message.slice(0, 400)))));
await end();
