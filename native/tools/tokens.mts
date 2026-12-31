// tokens.mts [check]: writes registry/paradise/lib/themes.ts from ../tokens/paradise.tokens.json, the one file all versions of
// Paradise UI read. Nothing is typed a second time here. `check` only compares.
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { hexOf, parse } from "../../cli/colour.ts";

const ROOT = resolve(import.meta.dirname, "..");
const OURS = "com.paradiseperkasa.ui";
type Token = {
  $type: string;
  $value: unknown;
  $extensions?: Record<string, { from?: unknown; [more: string]: unknown }>;
};
type Group = { [name: string]: Token | Group };
type Px = { value: number };
type Paint = { hex: string; alpha?: number };
type Cast = { color: Paint; offsetX: Px; offsetY: Px; blur: Px; spread: Px; inset?: boolean };

const all = JSON.parse(readFileSync(join(ROOT, "../tokens/paradise.tokens.json"), "utf8")) as Group;
const isToken = (x: Token | Group | undefined): x is Token => x !== undefined && "$value" in x;
function at(path: string): Token | Group {
  let x: Token | Group | undefined = all;
  for (const k of path.split(".")) x = x && !isToken(x) ? x[k] : undefined;
  if (!x) throw new Error(`paradise.tokens.json has no ${path}`);
  return x;
}
function token(path: string): Token {
  const x = at(path);
  if (!isToken(x)) throw new Error(`${path} is a group`);
  const to = typeof x.$value === "string" && /^\{(.+)\}$/.exec(x.$value)?.[1];
  return to ? { ...token(to), $extensions: x.$extensions } : x;
}
const ours = (x: Token | Group) => (x.$extensions as Token["$extensions"])?.[OURS] ?? {};
const names = (path: string) => Object.keys(at(path)).filter((k) => !k.startsWith("$"));
/** A length, a time or a plain number. */
const num = (path: string): number => {
  const v = token(path).$value;
  return typeof v === "number" ? v : (v as Px).value;
};
const camel = (s: string) => s.replaceAll(/-(\w)/g, (_, c: string) => c.toUpperCase());

const see = (p: Paint) =>
  p.alpha === undefined || p.alpha === 1
    ? p.hex
    : p.alpha === 0
      ? "transparent"
      : `${p.hex}${Math.round(p.alpha * 255)
          .toString(16)
          .padStart(2, "0")}`;
const colour = (path: string) => see(token(path).$value as Paint);
/** The name of the colour a value is made of, so that another accent can take its place while the app runs. */
function ink(p: Paint, from: unknown): string {
  const [name, more] = Array.isArray(from) ? (from as string[]) : [];
  if (!name || p.alpha === 0) return see(p);
  if (more) throw new Error(`A colour is made of ${String(from)}, and one name was expected`);
  return p.alpha === undefined || p.alpha === 1
    ? camel(name)
    : `${camel(name)}/${Math.round(p.alpha * 100)}`;
}
const paint = (path: string) => ink(token(path).$value as Paint, ours(at(path)).from);
/** Each shadow as `[where, colour]`. One that cannot be seen is left out. */
function shadow(path: string): [string, string][] {
  const t = token(path);
  return ([t.$value].flat() as Cast[])
    .filter((s) => s.color.alpha !== 0)
    .map((s) => [
      `${s.inset ? "inset " : ""}${[s.offsetX, s.offsetY, s.blur, s.spread].map((n) => `${n.value}px`).join(" ")}`,
      ink(s.color, ours(t).from),
    ]);
}
/** One value, or four that differ, as a style to spread. Left and right are start and end, so they change places from right to left. */
function edges(path: string, whole: string, parts: Record<string, string>) {
  if (isToken(at(path))) return { [whole]: num(path) };
  return Object.fromEntries(
    Object.entries(parts).map(([side, style]) => [style, num(`${path}.${side}`)]),
  );
}
const lines = (path: string) =>
  edges(path, "borderWidth", {
    top: "borderTopWidth",
    right: "borderEndWidth",
    bottom: "borderBottomWidth",
    left: "borderStartWidth",
  });
const corners = (path: string) =>
  edges(path, "borderRadius", {
    "top-left": "borderTopStartRadius",
    "top-right": "borderTopEndRadius",
    "bottom-right": "borderBottomEndRadius",
    "bottom-left": "borderBottomStartRadius",
  });

const rgb = (hex: string) => {
  const p = parse(hex);
  if (!p) throw new Error(`${hex} is not a colour`);
  return p;
};
function toOklab(hex: string): [number, number, number] {
  const line = (x: number) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
  const p = rgb(hex);
  const [r, g, b] = [line(p[0]), line(p[1]), line(p[2])];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
/** `color-mix(in oklab, a share, b)` for two solid colours. */
export function mix(a: string, share: number, b: string) {
  const [x, y] = [toOklab(a), toOklab(b)];
  const to = (i: 0 | 1 | 2) => (x[i] * share + y[i] * (1 - share)).toFixed(6);
  return hexOf(rgb(`oklab(${to(0)} ${to(1)} ${to(2)})`));
}
function shape(id: string) {
  const s = `style.${id}.shape`;
  const n = (k: string) => num(`${s}.${k}`);
  const own = (k: string) => ours(at(`${s}.${k}`));
  const paints = `style.${id}.light.paint`;
  const shadows = `style.${id}.light.shadow`;
  // Lines and shadows are made of the same names in light and dark. A style that changes that has to be written another way.
  for (const [group, read] of [
    [paints, paint],
    [shadows, shadow],
  ] as const)
    for (const k of names(group)) {
      const other = `${group.replace(".light.", ".dark.")}.${k}`;
      if (JSON.stringify(read(`${group}.${k}`)) !== JSON.stringify(read(other)))
        throw new Error(`${group}.${k} is made of something else in the dark`);
    }
  return {
    radius: Object.fromEntries(
      ["control", "field", "item", "box", "pop", "tag", "check", "bar"].map((k) => [
        k,
        n(`r-${k}`),
      ]),
    ),
    line: {
      control: n("bw-control"),
      field: lines(`${s}.bw-field`),
      box: lines(`${s}.bw-box`),
      pop: n("bw-pop"),
      row: n("row-line"),
      side: n("side-mark"),
      boxHead: n("box-head-line"),
    },
    shadow: {
      control: shadow(`${shadows}.sh-control`),
      field: shadow(`${shadows}.sh-field`),
      box: shadow(`${shadows}.sh-box`),
      pop: shadow(`${shadows}.sh-pop`),
      tabMark: shadow(`${shadows}.tab-mark-sh`),
    },
    ink: {
      fillLine: paint(`${paints}.fill-line`),
      boxHead: paint(`${paints}.box-head`),
      tabList: paint(`${paints}.tab-list`),
      tabMark: paint(`${paints}.tab-mark`),
      tabOn: paint(`${paints}.tab-on`),
    },
    letters: { label: String(n("w-label")), title: String(n("w-title")), track: n("track-title") },
    press: { scale: n("press-scale"), shift: n("press-shift") },
    pop: { scale: n("pop-scale"), shift: n("pop-shift") },
    time: { fast: n("t-fast"), pop: n("t-pop") },
    ease: token(`${s}.ease`).$value,
    tab: {
      pad: n("tab-pad"),
      gap: n("tab-gap"),
      line: lines(`${s}.tab-line`),
      round: n("tab-list-r"),
      mark: corners(`${s}.tab-mark-r`),
      markLine: n("tab-mark-line"),
      markHeight: own("tab-mark-h").unit === "%" ? null : n("tab-mark-h"),
    },
    boxPad: own("box-x").from ? null : n("box-x"),
    density: ours(at(`style.${id}`)).density,
  };
}
/** On the web these belong to the sidebar and the charts, which have no part here. */
const LEFT_OUT = /^(sidebar|chart)/;
function colours(id: string, mode: string) {
  const from = `style.${id}.${mode}.color`;
  const get = (k: string) => colour(`${from}.${k}`);
  return {
    ...Object.fromEntries(
      names(from)
        .filter((k) => !LEFT_OUT.test(k))
        .map((k) => [camel(k), get(k)]),
    ),
    // What a component of the web mixes in its class names, under a finger instead of a mouse.
    secondaryPress: mix(get("secondary"), 0.9, get("foreground")),
    destructivePress: mix(get("destructive-soft"), 0.88, get("destructive")),
    switchOff: mix(get("input"), 0.82, get("card")),
  };
}
const accent = (id: string, mode: string) =>
  Object.fromEntries(
    names(`accent.${id}.${mode}`).map((k) => [camel(k), colour(`accent.${id}.${mode}.${k}`)]),
  );
const density = (id: string) =>
  Object.fromEntries(names(`density.${id}`).map((k) => [camel(k), num(`density.${id}.${k}`)]));
/** The name a font is loaded under: the one without "Variable". */
const FONT_IDS = ["heading", "sans", "mono"];
const fonts = Object.fromEntries(
  FONT_IDS.map((k) => {
    const list = token(`font.${k}`).$value as string[];
    return [k, list.find((f) => !f.endsWith("Variable")) ?? ""];
  }),
);
/** What a piece of text is, at the size for a phone. The two for long stories need a fourth font and stay on the web. */
const roles = Object.fromEntries(
  names("type").flatMap((role) => {
    const t = token(`type.${role}.phone`);
    const v = t.$value as {
      fontFamily: string;
      fontSize: string;
      fontWeight: number;
      lineHeight: number;
    };
    const { letterSpacingEm = 0, from } = ours(t) as {
      letterSpacingEm?: number;
      from?: Record<string, string>;
    };
    const font = v.fontFamily.replace(/^\{font\.(.+)\}$/, "$1");
    if (!FONT_IDS.includes(font)) return [];
    const weight = { "w-title": "title", "w-label": "label" }[from?.fontWeight ?? ""];
    return [
      [
        role,
        {
          font,
          size: num(v.fontSize.slice(1, -1)),
          lead: v.lineHeight,
          // Weight and spacing of titles belong to the style.
          weight: weight ?? String(v.fontWeight),
          track: from?.letterSpacing ? "title" : letterSpacingEm,
        },
      ],
    ];
  }),
);

const STYLE_IDS = names("style");
const ACCENT_IDS = names("accent");
const DENSITY_IDS = names("density");
const put = (name: string, type: string, value: unknown) =>
  `export const ${name}: ${type} = ${JSON.stringify(value, null, 2).replaceAll(/^(\s*)"([A-Za-z]\w*)":/gm, "$1$2:")};\n`;
const union = (list: readonly string[]) => list.map((n) => `"${n}"`).join(" | ");
const each = <T,>(list: string[], make: (id: string) => T) =>
  Object.fromEntries(list.map((id) => [id, make(id)]));
const both = <T,>(make: (mode: string) => T) => ({ light: make("light"), dark: make("dark") });

export function themes(): string {
  return `/**
 * The styles, accents, densities and text sizes of Paradise UI, as React Native wants them. Written from the design tokens that
 * every version of Paradise UI shares. In your app this copy is yours to change.
 */
import type { TextStyle, ViewStyle } from "react-native";

export type StyleId = ${union(STYLE_IDS)};
export type AccentId = ${union(ACCENT_IDS)};
export type DensityId = ${union(DENSITY_IDS)};
export type AccentColour = ${union(Object.keys(accent("red", "light")))};
export type Colour =
  | AccentColour
${Object.keys(colours("lobby", "light"))
  .map((k) => `  | "${k}"`)
  .join("\n")};
/** The name of a colour, \`transparent\`, a colour seen through (\`muted/45\`), or a colour itself (\`#1e143c1a\`). */
export type Ink = string;
/** Where a shadow lies, and its colour. */
export type Shadow = readonly (readonly [at: string, ink: Ink])[];
type Lines = Pick<
  ViewStyle,
  "borderWidth" | "borderTopWidth" | "borderEndWidth" | "borderBottomWidth" | "borderStartWidth"
> & { borderWidth?: number; borderStartWidth?: number };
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
export type FontId = ${union(FONT_IDS)};
export type Role = ${union(Object.keys(roles))};
/** \`title\` and \`label\` take the weight of the style, and \`title\` its spacing. */
export type Type = {
  font: FontId;
  size: number;
  lead: number;
  weight: Weight | "title" | "label";
  track: number | "title";
};

/** The names the fonts are loaded under. */
${put("FONTS", "Record<FontId, string>", fonts)}
/** The least a finger needs. What looks smaller is still this large to touch. */
export const TOUCH = ${num("size.touch")};
${put("TYPE", "Record<Role, Type>", roles)}
${put(
  "STYLE_NAMES",
  "Record<StyleId, { name: string; about: string }>",
  each(STYLE_IDS, (id) => ({
    name: ours(at(`style.${id}`)).name,
    about: (at(`style.${id}`) as unknown as { $description: string }).$description,
  })),
)}
${put("SHAPES", "Record<StyleId, Shape>", each(STYLE_IDS, shape))}
${put(
  "COLOURS",
  'Record<StyleId, Record<"light" | "dark", Record<Exclude<Colour, AccentColour>, string>>>',
  each(STYLE_IDS, (id) => both((mode) => colours(id, mode))),
)}
${put(
  "ACCENTS",
  'Record<AccentId, Record<"light" | "dark", Record<AccentColour, string>>>',
  each(ACCENT_IDS, (id) => both((mode) => accent(id, mode))),
)}
${put("SIZES", "Record<DensityId, Size>", each(DENSITY_IDS, density))}`;
}
/** What is said, however the formatter broke the lines. */
const bare = (code: string) =>
  code
    .replaceAll(/\s+/g, "")
    .replaceAll(/[,;](?=[}\])>])/g, "")
    .replaceAll(/([:=<])\|/g, "$1");
if (process.argv[1]?.endsWith("tokens.mts")) {
  const file = join(ROOT, "registry/paradise/lib/themes.ts");
  if (process.argv[2] === "check") {
    if (bare(readFileSync(file, "utf8")) !== bare(themes())) {
      console.log("lib/themes.ts is older than ui/tokens. Run node tools/tokens.mts");
      process.exit(1);
    }
    console.log("lib/themes.ts holds the values of ui/tokens");
  } else writeFileSync(file, themes());
}
