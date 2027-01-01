// parts.mjs [style,style] [html,php,blade]: every part of html/docs against the same part in React, in its own section: place, size
// and the computed values that make the look, closed and open, in both widths, light and dark. Prints what differs.
import { calm, go, launch, read, serve, wear } from "./lib.mjs";

const styles = (process.argv[2] ?? "lobby,steel,outline,pop,console,linen,foundry,brand").split(
  ",",
);
const kinds = (process.argv[3] ?? "html,php,blade").split(",");
const slot = (s) => `[data-slot=${s}]`;
const BUTTON = { [slot("button")]: ".pd-button" };
const LABEL = { [slot("field-label")]: ".pd-label" };
const FIELD = { ...LABEL, [slot("field-help")]: ".pd-help" };
/** part: what in React is what here. */
const PAGE = {
  accordion: {
    [slot("accordion-item")]: ".pd-accordion-item",
    [slot("accordion-trigger")]: ".pd-accordion-trigger",
    "[data-slot=accordion-content]>div": ".pd-accordion-content",
  },
  alert: { [slot("alert")]: ".pd-alert", ...BUTTON },
  avatar: {
    [slot("avatar")]: ".pd-avatar:not(.pd-avatar-more)",
    "[data-slot=avatar]>:first-child": ".pd-avatar-letters",
    "[data-slot=avatar-group]>:last-child": ".pd-avatar-more",
  },
  badge: { [slot("badge")]: ".pd-badge" },
  breadcrumb: { "ol>li>a": "ol>li>a", "[aria-current=page]": "[aria-current=page]" },
  button: BUTTON,
  card: {
    [slot("card")]: ".pd-card",
    [slot("card-header")]: ".pd-card-header",
    [slot("card-title")]: ".pd-card-title",
    [slot("card-text")]: ".pd-card-text",
    [slot("card-body")]: ".pd-card-body",
    [slot("card-footer")]: ".pd-card-footer",
    ...BUTTON,
  },
  checkbox: {
    [slot("field-item")]: ".pd-item",
    [slot("checkbox")]: ".pd-checkbox",
    ...FIELD,
  },
  empty: {
    [slot("empty")]: ".pd-empty",
    [slot("drawing")]: ".pd-drawing",
    "[data-slot=empty]>p:nth-of-type(1)": ".pd-empty-title",
    "[data-slot=empty]>p:nth-of-type(2)": ".pd-empty-text",
    ...BUTTON,
  },
  "file-upload": {
    [slot("file-upload")]: ".pd-file",
    "[data-slot=file-upload]>span:nth-of-type(1)": ".pd-file-title",
    "[data-slot=file-upload]>span:nth-of-type(2)": ".pd-file-note",
  },
  "icon-button": BUTTON,
  input: { [slot("input")]: ".pd-input", [slot("field-error")]: ".pd-error", ...FIELD },
  link: { a: ".pd-link" },
  loader: { [slot("loader")]: ".pd-loader", "[data-slot=loader] svg": ".pd-loader svg" },
  nav: {
    "ul>li>a": ".pd-nav-list>li>a",
    "ul>li>button": ".pd-nav-list>li>button",
  },
  pagination: {
    [slot("pagination")]: ".pd-pagination",
    "[data-slot=pagination]>div>span:first-child": ".pd-pagination-count",
    ...BUTTON,
  },
  progress: {
    [slot("progress")]: ".pd-progress",
    "[data-slot=progress]>.col-span-2": ".pd-progress-track",
  },
  radio: {
    [slot("field-set")]: "fieldset.pd-field",
    [slot("field-legend")]: ".pd-legend>span",
    [slot("field-item")]: ".pd-item",
    [slot("radio-item")]: ".pd-item .pd-radio",
    [slot("radio-card")]: ".pd-choice",
    "[data-slot=radio-card]>:last-child": ".pd-choice .pd-radio",
    ...LABEL,
  },
  select: { [slot("select-trigger")]: ".pd-select", ...LABEL },
  skeleton: { [slot("skeleton")]: ".pd-skeleton" },
  spinner: { [slot("spinner")]: ".pd-spinner" },
  switch: { [slot("field-item")]: ".pd-item", [slot("switch")]: ".pd-switch", ...LABEL },
  table: {
    [slot("table-header")]: ".pd-table th",
    [slot("table-cell")]: ".pd-table td",
    [slot("badge")]: ".pd-badge",
  },
  tabs: {
    [slot("tabs-list")]: ".pd-tabs-list",
    [slot("tab")]: ".pd-tab",
    [slot("tab-panel")]: ".pd-tab-panel",
  },
  textarea: { [slot("textarea")]: ".pd-textarea", ...FIELD },
};
const press = (name) => async (p) => {
  await p.getByRole("button", { name }).first().click();
  await p.mouse.move(p.viewportSize().width - 2, 2);
};
/** Another style makes the page another size, and the button goes away from under the mouse: then it has to go there again. */
const over = (name) => async (p) => {
  await p.mouse.move(2, 2);
  await p.locator("[data-part=tooltip]").getByRole("button", { name }).hover();
  await p.waitForTimeout(800);
};
/** name: the page, what to do first, the pairs, and the section it hangs on. */
const OPEN = {
  dialog: {
    act: press("Ask for a price"),
    pairs: {
      [slot("dialog-content")]: ".pd-dialog",
      [slot("dialog-header")]: ".pd-dialog-header",
      [slot("dialog-body")]: ".pd-dialog-body",
      [slot("dialog-footer")]: ".pd-dialog-footer",
      "[data-slot=dialog-content] [data-slot=button]": ".pd-dialog .pd-button",
    },
  },
  drawer: {
    act: press("Show the order"),
    pairs: {
      [slot("drawer-content")]: ".pd-drawer",
      [slot("drawer-header")]: ".pd-drawer-header",
      [slot("drawer-title")]: ".pd-drawer .pd-dialog-title",
      [slot("drawer-description")]: ".pd-drawer-text",
      [slot("drawer-body")]: ".pd-drawer-body",
      [slot("drawer-footer")]: ".pd-drawer-footer",
      "[data-slot=drawer-content] [data-slot=button]": ".pd-drawer .pd-button",
    },
  },
  popover: {
    act: press("What is SCH 40?"),
    from: "popover",
    pairs: {
      [slot("popover-content")]: ".pd-popover",
      [slot("popover-title")]: ".pd-popover-title",
      [slot("popover-text")]: ".pd-popover-text",
    },
  },
  menu: {
    act: press("Actions"),
    from: "menu",
    pairs: {
      [slot("menu-content")]: ".pd-menu",
      [slot("menu-item")]: ".pd-menu-item",
      [slot("menu-separator")]: ".pd-menu-line",
    },
  },
  goods: {
    // By keys: a panel that the mouse opened goes with it.
    act: async (p) => {
      await p.locator("[data-part=nav]").getByRole("button", { name: "Goods" }).focus();
      await p.keyboard.press("Enter");
    },
    from: "nav",
    pairs: {
      [slot("navigation-menu-popup")]: ".pd-nav-panel",
      "[data-slot=navigation-menu-popup] li>a": ".pd-nav-card",
    },
  },
  tip: {
    act: over("Send"),
    again: true,
    from: "tooltip",
    pairs: { [slot("tooltip")]: ".pd-tooltip" },
  },
  tipUnder: {
    act: over("Print"),
    again: true,
    from: "tooltip",
    pairs: { [slot("tooltip")]: ".pd-tooltip" },
  },
  toast: {
    only: ["html"],
    path: "toast",
    act: async (p) => {
      // What the server says at first is not in the page of React.
      for (const x of await p.locator(".pd-toast").getByRole("button", { name: "Dismiss" }).all())
        await x.click();
      await p.waitForFunction(() => !document.querySelector(".pd-toast"));
      await press("Save")(p);
    },
    pairs: { [slot("toast")]: ".pd-toast:last-child", ...BUTTON },
  },
  sidebar: {
    path: "sidebar",
    act: async (p, width) => {
      if (width < 768) await press(/menu/i)(p);
    },
    pairs: {
      "[data-slot=sidebar], [data-slot=drawer-content]": ".pd-sidebar",
      [slot("sidebar-header")]: ".pd-sidebar-header",
      [slot("sidebar-group")]: ".pd-sidebar-group",
      "[data-slot=sidebar-group]>p": ".pd-sidebar-label",
      "[data-slot=sidebar-group]>a": ".pd-sidebar-item",
      [slot("badge")]: ".pd-badge",
      [slot("top-bar")]: ".pd-top-bar",
      "[data-slot=top-bar] [data-slot=button]": ".pd-top-bar .pd-button",
    },
  },
  narrow: {
    path: "sidebar",
    wide: true,
    act: press(/menu/i),
    pairs: {
      [slot("sidebar")]: ".pd-sidebar",
      "[data-slot=sidebar-group]>a": ".pd-sidebar-item",
      [slot("top-bar")]: ".pd-top-bar",
    },
  },
};
const PATH = {
  react: (one) => (one ? `#part-${one}` : "#parts"),
  html: (one) => `${one ?? "parts"}.html`,
  php: (one) => `${one ?? "parts"}.php`,
  blade: (one) => (one ? `parts/${one}` : "parts"),
};
const LOOKS = styles.flatMap((s) => [
  [s, "light"],
  [s, "dark"],
]);
const b = await launch();
const stop = await serve("react", ...kinds);
let bad = 0;
let seen = 0;
const told = new Map();
function hold(what, where, react, ours) {
  if (react.length !== ours.length || !react.length) {
    bad++;
    tell(what, `${react.length} in React, ${ours.length} here`, where);
    return;
  }
  react.forEach((a, i) => {
    const o = ours[i];
    seen++;
    // What a person sees of these is a box: a tick is a picture, and a circle is as round at 50% as at 999 pixels.
    const box = /pd-(checkbox|radio|switch|spinner)$/.test(what);
    const same = (k, e) =>
      box && ["color", "font"].includes(k)
        ? ""
        : // The colour of the page you are on lies in a mark of its own, on a phone in React in the line itself.
          what === "sidebar .pd-sidebar-item" && k === "background"
          ? ""
          : what.endsWith("pd-spinner") && k === "background"
            ? ""
            : k === "radius" && Math.abs(e.w - e.h) < 1
              ? e.look[k].replaceAll("50%", "999px")
              : e.look[k];
    // On a phone the line round React's panel lies over its cards, and here beside them.
    const edge = what === "goods .pd-nav-card" && a.w < 320 ? 4 : 1;
    const diff = ["x", "y", "w", "h"]
      // The words of a legend are as wide as they are, React's box for them is as wide as the page.
      .filter(
        (k) =>
          Math.abs(a[k] - o[k]) > (k === "w" ? edge : 1) &&
          !(k === "w" && what.endsWith(".pd-legend>span")),
      )
      .map((k) => `${k} ${a[k].toFixed(1)} is ${o[k].toFixed(1)}`);
    for (const k of Object.keys(a.look))
      if (same(k, a) !== same(k, o)) diff.push(`${k} ${a.look[k]} is ${o.look[k]}`);
    if (!diff.length) return;
    bad++;
    tell(what, `"${a.words}" ${diff.join("; ")}`, where);
  });
}
/** The same fault in every style is one line. */
function tell(what, text, where) {
  const key = `${what}: ${text}`;
  told.set(key, [...(told.get(key) ?? []), where]);
}
/** `inside`: only what stands in the section itself. What opens may hang anywhere on the page. */
const take = async (p, pairs, side, from, inside) => {
  const [dx, dy] = from
    ? await p.evaluate((f) => {
        const r = document.querySelector(`[data-part="${f}"]`).getBoundingClientRect();
        return [r.x, r.y];
      }, from)
    : [0, 0];
  const all = await Promise.all(
    Object.entries(pairs).map(([r, h]) => {
      const sel = (side === "react" ? r : h)
        .split(", ")
        .map((s) => (inside ? `[data-part="${from}"] ${s}` : s))
        .join();
      return p.evaluate(read, sel);
    }),
  );
  for (const e of all.flat()) {
    e.x -= dx;
    e.y -= dy;
  }
  return all;
};
async function views(width, name) {
  const view = OPEN[name];
  if (view?.wide && width < 768) return;
  const use = kinds.filter((k) => !view?.only || view.only.includes(k));
  const shown = await Promise.all(
    ["react", ...use].map(async (kind) => {
      const p = await go(b, kind, {}, { width, path: PATH[kind](view?.path) });
      await calm(p);
      if (view) await view.act(p, width);
      await p.waitForTimeout(200);
      const looks = [];
      for (const [style, mode] of LOOKS) {
        await wear(p, style, mode);
        if (view?.again) await view.act(p, width);
        await p.waitForTimeout(40);
        looks.push(
          view
            ? { [name]: await take(p, view.pairs, kind, view.from) }
            : Object.fromEntries(
                await Promise.all(
                  Object.entries(PAGE).map(async ([id, pairs]) => [
                    id,
                    await take(p, pairs, kind, id, true),
                  ]),
                ),
              ),
        );
      }
      await p.context().close();
      return [kind, looks];
    }),
  );
  const [[, react], ...ours] = shown;
  LOOKS.forEach(([style, mode], i) => {
    for (const [kind, looks] of ours)
      for (const [id, all] of Object.entries(looks[i]))
        all.forEach((o, n) =>
          hold(
            `${id} ${Object.values(view ? view.pairs : PAGE[id])[n]}`,
            `${String(kind)} ${width} ${style} ${mode}`,
            react[i][id][n],
            o,
          ),
        );
  });
}
const jobs = [undefined, ...Object.keys(OPEN)].flatMap((v) => [1440, 360].map((w) => [w, v]));
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (let j = jobs.shift(); j; j = jobs.shift())
      await views(...j).catch((e) => {
        bad++;
        tell(`${j[1] ?? "page"} at ${j[0]}`, String(e.message).slice(0, 300), "all");
      });
  }),
);
for (const [text, where] of told)
  console.log(`FAIL ${text}\n       ${where.length} times, first ${where.slice(0, 3).join(", ")}`);
await b.close();
stop();
console.log(`${seen} parts of docs held against React, ${bad} differ`);
process.exit(bad ? 1 : 0);
