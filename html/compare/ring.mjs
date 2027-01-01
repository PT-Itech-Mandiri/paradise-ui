// ring.mjs [chromium|firefox]: presses Tab through the page, the dialog and every small part, in four looks. At each stop two
// pictures, one with the ring made transparent: the same picture means that nothing was drawn, whatever the styles say.
import { go, launch, serve, url } from "./lib.mjs";
import { html } from "./states.mjs";

const b = await launch();
const stop = await serve("html");
let [bad, seen] = [0, 0];
const LOOKS = [
  ["lobby", "light"],
  ["lobby", "dark"],
  ["steel", "light"],
  ["pop", "dark"],
  ["console", "light"],
];
const VIEWS = {
  parts: async (p) => void (await p.goto(url("html", "parts.html"), { waitUntil: "load" })),
  sidebar: async (p) => void (await p.goto(url("html", "sidebar.html"), { waitUntil: "load" })),
  page: async () => undefined,
  // The first field has the focus from the start: there and back, so the keys have brought it.
  dialog: async (p) => {
    await p.getByRole("button", { name: "New order" }).click();
    await p.keyboard.press("Tab");
    await p.keyboard.press("Shift+Tab");
  },
  states: async (p) => p.evaluate((t) => (document.body.innerHTML = t), html),
};
async function walk(view, style, mode) {
  const p = await go(b, "html", { style, mode });
  await VIEWS[view](p);
  await p.addStyleTag({
    content:
      "*,*::before,*::after{transition:none!important;animation:none!important}html.bare *,html.bare *::after{outline-color:transparent!important}",
  });
  await p.mouse.move(2, 2);
  const been = new Set();
  for (let i = 0; i < 130; i++) {
    if (i || view !== "dialog") await p.keyboard.press("Tab");
    const at = await p.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body || e === document.documentElement) return null;
      e.dataset.stop ??= String(document.querySelectorAll("[data-stop]").length);
      e.scrollIntoView({ block: "center", behavior: "instant" });
      // The frame round a table draws the ring for the box in it
      const frame = e.parentElement.matches(".pd-table-frame") && e.parentElement;
      // A choice on a card and a place for files draw it round the whole of it
      const card = getComputedStyle(e).outlineStyle === "none" && e.closest(".pd-choice, .pd-file");
      const r = (card || e).getBoundingClientRect();
      const s = frame ? getComputedStyle(frame, "::after") : getComputedStyle(card || e);
      const name =
        e.getAttribute("aria-label") || e.name || e.textContent.trim().slice(0, 20) || e.tagName;
      return {
        id: e.dataset.stop,
        name: `${e.className.split(" ")[0]} "${name}" ${e.dataset.c ?? ""}`,
        frame: !!frame,
        r: [r.x, r.y, r.width, r.height],
        line: `${s.outlineStyle} ${s.outlineWidth}`,
        kind: e.type ?? e.tagName,
      };
    });
    if (!at) continue;
    if (been.has(at.id)) break;
    been.add(at.id);
    const [x, y, w, h] = at.r;
    const left = Math.max(0, x - 6);
    const top = Math.max(0, y - 6);
    const clip = {
      x: left,
      y: top,
      width: Math.min(1440, x + w + 6) - left,
      height: Math.min(900, y + h + 6) - top,
    };
    // On a table only its upper edge counts: that is where the head could lie over it.
    if (at.frame) clip.height = 12;
    const drawn = await p.screenshot({ clip });
    await p.evaluate(() => document.documentElement.classList.add("bare"));
    const bare = await p.screenshot({ clip });
    await p.evaluate(() => document.documentElement.classList.remove("bare"));
    seen++;
    if (!drawn.equals(bare) && at.line === "solid 2px") continue;
    bad++;
    console.log(
      `FAIL ${style} ${mode} ${view} ${at.name}: ${drawn.equals(bare) ? "no ring drawn" : "a ring"}, ${at.line}`,
    );
  }
  // Buttons, tabs, the box of the table, fields and selects of the page; two fields and three buttons of the dialog; every state.
  const least = { page: 12, dialog: 5, states: 36, parts: 50, sidebar: 4 }[view];
  if (been.size < least) {
    bad++;
    console.log(
      `FAIL ${style} ${mode} ${view}: Tab stopped at ${been.size} places, ${least} expected`,
    );
  }
  await p.context().close();
}
for (const [style, mode] of LOOKS)
  await Promise.all(Object.keys(VIEWS).map((v) => walk(v, style, mode)));
await b.close();
stop();
console.log(`${seen} stops of the Tab key, ${bad} without a ring`);
process.exit(bad ? 1 : 0);
