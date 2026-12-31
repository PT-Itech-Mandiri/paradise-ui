// ring.mjs [id,id] [style,style]: is the line round what the keyboard is on really drawn, and whole? Goes through every
// component page and the page "Controls you feel" with the Tab key, and into what opens. For each stop it takes the picture with
// the line and without it, and compares them along the four sides: a side that is the same in both is missing or cut off.
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { ITEMS } from "../docs/items.ts";
import { site } from "./browser.mjs";

const args = process.argv.slice(2);
const some = args.find((a) => a.split(",").every((x) => ITEMS[x] || x === "feel"));
const styles = (args.find((a) => a !== some) ?? "lobby,console").split(",");
const OUT = resolve(import.meta.dirname, "../../out/ring");
mkdirSync(OUT, { recursive: true });
const pages = some
  ? some.split(",")
  : [
      ...Object.keys(ITEMS).filter((i) => !["start", "code", "blocks"].includes(ITEMS[i].group)),
      "feel",
    ];
const { b, go, end } = await site(Number(process.env.PORT ?? 4495));
const eye = await (await b.newContext()).newPage();
/** Along each side of the line, how much of its middle part differs between the two pictures, 0 to 1. */
const compare = (on, off, line) =>
  eye.evaluate(
    async ([a, c, l]) => {
      const load = async (s) => {
        const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob());
        const x = new OffscreenCanvas(i.width, i.height).getContext("2d");
        x.drawImage(i, 0, 0);
        return x.getImageData(0, 0, i.width, i.height);
      };
      const [p, q] = [await load(a), await load(c)];
      const differs = (x, y) => {
        for (let dx = -1; dx <= 1; dx++)
          for (let dy = -1; dy <= 1; dy++) {
            const at = ((Math.round(y) + dy) * p.width + Math.round(x) + dx) * 4;
            if (
              Math.abs(p.data[at] - q.data[at]) +
                Math.abs(p.data[at + 1] - q.data[at + 1]) +
                Math.abs(p.data[at + 2] - q.data[at + 2]) >
              24
            )
              return true;
          }
        return false;
      };
      const side = (f) => {
        let n = 0;
        for (let i = 0; i < 21; i++) if (f(0.42 + (0.16 * i) / 20)) n++;
        return n / 21;
      };
      return {
        top: side((t) => differs(l.x + l.w * t, l.y)),
        right: side((t) => differs(l.x + l.w, l.y + l.h * t)),
        bottom: side((t) => differs(l.x + l.w * t, l.y + l.h)),
        left: side((t) => differs(l.x, l.y + l.h * t)),
      };
    },
    [on.toString("base64"), off.toString("base64"), line],
  );
/** What the keyboard is on, and the line that belongs to it: its own, or that of something round, in or beside it. */
const look = (p) =>
  p.evaluate(async () => {
    const e = document.activeElement;
    if (!e || e === document.body) return null;
    const drawn = (x) => {
      const s = getComputedStyle(x);
      // A field under a drawn control is there for the keyboard only: its own line cannot be seen.
      if (
        x.hasAttribute("data-always") ||
        (x.offsetWidth < 4 && x.offsetHeight < 4) ||
        s.opacity === "0" ||
        s.clipPath !== "none"
      )
        return false;
      return (
        s.outlineStyle !== "none" &&
        Number.parseFloat(s.outlineWidth) > 0 &&
        s.visibility !== "hidden"
      );
    };
    const near = [e, ...e.querySelectorAll("*")];
    for (let up = e, i = 0; i < 4 && up.parentElement && up.parentElement !== document.body; i++) {
      near.push(...up.parentElement.children, up.parentElement);
      up = up.parentElement;
    }
    const holder = near.find(drawn);
    const name = `${e.tagName.toLowerCase()}${e.dataset.slot ? `[${e.dataset.slot}]` : ""} "${(e.getAttribute("aria-label") ?? e.closest("label")?.textContent ?? e.textContent ?? "").trim().slice(0, 28)}"`;
    const at = {
      name,
      stage: !!e.closest("[data-stage]") || location.hash.includes("feel"),
      popup: !!e.closest("[data-open], [role=dialog], [role=menu], [role=listbox]"),
      opens: e.getAttribute("aria-haspopup") ?? "",
      guard: e.hasAttribute("data-base-ui-focus-guard") || e.getAttribute("aria-hidden") === "true",
      panel: /^(dialog|alertdialog)$/.test(e.getAttribute("role") ?? ""),
      lit: e.hasAttribute("data-highlighted") || !!e.getAttribute("aria-activedescendant"),
    };
    if (!holder) return { ...at, line: null };
    holder.scrollIntoView({ block: "center", inline: "nearest" });
    await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
    const r = holder.getBoundingClientRect();
    const s = getComputedStyle(holder);
    const o = Number.parseFloat(s.outlineOffset) + Number.parseFloat(s.outlineWidth) / 2;
    return {
      ...at,
      line: { x: r.x - o, y: r.y - o, w: r.width + 2 * o, h: r.height + 2 * o },
      round: Math.abs(r.width - r.height) < 2,
    };
  });
const found = new Map();
const panels = new Set();
const shown = new Set();
let stops = 0;
const report = async (p, where, at, what) => {
  const key = `${where.id} ${at.name}: ${what}`;
  const all = found.get(key) ?? [];
  if (!all.length) await p.screenshot({ path: `${OUT}/${where.id}-${found.size}.png` });
  all.push(where.look);
  found.set(key, all);
};
async function stop(p, where) {
  const at = await look(p);
  if (!at || at.guard || (!at.stage && !at.popup)) return at;
  stops++;
  if (!at.line) {
    // A panel that has just opened holds the keyboard itself until the first Tab.
    if (at.panel) panels.add(where.id);
    else if (!at.lit) await report(p, where, at, "no line");
    return at;
  }
  const v = p.viewportSize();
  const l = at.line;
  const clip = { x: Math.max(0, Math.floor(l.x - 6)), y: Math.max(0, Math.floor(l.y - 6)) };
  clip.width = Math.min(v.width, Math.ceil(l.x + l.w + 6)) - clip.x;
  clip.height = Math.min(v.height, Math.ceil(l.y + l.h + 6)) - clip.y;
  if (clip.width < 4 || clip.height < 4) {
    await report(p, where, at, "outside the window");
    return at;
  }
  const on = await p.screenshot({ clip });
  await p.evaluate(() => document.documentElement.setAttribute("data-no-ring", ""));
  const off = await p.screenshot({ clip });
  await p.evaluate(() => document.documentElement.removeAttribute("data-no-ring"));
  const sides = await compare(on, off, { x: l.x - clip.x, y: l.y - clip.y, w: l.w, h: l.h });
  // What is taller than the window cannot show all its sides at once.
  const tall = l.h > v.height - 12;
  const cut = Object.entries(sides).filter(
    ([k, n]) => n < 0.6 && !(tall && (k === "top" || k === "bottom")),
  );
  if (cut.length)
    await report(
      p,
      where,
      at,
      cut.length === 4
        ? "the line is not drawn"
        : `cut off at the ${cut.map(([k]) => k).join(", ")}`,
    );
  return at;
}
const POPUP = /^(dialog|menu|listbox|true|grid)$/;
async function page(p, id, lookName) {
  const where = { id, look: lookName };
  await p.evaluate((h) => (location.hash = h), id === "feel" ? "#/feel" : `#/components/${id}`);
  await p.waitForTimeout(120);
  await p.waitForFunction(
    () =>
      !document.querySelector("[data-page-loading], [data-stage-loading]") &&
      document.querySelector("main")?.children.length,
    null,
    { timeout: 15000 },
  );
  await p.waitForTimeout(180);
  await p.evaluate((feel) => {
    // A line that is there without the keyboard is no answer to where the keyboard is.
    for (const x of document.querySelectorAll("main *")) {
      const s = getComputedStyle(x);
      if (s.outlineStyle !== "none" && Number.parseFloat(s.outlineWidth) > 0) x.dataset.always = "";
    }
    const from =
      document.querySelector(feel ? "main" : "[data-stage]") ?? document.querySelector("main");
    from.tabIndex = -1;
    from.focus({ preventScroll: true });
  }, id === "feel");
  let before = "";
  for (let i = 0; i < (id === "feel" ? 220 : 24); i++) {
    await p.keyboard.press("Tab");
    const at = await stop(p, where);
    if (!at || (!at.stage && !at.guard)) break;
    // A field that keeps the Tab key, or the same stop twice, would go on for ever.
    const now = await p.evaluate(() => {
      const e = document.activeElement;
      const n = (e.dataset.seen = String(Number(e.dataset.seen ?? 0) + 1));
      return n;
    });
    if (Number(now) > 2) break;
    if (POPUP.test(at.opens) && at.name !== before) {
      before = at.name;
      await p.keyboard.press("Enter");
      await p.waitForTimeout(260);
      if (
        await p.evaluate(
          () =>
            !!document.activeElement?.closest(
              "[role=dialog], [role=alertdialog], [role=menu], [role=listbox], [data-open]",
            ),
        )
      ) {
        const first = await stop(p, where);
        for (let k = 0; k < 6; k++) {
          await p.keyboard.press(
            at.opens === "menu" || at.opens === "listbox" ? "ArrowDown" : "Tab",
          );
          await p.waitForTimeout(40);
          const inside = await stop(p, where);
          // The panel had no line of its own, so the first Tab in it has to show one.
          if (k === 0 && first?.panel && !first.line) {
            if (inside?.line && inside.popup) shown.add(id);
            else await report(p, where, first, "the first Tab in the panel shows no line");
          }
          if (!inside || inside.stage) break;
        }
      }
      await p.keyboard.press("Escape");
      await p.waitForTimeout(260);
    }
  }
}
const jobs = styles.flatMap((style) =>
  ["light", "dark"].flatMap((mode) => {
    const half = Math.ceil(pages.length / 2);
    // The long page goes with the shorter half.
    return [pages.slice(0, half), pages.slice(half)].map((list) => ({ style, mode, list }));
  }),
);
const failed = [];
await Promise.all(
  Array.from({ length: Number(process.env.AT_ONCE ?? 4) }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const { style, mode, list } = job;
      const p = await go(
        "components/badge",
        { style, mode },
        { width: 1280, height: 900 },
        { wait: 300 },
      );
      await p.addStyleTag({
        content:
          "*,*::before,*::after{transition:none!important;animation:none!important}[data-no-ring] *{outline-color:transparent!important}",
      });
      for (const id of list)
        await page(p, id, `${style} ${mode}`).catch((e) =>
          failed.push(`${id} ${style} ${mode}: ${e.message.slice(0, 160)}`),
        );
      await p.context().close();
    }
  }),
);
for (const [what, where] of found) console.log(`FAIL ${what} (${where.join(", ")})`);
for (const f of failed) console.log(`BROKE ${f}`);
console.log(
  `the panel itself holds the keyboard when it opens, with no line: ${[...panels].join(", ") || "none"}`,
);
console.log(`the first Tab in it then shows one: ${[...shown].join(", ") || "none"}`);
console.log(
  `${stops} stops on ${pages.length} pages in ${styles.join(" and ")}, light and dark: ${found.size} to look at`,
);
await end();
process.exit(found.size || failed.length ? 1 : 0);
