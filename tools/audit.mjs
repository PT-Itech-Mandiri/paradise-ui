// audit.mjs [axe] [keys] [shift] [narrow] [style,style] [#page,page]: the built site against axe in both modes and all styles, the
// keyboard, jumps of the page when something opens, and a phone 360 pixels wide
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { site } from "./browser.mjs";

const args = process.argv.slice(2);
const styles = (
  args.find((a) => /lobby|steel|outline|pop|console|linen|foundry|brand/.test(a)) ??
  "lobby,steel,outline,pop,console"
).split(",");
/** For axe: `#sizes,motion` looks at those pages and no others. */
const only = args
  .find((a) => a.startsWith("#"))
  ?.slice(1)
  .split(",");
const want = (a) =>
  args.includes(a) || !args.some((x) => ["axe", "keys", "shift", "narrow"].includes(x));
const axe = readFileSync(
  resolve(import.meta.dirname, "../node_modules/axe-core/axe.min.js"),
  "utf8",
);
const SCREENS = [
  "dashboard",
  "orders",
  "product",
  "quotation",
  "settings",
  "inbox",
  "library",
  "workspace",
  "sign-in",
].map((s) => `screens/${s}`);
const { go, end } = await site(Number(process.env.PORT ?? 4471));
const bad = [];
const check = (ok, what) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
  if (!ok) bad.push(what);
};
if (want("axe"))
  for (const style of styles)
    for (const mode of ["light", "dark"])
      for (const path of [
        ...SCREENS,
        "board",
        "start",
        "licence",
        "themes",
        "feel",
        "showpieces",
        "products",
        "colours",
        "type",
        "loading",
        "sizes",
        "motion",
        "system",
        "starts/loading-bar-steps/hold",
      ].filter((path) => !only || only.includes(path))) {
        const p = await go(path, { style, mode }, { width: 1440, height: 900 }, { wait: 900 });
        await p.evaluate(axe);
        const r = await p.evaluate(() => axe.run(document, { resultTypes: ["violations"] }));
        const v = r.violations.filter((x) => ["serious", "critical"].includes(x.impact));
        check(!v.length, `axe ${style} ${mode} ${path}`);
        for (const x of v)
          console.log(
            `     ${x.id} (${x.nodes.length}): ${x.nodes
              .slice(0, 3)
              .map(
                (n) =>
                  `${n.target.join(" ").slice(0, 110)} ${(n.any[0]?.message ?? n.all[0]?.message ?? "").slice(0, 160)}`,
              )
              .join("\n       ")}`,
          );
        await p.context().close();
      }
if (want("narrow"))
  for (const style of styles)
    for (const path of [
      ...SCREENS,
      "board",
      "home",
      "start",
      "licence",
      "themes",
      "colours",
      "type",
      "loading",
      "sizes",
      "motion",
      "system",
      "feel",
      "showpieces",
      "view/phones",
      "components/data-table",
    ]) {
      const wait = path === "view/phones" ? 3000 : 700;
      const p = await go(path, { style }, { width: 360, height: 740 }, { wait, touch: true });
      const wide = await p.evaluate(() => {
        const w = document.documentElement.scrollWidth;
        return w <= 360
          ? 0
          : [...document.querySelectorAll("body *")]
              .filter((e) => {
                const r = e.getBoundingClientRect();
                let up = e.parentElement;
                while (up && !/auto|scroll|hidden|clip/.test(getComputedStyle(up).overflowX))
                  up = up.parentElement;
                return r.right > 360.5 && (!up || up === document.body);
              })
              .slice(0, 4)
              .map((e) => `${e.tagName}.${String(e.className).slice(0, 60)}`)
              .concat(String(w));
      });
      check(!wide, `360 pixels ${style} ${path}${wide ? ` ${wide.join(" | ")}` : ""}`);
      const small = await p.evaluate(() =>
        [
          ...document.querySelectorAll(
            "button,a[href],[role=checkbox],[role=radio],[role=switch],[role=tab]",
          ),
        ]
          .filter(
            (e) =>
              e.offsetParent &&
              !e.closest("p,td,li,nav,th,[data-slot=calendar],[role=radiogroup],pre") &&
              !e.classList.contains("sr-only"),
          )
          .filter((e) => {
            const r = e.getBoundingClientRect();
            const a = getComputedStyle(e, "::after");
            return r.width > 1 && Math.max(r.height, Number.parseFloat(a.height) || 0) < 31.5;
          })
          .map(
            (e) =>
              `${e.tagName} ${e.getAttribute("aria-label") ?? e.textContent?.slice(0, 20)} ${Math.round(e.getBoundingClientRect().height)}`,
          ),
      );
      if (small.length) console.log("     small to touch:", small.slice(0, 6).join("; "));
      await p.context().close();
    }
if (want("shift")) {
  /** Where things on the page are before and while something is open. */
  const mark = (p) =>
    p.evaluate(() => {
      const box = (e) =>
        ((r) => [r.x, r.y, r.width].map(Math.round).join())(e.getBoundingClientRect());
      const all = [...document.querySelectorAll("#root [data-slot], #root main *")].map((e) => [
        e,
        box(e),
      ]);
      window.moved = () =>
        all
          .filter(([e, was]) => e.isConnected && box(e) !== was)
          .map(([e]) => `${e.tagName} ${e.dataset.slot ?? ""} now ${box(e)}`);
    });
  for (const [path, name, role] of [
    ["screens/dashboard", /^Search/, "button"],
    ["screens/dashboard", "News, 3 unread", "button"],
    ["screens/dashboard", /your account/, "button"],
    ["screens/quotation", "Preview", "button"],
    ["screens/product", "Size", "combobox"],
    ["components/dialog", "Ask for a price", "button"],
    ["components/alert-dialog", "Delete order", "button"],
    ["components/drawer", "From the right", "button"],
    ["components/date-picker", /Deliver on/, "button"],
    ["components/combobox", "One", "combobox"],
  ]) {
    const p = await go(path, {}, { width: 1280, height: 800 }, { motion: true, wait: 1100 });
    const button = p.getByRole(role, { name, exact: typeof name === "string" }).first();
    await button.scrollIntoViewIfNeeded();
    await mark(p);
    await button.click();
    await p.waitForTimeout(450);
    const moved = await p.evaluate(() => window.moved());
    const open = await p.evaluate(() => !!document.querySelector("[data-open]"));
    check(
      open && !moved.length,
      `nothing moves when ${name} opens on ${path}${open ? "" : " (it did not open)"} ${moved.slice(0, 3).join(" | ")}`,
    );
    await p.context().close();
  }
}
if (want("keys")) {
  const p = await go("components/dialog", {}, { width: 1280, height: 800 });
  const at = () =>
    p.evaluate(
      () =>
        document.activeElement?.getAttribute("aria-label") ||
        document.activeElement?.textContent?.slice(0, 40) ||
        document.activeElement?.tagName,
    );
  const keys = async (...k) => {
    for (const x of k) await p.keyboard.press(x);
    await p.waitForTimeout(260);
  };
  await p.getByRole("button", { name: "Ask for a price" }).focus();
  await keys("Enter");
  check(await p.getByRole("dialog").isVisible(), "dialog: Enter opens it");
  check(
    await p.evaluate(() => !!document.activeElement?.closest("[role=dialog]")),
    "dialog: the focus goes into it",
  );
  for (let i = 0; i < 9; i++) await p.keyboard.press("Tab");
  check(
    await p.evaluate(() => !!document.activeElement?.closest("[role=dialog]")),
    "dialog: Tab stays in it",
  );
  await keys("Escape");
  check(
    (await p.getByRole("dialog").count()) === 0 && (await at()) === "Ask for a price",
    "dialog: Esc closes it and the focus goes back",
  );
  const open = async (path) => {
    await p.goto(`${p.url().split("#")[0]}#/${path}`);
    await p.waitForTimeout(500);
  };
  await open("components/menu");
  await p.getByRole("button", { name: "Actions" }).focus();
  await keys("Enter");
  check((await at())?.startsWith("Change"), "menu: opens on the first line");
  await keys("ArrowDown", "ArrowDown", "ArrowRight");
  check((await at()) === "Warehouse 1", "menu: right goes into the menu in it");
  await keys("ArrowLeft");
  await keys("d");
  check((await at())?.startsWith("Delete"), "menu: a letter jumps to its line");
  await keys("Escape");
  check((await at()) === "Actions", "menu: Esc goes back to the button");
  await open("components/combobox");
  await p.getByRole("combobox", { name: "One" }).focus();
  await p.keyboard.press("ControlOrMeta+a");
  await p.keyboard.type("place");
  await p.waitForTimeout(200);
  check((await p.getByRole("option").count()) === 1, "combobox: typing leaves the one that fits");
  await keys("ArrowDown", "Enter");
  check(
    (await p.getByRole("combobox", { name: "One" }).inputValue()) === "Port Placeholder",
    "combobox: Enter takes it",
  );
  await p.getByRole("combobox", { name: "Several" }).focus();
  await keys("Backspace");
  check(
    (await p.getByRole("button", { name: "Remove Packing list" }).count()) === 0,
    "combobox: Backspace takes the last chip away",
  );
  await open("components/data-table");
  await p.getByRole("button", { name: "Tons", exact: true }).focus();
  await keys("Enter");
  check(
    (await p.getByRole("columnheader", { name: "Tons" }).getAttribute("aria-sort")) === "ascending",
    "table: Enter sorts",
  );
  await p.getByRole("checkbox").nth(1).focus();
  await keys("Space");
  check(
    (await p.getByRole("checkbox").nth(1).getAttribute("aria-checked")) === "true",
    "table: Space chooses a row",
  );
  await p.getByRole("button", { name: "Page 2" }).focus();
  await keys("Enter");
  check((await at()) === "Page 2", "table: the focus stays on the page that was pressed");
  await keys("Control+k");
  check(
    (await p.getByRole("dialog", { name: "Commands" }).count()) === 1,
    "command: Ctrl K opens it",
  );
  await p.keyboard.type("dashb");
  await p.waitForTimeout(200);
  await keys("Enter");
  check(p.url().includes("view/dashboard"), "command: Enter goes there");
}
await end();
console.log(bad.length ? `\n${bad.length} of the checks failed` : "\nall good");
process.exit(bad.length ? 1 : 0);
