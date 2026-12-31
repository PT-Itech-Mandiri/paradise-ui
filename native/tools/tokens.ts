// tokens.ts [check]: writes registry/paradise/lib/themes.ts from ../themes, so a phone and a web page read the same values.
// CSS has var(), calc() and color-mix(); React Native has not. They are worked out here, once. `check` only compares.
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { hexOf, parse } from "../../cli/colour.ts";
import {
  ACCENT_IDS,
  accentColours,
  type Colours,
  type Mode,
  STYLE_IDS,
  type StyleId,
  styleColours,
} from "../../themes/colours.ts";
import { CORE, DENSITY, DENSITY_IDS, DROP, SHAPE, STYLE_DENSITY, STYLES } from "../../themes/shape.ts";

const camel = (s: string) => s.replaceAll(/-(\w)/g, (_, c: string) => c.toUpperCase());
type Vars = Record<string, string>;
const shapeOf = (id: StyleId): Vars => ({ ...CORE, ...SHAPE[id] });

/** `calc(var(--radius) * 0.8)` as a number. */
function px(value: string, vars: Vars): number {
  let v = value;
  for (let i = 0; i < 8 && v.includes("var("); i++)
    v = v.replaceAll(/var\(--([\w-]+)\)/g, (_, k: string) => {
      const found = vars[k];
      if (found === undefined) throw new Error(`${value}: no --${k}`);
      return `(${found})`;
    });
  const sum = v.replaceAll("calc", "").replaceAll("px", "");
  if (!/^[\d\s.+*/()-]+$/.test(sum)) throw new Error(`${value} is not a length`);
  return Math.round(Number(new Function(`return (${sum})`)()) * 100) / 100;
}
/** One to four lengths, as CSS counts them: top, right, bottom, left. */
function four(value: string, vars: Vars): [number, number, number, number] {
  const n = (value.includes("(") ? [value] : value.split(" ")).map((x) => px(x, vars));
  const [a = 0, b = a, c = a, d = b] = n;
  return [a, b, c, d];
}
/** As a style that can be spread. Left and right are start and end, so they change places from right to left. */
function edges(value: string, vars: Vars, names: readonly string[], whole: string) {
  const v = four(value, vars);
  if (v.every((n) => n === v[0])) return { [whole]: v[0] };
  return Object.fromEntries(names.map((k, i) => [k, v[i] ?? 0]));
}
const lines = (value: string, vars: Vars) =>
  edges(value, vars, ["borderTopWidth", "borderEndWidth", "borderBottomWidth", "borderStartWidth"], "borderWidth");
const corners = (value: string, vars: Vars) =>
  edges(
    value,
    vars,
    ["borderTopStartRadius", "borderTopEndRadius", "borderBottomEndRadius", "borderBottomStartRadius"],
    "borderRadius",
  );

const hex = (c: string) => {
  const got = parse(c);
  if (!got) throw new Error(`${c} is not a colour`);
  return hexOf(got);
};
function toOklab(c: string): [number, number, number] {
  const p = parse(c);
  if (!p) throw new Error(`${c} is not a colour`);
  const [r, g, b] = p.slice(0, 3).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)) as [
    number,
    number,
    number,
  ];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
  ];
}
/** `color-mix(in oklab, a share%, b)` for two solid colours. */
export function mix(a: string, share: number, b: string) {
  const [x, y] = [toOklab(a), toOklab(b)];
  const at = (i: 0 | 1 | 2) => x[i] * share + y[i] * (1 - share);
  return hex(`oklab(${at(0).toFixed(6)} ${at(1).toFixed(6)} ${at(2).toFixed(6)})`);
}
/**
 * A colour in the shape of a style: the name of a token, `transparent`, or a token seen through (`muted/45`). The theme looks it
 * up while the app runs, because the accent may change under it.
 */
function ref(value: string, vars: Vars): string {
  const v = value.trim();
  if (v === "transparent" || /^#0{4}(0{4})?$/.test(v)) return "transparent";
  const through = /^color-mix\(in oklab, var\(--([\w-]+)\) (\d+)%, transparent\)$/.exec(v);
  if (through) return `${camel(through[1] ?? "")}/${through[2]}`;
  const name = /^var\(--([\w-]+)\)$/.exec(v)?.[1];
  // `--edge: var(--border)` in the core is only for projects without a style; every style names its own edge.
  if (name) return name in vars && name !== "edge" ? ref(vars[name] ?? "", vars) : camel(name);
  return hex(v);
}
/** Each shadow as `[where, colour]`. One that cannot be seen is left out. */
function shadow(value: string, vars: Vars): [string, string][] {
  return value
    .split(/,(?![^(]*\))/)
    .map((one): [string, string] => {
      const m = /^(inset )?((?:-?[\d.]+(?:px)? ){2,4})(.+)$/.exec(one.trim());
      if (!m) throw new Error(`${one} is not a shadow`);
      const at = (m[2] ?? "").trim().split(" ").map((n) => `${Number.parseFloat(n)}px`);
      while (at.length < 4) at.push("0px");
      return [`${m[1] ?? ""}${at.join(" ")}`, ref(m[3] ?? "", vars)];
    })
    .filter(([, c]) => c !== "transparent");
}
const ms = (v: string) => Number.parseInt(v, 10);
const bezier = (v: string) => (/\(([^)]*)\)/.exec(v)?.[1] ?? "").split(",").map(Number);
const em = (v: string) => Number.parseFloat(v);

function shape(id: StyleId) {
  const v = shapeOf(id);
  const n = (k: string) => px(v[k] ?? "", v);
  return {
    radius: {
      control: n("r-control"),
      field: n("r-field"),
      item: n("r-item"),
      box: n("r-box"),
      pop: n("r-pop"),
      tag: n("r-tag"),
      check: n("r-check"),
      bar: n("r-bar"),
    },
    line: {
      control: n("bw-control"),
      field: lines(v["bw-field"] ?? "", v),
      box: lines(v["bw-box"] ?? "", v),
      pop: n("bw-pop"),
      row: n("row-line"),
      side: n("side-mark"),
      boxHead: n("box-head-line"),
    },
    shadow: {
      control: shadow(v["sh-control"] ?? "", v),
      field: shadow(v["sh-field"] ?? "", v),
      box: shadow(v["sh-box"] ?? "", v),
      pop: shadow(v["sh-pop"] ?? "", v),
      tabMark: shadow(v["tab-mark-sh"] ?? "", v),
    },
    ink: {
      fillLine: ref(v["fill-line"] ?? "", v),
      boxHead: ref(v["box-head"] ?? "", v),
      tabList: ref(v["tab-list"] ?? "", v),
      tabMark: ref(v["tab-mark"] ?? "", v),
      tabOn: ref(v["tab-on"] ?? "", v),
    },
    letters: { label: v["w-label"] ?? "", title: v["w-title"] ?? "", track: em(v["track-title"] ?? "") },
    press: { scale: Number(v["press-scale"]), shift: n("press-shift") },
    pop: { scale: Number(v["pop-scale"]), shift: n("pop-shift") },
    time: { fast: ms(v["t-fast"] ?? ""), pop: ms(v["t-pop"] ?? "") },
    ease: bezier(v.ease ?? ""),
    tab: {
      pad: n("tab-pad"),
      gap: n("tab-gap"),
      line: lines(v["tab-line"] ?? "", v),
      round: n("tab-list-r"),
      mark: corners(v["tab-mark-r"] ?? "", v),
      markLine: n("tab-mark-line"),
      markHeight: v["tab-mark-h"] === "100%" ? null : n("tab-mark-h"),
    },
    boxPad: v["box-x"] === "var(--pad-box)" ? null : n("box-x"),
    density: STYLE_DENSITY[id],
  };
}
/** On the web these come from the sidebar and the charts, which have no part here. */
const LEFT_OUT = /^(sidebar|chart)/;
function colours(id: StyleId, mode: Mode): Colours {
  const c = styleColours(id, mode);
  const get = (k: string) => c[k] ?? "";
  const all: Colours = {
    ...c,
    drop: DROP[mode],
    // What a component of the web mixes in its class names, under a finger instead of a mouse.
    "secondary-press": mix(get("secondary"), 0.9, get("foreground")),
    "destructive-press": mix(get("destructive-soft"), 0.88, get("destructive")),
    "switch-off": mix(get("input"), 0.82, get("card")),
  };
  return Object.fromEntries(
    Object.entries(all).flatMap(([k, v]) => (LEFT_OUT.test(k) ? [] : [[camel(k), hex(v)]])),
  );
}
const accent = (id: (typeof ACCENT_IDS)[number], mode: Mode) =>
  Object.fromEntries(Object.entries(accentColours(id, mode)).map(([k, v]) => [camel(k), hex(v)]));
const density = (id: (typeof DENSITY_IDS)[number]) =>
  Object.fromEntries(Object.entries(DENSITY[id]).map(([k, v]) => [camel(k), Number.parseFloat(v)]));

const put = (name: string, type: string, value: unknown) =>
  `export const ${name}: ${type} = ${JSON.stringify(value, null, 2).replaceAll(/^(\s*)"([A-Za-z]\w*)":/gm, "$1$2:")};\n`;
const union = (names: readonly string[]) => names.map((n) => `"${n}"`).join(" | ");
const sample = colours("lobby", "light");

export function themes(): string {
  return `/**
 * The styles, accents and densities of Paradise UI as numbers and hex colours. Written by a tool from the same values the web
 * version reads: change them there, or keep this copy and change it here.
 */
import type { TextStyle, ViewStyle } from "react-native";

export type StyleId = ${union(STYLE_IDS)};
export type AccentId = ${union(ACCENT_IDS)};
export type DensityId = ${union(DENSITY_IDS)};
export type AccentColour = ${union(Object.keys(accent("red", "light")))};
export type Colour =
  | AccentColour
${Object.keys(sample)
  .map((k) => `  | "${k}"`)
  .join("\n")};
/** The name of a colour, \`transparent\`, a colour seen through (\`muted/45\`), or a colour itself (\`#1e143c1a\`). */
export type Ink = string;
/** Where a shadow lies, and its colour. */
export type Shadow = readonly (readonly [at: string, ink: Ink])[];
type Lines = Pick<
  ViewStyle,
  "borderWidth" | "borderTopWidth" | "borderEndWidth" | "borderBottomWidth" | "borderStartWidth"
>;
type Corners = Pick<
  ViewStyle,
  | "borderRadius"
  | "borderTopStartRadius"
  | "borderTopEndRadius"
  | "borderBottomEndRadius"
  | "borderBottomStartRadius"
>;
type Weight = NonNullable<TextStyle["fontWeight"]>;
export type Shape = {
  radius: Record<"control" | "field" | "item" | "box" | "pop" | "tag" | "check" | "bar", number>;
  line: { control: number; field: Lines; box: Lines; pop: number; row: number; side: number; boxHead: number };
  shadow: Record<"control" | "field" | "box" | "pop" | "tabMark", Shadow>;
  ink: Record<"fillLine" | "boxHead" | "tabList" | "tabMark" | "tabOn", Ink>;
  /** Weight of a label and a title, and the room between the letters of a title in parts of their size. */
  letters: { label: Weight; title: Weight; track: number };
  /** What a button does under a finger: how small it gets, how far it moves. */
  press: { scale: number; shift: number };
  /** Where something that opens comes from. */
  pop: { scale: number; shift: number };
  /** Milliseconds. */
  time: { fast: number; pop: number };
  ease: readonly number[];
  tab: {
    pad: number;
    gap: number;
    line: Lines;
    round: number;
    mark: Corners;
    markLine: number;
    /** null is as high as the tab. */
    markHeight: number | null;
  };
  /** Room at the sides of a card. null takes that of the density. */
  boxPad: number | null;
  density: DensityId;
};
export type Size = Record<${union(Object.keys(density("regular")))}, number>;

${put("STYLE_NAMES", "Record<StyleId, { name: string; about: string }>", STYLES)}
${put("SHAPES", "Record<StyleId, Shape>", Object.fromEntries(STYLE_IDS.map((id) => [id, shape(id)])))}
${put(
  "COLOURS",
  "Record<StyleId, Record<\"light\" | \"dark\", Record<Exclude<Colour, AccentColour>, string>>>",
  Object.fromEntries(STYLE_IDS.map((id) => [id, { light: colours(id, "light"), dark: colours(id, "dark") }])),
)}
${put(
  "ACCENTS",
  "Record<AccentId, Record<\"light\" | \"dark\", Record<AccentColour, string>>>",
  Object.fromEntries(ACCENT_IDS.map((id) => [id, { light: accent(id, "light"), dark: accent(id, "dark") }])),
)}
${put("SIZES", "Record<DensityId, Size>", Object.fromEntries(DENSITY_IDS.map((id) => [id, density(id)])))}`;
}
if (process.argv[1] === import.meta.filename) {
  const file = join(resolve(import.meta.dirname, ".."), "registry/paradise/lib/themes.ts");
  if (process.argv[2] === "check") {
    if (readFileSync(file, "utf8") !== themes()) {
      console.log("lib/themes.ts is older than ui/themes. Run node tools/tokens.ts");
      process.exit(1);
    }
    console.log("lib/themes.ts holds the values of ui/themes");
  } else writeFileSync(file, themes());
}
