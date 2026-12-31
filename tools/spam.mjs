// spam.mjs [style,style] [light,dark]: opens, closes half way, turns round and hammers everything that opens, with the mouse and with
// the keys, at full speed. After each round nothing may be left over it: no layer, no lock, no lost focus, no jump of the page.
// axe looks at it closed and open. LANES=3 at a time. CALM=1 is a reader who wants less movement, MOTION=0 an app without any.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { site } from "./browser.mjs";

const [styles = "lobby,steel", modes = "light", only = ""] = process.argv.slice(2);
const { go, end } = await site(Number(process.env.PORT ?? 4491));
const axe = readFileSync(
  resolve(import.meta.dirname, "../node_modules/axe-core/axe.min.js"),
  "utf8",
);
/** id: [role, name, where it opens, how: click, hover, right]. */
const OPEN = {
  popover: ["button", /What is SCH/, "[data-slot=popover-content]"],
  menu: ["button", "Actions", "[role=menu]"],
  "context-menu": [null, "Right click here, or press long", "[role=menu]", "right"],
  menubar: ["menuitem", "File", "[role=menu]"],
  select: ["combobox", "Size", "[role=listbox]"],
  combobox: ["combobox", "One", "[role=listbox]"],
  autocomplete: ["combobox", "Subject", "[role=listbox]"],
  "date-picker": ["button", /Deliver on/, "[data-slot=date-picker]"],
  tooltip: ["button", "Print", "[data-slot=tooltip]", "hover"],
  "preview-card": ["link", "weld neck flange", "[data-slot=preview-card-content]", "hover"],
  "navigation-menu": ["button", "Goods", "[data-slot=navigation-menu-popup]"],
  dialog: ["button", "In three steps", "[role=dialog]", "modal"],
  "alert-dialog": ["button", "Delete order", "[role=alertdialog]", "modal"],
  "shutter-dialog": ["button", "Open bay shutter", "[role=dialog]", "modal"],
  drawer: ["button", "From the right", "[role=dialog]", "modal"],
  command: ["button", /Open the palette/, "[role=dialog]", "modal"],
};
const bad = [];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function round(id, [role, name, box, how = "click"], style, mode) {
  const p = await go(
    `components/${id}`,
    { style, mode },
    { width: 1100, height: 720 },
    { motion: !process.env.CALM, wait: 300 },
  );
  if (process.env.MOTION) await p.addStyleTag({ content: `:root{--motion:${process.env.MOTION}}` });
  const say = (ok, what) => {
    if (!ok) bad.push(`${id} ${style} ${mode}: ${what}`);
  };
  const t = role
    ? p.getByRole(role, { name, exact: typeof name === "string" }).first()
    : p.getByText(name).first();
  await p.locator("[data-stage]").evaluate((e) => e.scrollIntoView({ block: "center" }));
  const r = await t.boundingBox();
  const [x, y] = [r.x + r.width / 2, r.y + r.height / 2];
  const popup = p.locator(`${box}:visible`).last();
  const hit = async () => {
    if (how === "hover") return p.mouse.move(x, y, { steps: 3 });
    await p.mouse.move(x, y);
    await p.mouse.click(x, y, { button: how === "right" ? "right" : "left" });
  };
  const off = () =>
    how === "hover" ? p.mouse.move(5, 700, { steps: 3 }) : p.keyboard.press("Escape");
  const shown = () =>
    p.evaluate((box) => {
      const e = [...document.querySelectorAll(box)].at(-1);
      if (!e) return null;
      let o = 1;
      for (let n = e; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
      const r = e.getBoundingClientRect();
      return {
        o,
        w: r.width,
        h: r.height,
        in: r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1,
        end: e.hasAttribute("data-ending-style"),
      };
    }, box);
  /** Nothing of it is left, the page is free again, and the keys are where they were. */
  const clean = async (when, focus = true) => {
    const ok = await p
      .waitForFunction(
        (box) => ![...document.querySelectorAll(box)].some((e) => e.getClientRects().length),
        box,
        { timeout: 2500 },
      )
      .then(
        () => true,
        () => false,
      );
    if (!ok) {
      const s = await shown();
      return say(false, `${when}: it is still there ${JSON.stringify(s)}`);
    }
    await wait(60);
    const left = await p.evaluate(() => ({
      veil: [...document.querySelectorAll("body *")].filter((e) => {
        const s = getComputedStyle(e);
        const r = e.getBoundingClientRect();
        return (
          s.position === "fixed" &&
          s.pointerEvents !== "none" &&
          r.width > innerWidth * 0.9 &&
          r.height > innerHeight * 0.9
        );
      }).length,
      lock:
        getComputedStyle(document.body).overflow === "hidden" ||
        getComputedStyle(document.documentElement).overflowY === "hidden",
      inert: document.querySelectorAll(
        "#root[inert], #root[aria-hidden=true], #root > [inert], #root > [aria-hidden=true]",
      ).length,
      still: getComputedStyle(document.body).pointerEvents === "none",
      top: scrollY,
      focus:
        document.activeElement === document.body
          ? ""
          : (document.activeElement?.getAttribute("aria-label") ??
            document.activeElement?.textContent ??
            document.activeElement?.tagName),
    }));
    say(
      !left.veil && !left.lock && !left.inert && !left.still,
      `${when}: ${JSON.stringify(left)} stays behind`,
    );
    say(left.top === top, `${when}: the page scrolled from ${top} to ${left.top}`);
    if (focus && how !== "hover" && how !== "right") {
      const at = await t.evaluate(
        (e) =>
          e === document.activeElement ||
          e.contains(document.activeElement) ||
          !!e
            .closest("[data-slot=input-group],[data-slot=combobox]")
            ?.contains(document.activeElement),
      );
      say(at, `${when}: the focus is on "${left.focus}"`);
    }
  };
  const opened = async (when) => {
    await popup.waitFor({ timeout: 2500 }).catch(() => undefined);
    await wait(420);
    const s = await shown();
    say(
      s && s.o > 0.99 && s.w > 10 && s.h > 10 && s.in && !s.end,
      `${when}: it should be open and is ${JSON.stringify(s)}`,
    );
  };
  const look = async (when) => {
    await p.evaluate(axe);
    const { violations } = await p.evaluate(() =>
      globalThis.axe.run(document, { resultTypes: ["violations"] }),
    );
    for (const v of violations)
      // Base UI's own guards catch the focus before it lands on them.
      if (["serious", "critical"].includes(v.impact) && v.id !== "aria-hidden-focus")
        say(
          false,
          `axe ${when}: ${v.id} ${v.nodes
            .slice(0, 2)
            .map(
              (n) =>
                `${n.target.join(" ").slice(0, 90)} ${(n.any[0]?.message ?? n.all[0]?.message ?? "").slice(0, 120)}`,
            )
            .join("; ")}`,
        );
  };
  const top = await p.evaluate(() => scrollY);
  await p.evaluate(() => {
    globalThis.jumps = [];
    new PerformanceObserver((l) => {
      for (const e of l.getEntries())
        globalThis.jumps.push(
          ...(e.sources ?? []).map(
            (s) =>
              `${e.value.toFixed(4)} ${s.node?.nodeName}.${s.node?.dataset?.slot ?? s.node?.className ?? ""}`,
          ),
        );
    }).observe({ type: "layout-shift", buffered: false });
  });
  await look("closed");
  await hit();
  await opened("opened");
  await look("open");
  await off();
  await clean("closed");
  // Half way in, and out again.
  for (const ms of [20, 60, 110]) {
    await hit();
    // Esc before there is anything has nothing to close.
    await popup.waitFor({ timeout: 1500 }).catch(() => undefined);
    await wait(ms);
    await off();
    await clean(`closed after ${ms} ms`);
  }
  // Out, and in again before it was gone.
  await hit();
  await opened("before it turns round");
  await off();
  await wait(35);
  await hit();
  await opened("turned round");
  await off();
  await clean("closed after turning round");
  // By the keys.
  if (role && how !== "hover") {
    await t.focus();
    for (const ms of [15, 50, 200]) {
      await p.keyboard.press(role === "combobox" && id !== "select" ? "ArrowDown" : "Enter");
      await wait(ms);
      await p.keyboard.press("Escape");
      if (role === "combobox") await p.keyboard.press("Escape");
      await clean(`by the keys, ${ms} ms`);
    }
  }
  // Without mercy.
  let seed = 7;
  for (let i = 0; i < 16; i++) {
    seed = (seed * 16807) % 2147483647;
    await (i % 2 ? off() : hit());
    await wait(seed % 90);
  }
  await wait(120);
  await off();
  if (await p.locator(box).count()) await off();
  await clean("after sixteen quick ones", false);
  const jumps = await p.evaluate(() => globalThis.jumps.filter((j) => !/\.(sr-only)/.test(j)));
  say(!jumps.length, `layout moved: ${[...new Set(jumps)].slice(0, 3).join(" | ")}`);
  await p.context().close();
}
const jobs = styles.split(",").flatMap((s) =>
  modes.split(",").flatMap((m) =>
    Object.entries(OPEN)
      .filter(([id]) => !only || only.split(",").includes(id))
      .map(
        ([id, o]) =>
          () =>
            round(id, o, s, m).catch((e) =>
              bad.push(`${id} ${s} ${m}: ${String(e).slice(0, 200)}`),
            ),
      ),
  ),
);
const all = jobs.length;
await Promise.all(
  Array.from({ length: Number(process.env.LANES ?? 3) }, async () => {
    while (jobs.length) await jobs.shift()();
  }),
);
await end();
for (const b of bad) console.log("FAIL", b);
console.log(`${all} rounds, ${bad.length} faults`);
process.exit(bad.length ? 1 : 0);
