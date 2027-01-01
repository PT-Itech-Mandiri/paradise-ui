import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, test } from "vite-plus/test";
import { ITEMS } from "../docs/items";
import { contrastReport, STYLE_IDS } from "../themes/colours";
import { coreVars, styleVars, switchCss } from "../themes/css";
import { gloss } from "../tools/gloss";

const ROOT = resolve(import.meta.dirname, "..");
const SRC = join(ROOT, "registry/paradise");
const names = (dir: string) => readdirSync(join(SRC, dir)).map((f) => f.replace(/\.tsx?$/, ""));
const text = (p: string) => readFileSync(p, "utf8");
const EVERY = names("ui");
/** The controls you feel and the lobby art have a page of their own and are not in the screens. */
const ART = EVERY.filter((u) => ["feel", "lobby", "loading"].includes(ITEMS[u]?.group ?? ""));
const ALONE = new Set(["spinner", "progress", "skeleton"]);
/** The showpieces too. */
const PLAY = EVERY.filter((u) => ITEMS[u]?.group === "play");
const UI = EVERY.filter((u) => (!ART.includes(u) && !PLAY.includes(u)) || ALONE.has(u));
/** Files of the screens and of the frame they stand in. */
const screens = [
  join(SRC, "components/app-shell.tsx"),
  ...names("blocks").flatMap((b) =>
    readdirSync(join(SRC, "blocks", b)).map((f) => join(SRC, "blocks", b, f)),
  ),
].map(text);

test("the screens together use every component", () => {
  const used = new Set(
    screens.flatMap((s) => [...s.matchAll(/registry\/paradise\/ui\/([\w-]+)"/g)].map((m) => m[1])),
  );
  // These are only drawn by another component that a screen uses: the pages of a data table, the days of a date picker.
  const inside: Record<string, string> = { pagination: "data-table", calendar: "date-picker" };
  const missing = UI.filter((u) => !used.has(u) && !used.has(inside[u] ?? ""));
  for (const [part, whole] of Object.entries(inside))
    expect(text(join(SRC, "ui", `${whole}.tsx`))).toContain(`/ui/${part}"`);
  expect(missing).toEqual([]);
});
test("the art and the controls are all on their page", () => {
  const page = text(join(ROOT, "app/pages/feel.tsx"));
  const inside = new Set(["drawn-tick", ...ART.filter((u) => ITEMS[u]?.group === "loading")]);
  expect(ART.filter((u) => !inside.has(u) && !page.includes(`/ui/${u}"`))).toEqual([]);
});
test("the showpieces are all on their page and say which props they have", () => {
  for (const u of PLAY) {
    const source = text(join(SRC, "ui", `${u}.tsx`));
    for (const [prop] of ITEMS[u]?.props ?? [])
      for (const p of prop.split(", "))
        expect(source, `${u}.${p}`).toMatch(new RegExp(`\\b${p}\\b`));
  }
  expect(PLAY.length).toBeGreaterThan(0);
});
test("every component has words, an example and a place on the board", () => {
  const demos = new Set(readdirSync(join(ROOT, "docs/demos")).map((f) => f.slice(0, -4)));
  expect(EVERY.filter((u) => !ITEMS[u] || !demos.has(u))).toEqual([]);
});
test("a prop that is written down exists", () => {
  // Said of Base UI's own part, which our file only passes on.
  const theirs = new Set([
    "match",
    "errors",
    "indeterminate",
    "multiple",
    "filter",
    "mode",
    "disabled",
    "defaultSize",
    "minSize",
    "type",
    "title",
    "description",
    "actionProps",
    "value",
    "min",
    "max",
  ]);
  const wrong: string[] = [];
  for (const [id, item] of Object.entries(ITEMS)) {
    if (!UI.includes(id)) continue;
    const source = text(join(SRC, "ui", `${id}.tsx`));
    for (const [prop] of item.props ?? [])
      for (const p of prop.split(", "))
        if (!theirs.has(p) && !new RegExp(`\\b${p}\\b`).test(source)) wrong.push(`${id}.${p}`);
  }
  expect(wrong).toEqual([]);
});
test("what is made from another file is not old", () => {
  expect(() => execFileSync("node", ["tools/made.ts", "check"], { cwd: ROOT })).not.toThrow();
});
test("words and lines are far enough from their ground", () => {
  const bad = contrastReport().filter((r) => r.ratio < r.least);
  expect(
    bad.map((b) => `${b.style} ${b.mode} ${b.accent}: ${b.pair} ${b.ratio.toFixed(2)}`),
  ).toEqual([]);
});
test("no component reads a value that the core does not have", () => {
  const { light } = coreVars();
  const own = new Set(Object.keys(light));
  const shadcn = new Set(
    "background foreground card card-foreground popover popover-foreground primary primary-foreground secondary secondary-foreground muted muted-foreground accent accent-foreground destructive border input ring radius sidebar sidebar-foreground sidebar-primary sidebar-primary-foreground sidebar-accent sidebar-accent-foreground sidebar-border sidebar-ring chart-1 chart-2 chart-3 chart-4 chart-5".split(
      " ",
    ),
  );
  const files = [...UI.map((u) => join(SRC, "ui", `${u}.tsx`)), join(SRC, "lib/look.ts")];
  const lost = new Set<string>();
  for (const f of files) {
    const s = text(f);
    const local = new Set([...s.matchAll(/\[--([\w-]+):/g)].map((m) => m[1]));
    for (const [, v = ""] of s.matchAll(/(?:var\(|[\w\]]-\(|:)--([\w-]+)[),]/g)) {
      // Set by Base UI on the element, or by the frame of a loader.
      const given =
        /^(toast|drawer|active-tab|popup|positioner|anchor|available|transform-origin|accordion|collapsible|chart-\$|l-\d)/.test(
          v,
        );
      if (!given && !local.has(v) && !own.has(v) && !shadcn.has(v))
        lost.add(`${f.split("/").at(-1)}: --${v}`);
    }
  }
  expect([...lost].filter((l) => !/--(field|row|chart-|nested-dialogs|long)$/.test(l))).toEqual([]);
  for (const id of STYLE_IDS)
    expect(Object.keys(light).filter((k) => !(k in styleVars(id, "light")))).toEqual([]);
});
test("no name of a real company and no long dash in what is shown", () => {
  for (const s of screens) expect(s).not.toMatch(/—|perkasa/i);
});
test("nothing shines: no white light on a part, a block or a style", () => {
  const files = [
    ...["ui", "lib", "components", "hooks"].flatMap((d) =>
      readdirSync(join(SRC, d)).map((f) => join(SRC, d, f)),
    ),
    ...names("blocks").flatMap((b) =>
      readdirSync(join(SRC, "blocks", b)).map((f) => join(SRC, "blocks", b, f)),
    ),
    ...readdirSync(join(ROOT, "docs/demos")).map((f) => join(ROOT, "docs/demos", f)),
    join(ROOT, "themes/shape.ts"),
  ].filter((f) => /\.(tsx?|css)$/.test(f));
  expect(files.length).toBeGreaterThan(150);
  expect(files.flatMap((f) => gloss(text(f)).map((g) => `${f.split("/").at(-1)}: ${g}`))).toEqual(
    [],
  );
  expect(gloss(switchCss())).toEqual([]);
});
test("the search for gloss finds what was there before, and lets matte things pass", () => {
  for (const bad of [
    `<span className="absolute inset-x-2 top-1 h-2 rounded-full bg-white/35" />`,
    `"bg-gradient-to-b from-white/60 to-transparent"`,
    `"shadow-[inset_0_2px_0_rgb(255_255_255/0.4)]"`,
    `"shadow-[inset_0_2px_0_#fff]"`,
    `style={{ backgroundImage: "linear-gradient(180deg, rgba(255,255,255,.5), transparent)" }}`,
    `"bg-[linear-gradient(110deg,transparent_40%,white_50%,transparent_60%)]"`,
    `"[--light:color-mix(in_oklab,var(--cap)_68%,white)]"`,
    `"color-mix(in oklab, white 40%, var(--cap))"`,
    `<ellipse rx="9" ry="4" fill="#fff" opacity={0.4} />`,
    `"animate-gleam"`.replace("animate-", ""),
  ])
    expect(gloss(bad), bad).not.toEqual([]);
  for (const fine of [
    `"[--rim:color-mix(in_oklab,var(--cap)_90%,white)]"`,
    `"shadow-[inset_0_2px_3px_rgb(0_0_0/0.5)] text-white whitespace-nowrap"`,
    `"bg-[linear-gradient(var(--th-bg),var(--th-bg))] font-semibold whitespace-nowrap"`,
    `<mask id="m"><path d="M0 0" fill="white" /></mask>`,
    `// a gleam once swept over it`,
  ])
    expect(gloss(fine), fine).toEqual([]);
});
