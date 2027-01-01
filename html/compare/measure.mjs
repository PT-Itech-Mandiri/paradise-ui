// measure.mjs [style,style] [html,php,blade]: every part of the HTML, PHP and Blade page against the same part in React: place, size and the
// computed values that make the look. Prints what differs.
import { calm, go, launch, read, serve, wear } from "./lib.mjs";

const styles = (process.argv[2] ?? "lobby,steel,outline,pop,console,linen,foundry,brand").split(
  ",",
);
const kinds = (process.argv[3] ?? "html,php,blade").split(",");
const PAIRS = {
  "[data-slot=top-bar]": ".pd-top-bar",
  h1: ".pd-page-title",
  "[data-slot=button]": ".pd-button",
  "[data-slot=card]": ".pd-card",
  "[data-slot=card-header]": ".pd-card-header",
  "[data-slot=card-title]": ".pd-card-title",
  "[data-slot=card-text]": ".pd-card-text",
  "[data-slot=card-body]": ".pd-card-body",
  "[data-slot=card-footer]": ".pd-card-footer",
  "[data-slot=tabs-list]": ".pd-tabs-list",
  "[data-slot=tab]": ".pd-tab",
  "[data-slot=table-header]": ".pd-table th",
  "[data-slot=table-cell]": ".pd-table td",
  "[data-slot=badge]": ".pd-badge",
  "[data-slot=field-label]": ".pd-label",
  "[data-slot=field-help]": ".pd-help",
  "[data-slot=field-error]": ".pd-error",
  "[data-slot=input]": ".pd-input:not([type=hidden])",
  "[data-slot=select-trigger]": ".pd-select",
  "[data-slot=dialog-content]": ".pd-dialog",
  "[data-slot=dialog-header]": ".pd-dialog-header",
  "[data-slot=dialog-title]": ".pd-dialog-title",
  "[data-slot=dialog-description]": ".pd-dialog-text",
  "[data-slot=dialog-body]": ".pd-dialog-body",
  "[data-slot=dialog-footer]": ".pd-dialog-footer",
  "[data-slot=menu-content]": ".pd-menu",
  "[data-slot=menu-item]": ".pd-menu-item",
  "[data-slot=menu-separator]": ".pd-menu-line",
  // Where the browser draws the list itself there is no element for it, only for its lines
  "[data-slot=select-content]": ".pd-listbox",
  "[data-slot=select-item]": "[data-line]",
};
const b = await launch();
const stop = await serve("react", ...kinds);
let bad = 0;
let seen = 0;
function hold(what, react, ours) {
  if (react.length !== ours.length) {
    bad++;
    console.log(`FAIL ${what}: ${react.length} in React, ${ours.length} here`);
    return;
  }
  const said = new Set();
  react.forEach((a, i) => {
    const o = ours[i];
    seen++;
    const diff = ["x", "y", "w", "h"]
      .filter((k) => Math.abs(a[k] - o[k]) > 1)
      .map((k) => `${k} ${a[k].toFixed(1)} is ${o[k].toFixed(1)}`);
    for (const k of Object.keys(a.look))
      if (a.look[k] !== o.look[k]) diff.push(`${k} ${a.look[k]} is ${o.look[k]}`);
    if (!diff.length) return;
    bad++;
    const text = diff.join("; ");
    if (said.has(text)) return;
    said.add(text);
    console.log(`FAIL ${what} "${a.words}": ${text}`);
  });
}
const all = async (p, side) =>
  Object.fromEntries(
    await Promise.all(
      Object.entries(PAIRS).map(async ([r, h]) => [
        r,
        await p.evaluate(read, side === "react" ? r : h),
      ]),
    ),
  );
const open = (name) => async (p) => {
  await p.getByRole("button", { name }).click();
  await p.mouse.move(2, 2);
  await p.waitForTimeout(150);
};
const VIEWS = {
  page: async () => undefined,
  dialog: open("New order"),
  menu: open("Actions"),
  list: async (p) => {
    const field = p.locator("[name=terms], [data-slot=select-trigger]").last();
    await field.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
    await field.click();
    await p.mouse.move(2, 2);
    await p.waitForTimeout(150);
    await p.evaluate(() => {
      const ours = document.querySelectorAll(".pd-listbox .pd-option");
      for (const o of ours.length
        ? ours
        : document.querySelectorAll("[name=terms] option:not([hidden])"))
        o.dataset.line = "";
    });
    // Which line is lit differs: React lights none for a mouse, the browser's own list the first.
    await p.addStyleTag({
      content:
        "[data-line]:focus{background:transparent!important;color:var(--popover-foreground)!important}",
    });
  },
  wrong: async (p, kind) => {
    if (kind === "react") return;
    await p.locator("[name=mail]").fill("ana.example.com");
    await p.getByRole("button", { name: "Save customer" }).click();
    await p.waitForSelector("[aria-invalid=true]");
    if (kind !== "html") await calm(p);
    await p.evaluate(() => (document.activeElement?.blur(), scrollTo(0, 0)));
    await p.mouse.move(2, 2);
  },
};
const LOOKS = styles.flatMap((s) => [
  [s, "light"],
  [s, "dark"],
]);
async function views(width, view) {
  const shown = Object.fromEntries(
    await Promise.all(
      ["react", ...kinds].map(async (kind) => {
        const p = await go(
          b,
          kind,
          {},
          { width, path: kind === "react" && view === "wrong" ? "#wrong" : "" },
        );
        await calm(p);
        if (view !== "list") await VIEWS[view](p, kind);
        const looks = [];
        for (const [style, mode] of LOOKS) {
          await wear(p, style, mode);
          // A list opens anew in each style: an open one stays on the side where it had room before.
          if (view === "list") await VIEWS.list(p);
          await p.waitForTimeout(30);
          looks.push(await all(p, kind));
          if (view === "list") {
            await p.keyboard.press("Escape");
            await p.waitForTimeout(50);
          }
        }
        await p.context().close();
        return [kind, looks];
      }),
    ),
  );
  LOOKS.forEach(([style, mode], i) => {
    for (const kind of kinds)
      for (const part of Object.keys(PAIRS)) {
        const ours = shown[kind][i];
        if (
          part.includes("select-content") &&
          !ours[part].length &&
          ours["[data-slot=select-item]"].length
        )
          continue;
        hold(
          `${style} ${mode} ${width} ${view} ${kind} ${PAIRS[part]}`,
          shown.react[i][part],
          shown[kind][i][part],
        );
      }
  });
}
// Two views at a time in both widths: they don't depend on each other, and four sets of pages is what a small machine holds.
for (const pair of [["page", "dialog"], ["menu", "wrong"], ["list"]])
  await Promise.all(pair.flatMap((v) => [1440, 360].map((w) => views(w, v))));
// Every state of the small parts, once: PHP and Blade write the same classes
if (kinds.includes("html")) {
  const states = await import("./states.mjs");
  const [r, h] = await Promise.all([go(b, "react", {}, { path: "#states" }), go(b, "html")]);
  await h.evaluate((t) => (document.body.innerHTML = t), states.html);
  await Promise.all([calm(r), calm(h)]);
  const read2 = (p) =>
    p.evaluate(
      `[...document.querySelectorAll("[data-c]")].map((e) => [e.dataset.c, (${String(read)})('[data-c="' + e.dataset.c + '"]')])`,
    );
  for (const [style, mode] of LOOKS) {
    await Promise.all([wear(r, style, mode), wear(h, style, mode)]);
    await h.waitForTimeout(30);
    const [a, o] = [await read2(r), Object.fromEntries(await read2(h))];
    for (const [n, x] of a) {
      for (const y of [...x, ...(o[n] ?? [])]) y.x = y.y = 0;
      hold(`${style} ${mode} state ${n}`, x, o[n] ?? []);
    }
  }
}
await b.close();
stop();
console.log(`${seen} parts held against React, ${bad} differ`);
process.exit(bad ? 1 : 0);
