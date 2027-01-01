// tokens.mts [check]: writes registry/paradise/lib/themes.ts from ../tokens/paradise.tokens.json, the one file all versions of
// Paradise UI read. Nothing is typed a second time here. `check` only compares.
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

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
function ink(p: Paint, from: unknown, known: ReadonlySet<string>): string {
  const [name = "", more] = Array.isArray(from) ? (from as string[]) : [];
  // Made of something that is no colour of its own, such as the side of a cap: then the colour that came out.
  if (p.alpha === 0 || more || !known.has(name)) return see(p);
  return p.alpha === undefined || p.alpha === 1
    ? camel(name)
    : `${camel(name)}/${Math.round(p.alpha * 100)}`;
}
/** Colours that change with the accent. Lost in a mix, they would stay red under every accent. */
const accented = (from: unknown, came: string, path: string) => {
  if ([from].flat().some((n) => ACCENTED.has(n as string)) && !/^[a-z]/i.test(came))
    throw new Error(`${path} is mixed with a colour of the accent. Write it another way`);
  return came;
};
const paint = (path: string, known: ReadonlySet<string>) => {
  const { from } = ours(at(path));
  return accented(from, ink(token(path).$value as Paint, from, known), path);
};
/** Each shadow as `[where, colour]`. One that cannot be seen is left out. */
function shadow(path: string, known: ReadonlySet<string>): [string, string][] {
  const t = token(path);
  const { from } = ours(t);
  const casts = ([t.$value].flat() as Cast[]).filter((s) => s.color.alpha !== 0);
  return casts.map((s) => [
    `${s.inset ? "inset " : ""}${[s.offsetX, s.offsetY, s.blur, s.spread].map((n) => `${n.value}px`).join(" ")}`,
    // With several casts nothing says which of them the name belongs to.
    accented(from, ink(s.color, casts.length === 1 ? from : undefined, known), path),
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

function shape(id: string) {
  const s = `style.${id}.shape`;
  const n = (k: string) => num(`${s}.${k}`);
  const own = (k: string) => ours(at(`${s}.${k}`));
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
    /** How high a control stands on its own side, its edge, and how far a press pushes it in. */
    depth: { wall: n("wall"), rim: n("rim"), drop: n("press-drop") },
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
/** What a style draws with, by the name it has here. */
const SHADOWS = {
  control: "sh-control",
  press: "sh-press",
  field: "sh-field",
  pick: "sh-pick",
  well: "sh-well",
  knob: "sh-knob",
  key: "sh-key",
  box: "sh-box",
  pop: "sh-pop",
  tabMark: "tab-mark-sh",
};
const PAINTS = {
  fillLine: "fill-line",
  raise: "raise",
  pick: "pick",
  knob: "knob",
  knobOn: "knob-on",
  boxHead: "box-head",
  tabList: "tab-list",
  tabMark: "tab-mark",
  tabOn: "tab-on",
};
const ACCENTED = new Set(names("accent.red.light"));
/** On the web these belong to the sidebar and the charts, which have no part here. */
const LEFT_OUT = /^(sidebar|chart)/;
const colourNames = (id: string, mode: string) =>
  names(`style.${id}.${mode}.color`).filter((k) => !LEFT_OUT.test(k));
const colours = (id: string, mode: string) =>
  Object.fromEntries(
    colourNames(id, mode).map((k) => [camel(k), colour(`style.${id}.${mode}.color.${k}`)]),
  );
const known = (id: string, mode: string) => new Set([...ACCENTED, ...colourNames(id, mode)]);
const drawn = <T,>(
  all: Record<string, string>,
  group: string,
  read: (path: string, known: ReadonlySet<string>) => T,
  id: string,
  mode: string,
) =>
  Object.fromEntries(
    Object.entries(all).map(([name, k]) => [
      name,
      read(`style.${id}.${mode}.${group}.${k}`, known(id, mode)),
    ]),
  );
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
export type ShadowId = ${union(Object.keys(SHADOWS))};
export type PaintId = ${union(Object.keys(PAINTS))};
type Mode = "light" | "dark";
export type Shape = {
  radius: Record<"control" | "field" | "item" | "box" | "pop" | "tag" | "check" | "bar", number>;
  line: { control: number; field: Lines; box: Lines; pop: number; row: number; side: number; boxHead: number };
  /** How high a control stands on its own darker side, the width of its edge, and how far a press pushes it in. */
  depth: { wall: number; rim: number; drop: number };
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
  "SHADOWS",
  "Record<StyleId, Record<Mode, Record<ShadowId, Shadow>>>",
  each(STYLE_IDS, (id) => both((mode) => drawn(SHADOWS, "shadow", shadow, id, mode))),
)}
/** What a raised cap, a knob, the ground of the tabs and the head of a card are made of. */
${put(
  "PAINTS",
  "Record<StyleId, Record<Mode, Record<PaintId, Ink>>>",
  each(STYLE_IDS, (id) => both((mode) => drawn(PAINTS, "paint", paint, id, mode))),
)}
${put(
  "COLOURS",
  "Record<StyleId, Record<Mode, Record<Exclude<Colour, AccentColour>, string>>>",
  each(STYLE_IDS, (id) => both((mode) => colours(id, mode))),
)}
${put(
  "ACCENTS",
  "Record<AccentId, Record<Mode, Record<AccentColour, string>>>",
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
