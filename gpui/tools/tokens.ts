// tokens.ts [check]: writes src/tokens.rs from tokens/paradise.tokens.json, so a colour or a corner is never typed a
// second time. `check` only compares, and fails when the file is old. Run it with `node gpui/tools/tokens.ts`.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const OUT = resolve(import.meta.dirname, "../src/tokens.rs");
const EXT = "com.paradiseperkasa.ui";
type Extra = {
  from?: string[];
  unit?: string;
  name?: string;
  density?: string;
  leftOut?: string[];
  css?: { light?: Record<string, string> };
};
type Token = {
  $type: string;
  $value: unknown;
  $description?: string;
  $extensions?: { [EXT]?: Extra };
};
type Group = { [key: string]: Token & Group };
const file = JSON.parse(
  readFileSync(resolve(import.meta.dirname, "../../tokens/paradise.tokens.json"), "utf8"),
) as Group;
const extra = (t: Token): Extra => t.$extensions?.[EXT] ?? {};
const keys = (g: Group) => Object.keys(g).filter((k) => !k.startsWith("$"));
const snake = (s: string) => s.replaceAll("-", "_");
const pascal = (s: string) => s.replace(/(^|-)(\w)/g, (_, _d, c: string) => c.toUpperCase());
const f32 = (n: number) => {
  if (!Number.isFinite(n)) throw new Error("not a number");
  const s = String(Math.round(n * 10000) / 10000);
  return s.includes(".") ? s : `${s}.`;
};
const px = (n: number) => `px(${f32(n)})`;

/** What each value of a style becomes. A name that is not here stops the script. */
type Kind =
  | "px"
  | "edges"
  | "corners"
  | "shadow"
  | "number"
  | "ms"
  | "ease"
  | "paint"
  | "height"
  | "pad";
/** What GPUI has no use for, and why. */
const SKIPPED: Record<string, string> = {
  radius: "the names of Tailwind",
  "knob-edge": "of the slider, which is not here",
  "knob-line": "the same",
  "knob-h": "the same",
  "knob-r": "the same",
  "knob-mark": "the same",
  "box-clip": "GPUI cuts at a rectangle only",
  slide: "a panel of tabs is yours to draw",
  shake: "a wrong field does not shake",
};
const skipped = (k: string) => k in SKIPPED || k.startsWith("m-");
const KINDS: Record<string, Kind> = {
  "r-control": "px",
  "r-field": "px",
  "r-item": "px",
  "r-box": "px",
  "r-pop": "px",
  "r-tag": "px",
  "r-check": "px",
  "r-bar": "px",
  "fill-line": "paint",
  "side-mark": "px",
  "bw-control": "px",
  "bw-field": "edges",
  "bw-box": "edges",
  "bw-pop": "px",
  "sh-control": "shadow",
  "sh-lift": "shadow",
  "sh-field": "shadow",
  "sh-box": "shadow",
  "sh-pop": "shadow",
  "w-label": "number",
  "w-title": "number",
  "track-title": "number",
  wall: "px",
  rim: "px",
  "sh-press": "shadow",
  "sh-well": "shadow",
  "sh-knob": "shadow",
  "sh-key": "shadow",
  "sh-pick": "shadow",
  raise: "paint",
  pick: "paint",
  knob: "paint",
  "knob-on": "paint",
  "press-scale": "number",
  "press-shift": "px",
  "press-drop": "px",
  "press-tone": "number",
  "lift-shift": "px",
  "pop-scale": "number",
  "pop-shift": "px",
  "box-scale": "number",
  "box-shift": "px",
  "t-press": "ms",
  "t-fast": "ms",
  "t-pop": "ms",
  "t-out": "ms",
  "t-box": "ms",
  "t-glide": "ms",
  beat: "ms",
  ease: "ease",
  "ease-glide": "ease",
  "ease-mark": "ease",
  "tab-list": "paint",
  "tab-pad": "px",
  "tab-gap": "px",
  "tab-line": "edges",
  "tab-list-r": "px",
  "tab-mark": "paint",
  "tab-mark-r": "corners",
  "tab-mark-h": "height",
  "tab-mark-line": "px",
  "tab-mark-sh": "shadow",
  "tab-on": "paint",
  "th-bg": "paint",
  "th-ink": "paint",
  "cell-line": "px",
  "row-line": "px",
  "row-alt": "paint",
  "box-x": "pad",
  "box-head": "paint",
  "box-head-line": "px",
};
/** The note beside a field that needs one. */
const NOTES: Record<string, string> = {
  "track-title": "In em. GPUI 0.3 has no letter spacing, so nothing reads it yet.",
  "tab-mark-h": "`None` is as high as the tab.",
  "press-scale": "GPUI does not scale elements. A button draws its ground smaller instead.",
  "pop-scale": "Not used by GPUI: what opens moves by `pop_shift` and fades.",
  "box-scale": "Not used by GPUI: a dialog moves by `box_shift` and fades.",
  wall: "The side of a cap: how far a raised button stands off the page.",
  rim: "The light line along the top of a cap.",
  raise: "The ground of an outline button.",
  pick: "The ground of a select.",
};
const TYPE: Record<Kind, string> = {
  px: "Pixels",
  pad: "Pixels",
  edges: "Edges<Pixels>",
  corners: "Corners<Pixels>",
  shadow: "Vec<BoxShadow>",
  number: "f32",
  ms: "Duration",
  ease: "Curve",
  paint: "Hsla",
  height: "Option<Pixels>",
};
const STYLE_IDS = keys(file.style!),
  ACCENT_IDS = keys(file.accent!),
  DENSITY_IDS = keys(file.density!);
const MODES = ["light", "dark"] as const;
const accent = keys(file.accent!.red!.light!);
const ground = keys(file.style!.lobby!.light!.color!);
const COLOURS = [...ground, ...accent];
const metricKeys = keys(file.density!.regular!);

function fail(t: unknown): never {
  throw new Error(`tokens.ts cannot read ${JSON.stringify(t)}`);
}
type Dimension = { value: number; unit: string };
const length = (v: unknown): number =>
  (v as Dimension)?.unit === "px" ? (v as Dimension).value : fail(v);
/** A token that is made of one other value keeps following it: another accent or density changes it too. */
const source = (t: Token, among: string[]) => extra(t).from?.find((k) => among.includes(k));

type Colour = { hex: string; alpha?: number };
function paint(v: unknown, from?: string): string {
  if (typeof v === "string") {
    const name = /^\{(?:style|accent)\.[\w.-]+\.([\w-]+)\}$/.exec(v)?.[1];
    return name && COLOURS.includes(name) ? `c.${snake(name)}` : fail(v);
  }
  const { hex, alpha = 1 } = v as Colour;
  if (!/^#[0-9a-f]{6}$/i.test(hex)) fail(v);
  if (alpha === 0) return "CLEAR";
  const solid = from ? `c.${snake(from)}` : `hex(0x${hex.slice(1).toUpperCase()})`;
  return alpha === 1 ? solid : `${solid}.opacity(${f32(alpha)})`;
}
type Shadow = {
  color: unknown;
  offsetX: Dimension;
  offsetY: Dimension;
  blur: Dimension;
  spread: Dimension;
  inset?: boolean;
};
function shadows(t: Token): string {
  const all = [t.$value].flat().map((one) => {
    const s = one as Shadow;
    const colour = paint(s.color, source(t, COLOURS));
    const n = [s.offsetX, s.offsetY, s.blur, s.spread].map((x) => f32(length(x)));
    return colour === "CLEAR" ? "" : `shadow(${n.join(", ")}, ${colour}, ${Boolean(s.inset)})`;
  });
  return `vec![${all.filter(Boolean).join(", ")}]`;
}
/** The sides of a group, or the same value on each of them. */
const sides = (t: Token & Group, names: string[]) =>
  names
    .map((n) => `${snake(n)}: ${px(length(t.$value === undefined ? t[n]?.$value : t.$value))}`)
    .join(", ");
function value(kind: Kind, t: Token & Group): string {
  switch (kind) {
    case "px":
      return px(length(t.$value));
    case "pad": {
      const from = source(t, metricKeys);
      return from ? `m.${snake(from)}` : px(length(t.$value));
    }
    case "edges":
      return `Edges { ${sides(t, ["top", "right", "bottom", "left"])} }`;
    case "corners":
      return `Corners { ${sides(t, ["top-left", "top-right", "bottom-right", "bottom-left"])} }`;
    case "shadow":
      return shadows(t);
    case "number":
      return f32(Number(t.$value));
    case "ms": {
      const v = t.$value as Dimension;
      return v.unit === "ms" ? `Duration::from_millis(${v.value})` : fail(v);
    }
    case "ease":
      return `Curve::Bezier([${(t.$value as number[]).map(f32).join(", ")}])`;
    case "paint":
      return paint(t.$value, source(t, COLOURS));
    case "height":
      return t.$type === "number" && t.$value === 1 ? "None" : `Some(${px(length(t.$value))})`;
  }
}

const shapeKeys = Object.keys(KINDS);
/** A spring, which the token file can only give as CSS: `linear(0, 0.04, …)`. */
function spring(css: string | undefined) {
  const points = /^linear\(([\d., -]+)\)$/.exec(css ?? "")?.[1];
  return points
    ? `Curve::Points(&[${points
        .split(",")
        .map((p) => f32(Number(p)))
        .join(", ")}])`
    : fail(css);
}
/** Every value of one style in one mode, with the ones that do not change between light and dark. */
function shapeOf(id: string, mode: string) {
  const s = file.style![id]!;
  const { leftOut = [], css } = extra(s);
  const points: Record<string, string> = {};
  for (const k of leftOut.filter((k) => !skipped(k)))
    if (KINDS[k] === "ease") points[k] = spring(css?.light?.[k]);
    else throw new Error(`${id} has a value the token file cannot say: ${k}`);
  const all = { ...s.shape, ...s[mode]!.paint, ...s[mode]!.shadow } as Group;
  for (const k of keys(all))
    if (!KINDS[k] && !skipped(k))
      throw new Error(`a new value, ${k}: say in tools/tokens.ts what it is`);
  return shapeKeys
    .map((k) => `            ${snake(k)}: ${points[k] ?? value(KINDS[k]!, all[k] ?? fail(k))},`)
    .join("\n");
}
/** The first name in a list of fonts that is not the variable web font. */
const family = (id: string) =>
  (file.font![id]!.$value as string[]).find((n) => !n.endsWith(" Variable")) ?? fail(id);

function enumOf(name: string, about: string, ids: readonly string[], first: string, more = "") {
  return `/// ${about}
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum ${name} {
${ids.map((id) => `${id === first ? "    #[default]\n" : ""}    ${pascal(id)},`).join("\n")}
}
impl ${name} {
    pub const ALL: [Self; ${ids.length}] = [${ids.map((i) => `Self::${pascal(i)}`).join(", ")}];
    /// The name used on the web, in \`data-${name.replace("Id", "").toLowerCase()}\`.
    pub const fn id(self) -> &'static str {
        match self {
${ids.map((i) => `            Self::${pascal(i)} => "${i}",`).join("\n")}
        }
    }
    pub fn from_id(id: &str) -> Option<Self> {
        Self::ALL.into_iter().find(|one| one.id() == id)
    }
${more}}
`;
}
const match = (
  name: string,
  type: string,
  arms: (id: string) => string,
  about: string,
) => `    /// ${about}
    pub const fn ${name}(self) -> ${type} {
        match self {
${STYLE_IDS.map((i) => `            Self::${pascal(i)} => ${arms(i)},`).join("\n")}
        }
    }
`;

// The header names the path of before the split: it is part of the published crate, which may not change under one version.
const text = `// Written by ui/gpui/tools/tokens.ts from ui/tokens/paradise.tokens.json. Never change it by hand.
use crate::colour::{CLEAR, hex, shadow};
use gpui::{BoxShadow, Corners, Edges, Hsla, Pixels, px};
use std::time::Duration;

${enumOf(
  "StyleId",
  "The looks. Each is a list of values, never a second set of parts.",
  STYLE_IDS,
  "lobby",
  match(
    "name",
    "&'static str",
    (i) => JSON.stringify(extra(file.style![i]!).name),
    "The name to show.",
  ) +
    match(
      "about",
      "&'static str",
      (i) => JSON.stringify(file.style![i]!.$description),
      "What it is for, in one line.",
    ) +
    match(
      "density",
      "DensityId",
      (i) => `DensityId::${pascal(extra(file.style![i]!).density!)}`,
      "The density it comes with.",
    ),
)}
${enumOf("AccentId", "The colour of what is most important.", ACCENT_IDS, "red")}
${enumOf("DensityId", "How much fits on the screen.", DENSITY_IDS, "regular")}
/// How something moves over its time.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Curve {
    /// \`cubic-bezier\` of CSS.
    Bezier([f32; 4]),
    /// \`linear\` of CSS: points at even times, for a spring that goes a little too far and comes back.
    Points(&'static [f32]),
}
/// Every colour of a look, with the names of the web version.
#[derive(Clone, Debug, PartialEq)]
pub struct Colours {
${COLOURS.map((k) => `    pub ${snake(k)}: Hsla,`).join("\n")}
}
/// Heights, room inside and size of the letters.
#[derive(Clone, Debug, PartialEq)]
pub struct Metrics {
${metricKeys.map((k) => `    pub ${snake(k)}: Pixels,`).join("\n")}
}
/// Corners, lines, shadows, weight and movement.
#[derive(Clone, Debug, PartialEq)]
pub struct Shape {
${shapeKeys.map((k) => `${NOTES[k] ? `    /// ${NOTES[k]}\n` : ""}    pub ${snake(k)}: ${TYPE[KINDS[k] as keyof typeof TYPE]},`).join("\n")}
}

/// The steps of text: size and height of a line.
pub mod text {
    use gpui::{Pixels, px};
${keys(file.text!)
  .map(
    (k) =>
      `    pub const ${/^\d/.test(k) ? `X${k.toUpperCase().replace("XL", "L")}` : k.toUpperCase()}: (Pixels, Pixels) = (${px(length(file.text![k]!.size!.$value))}, ${px(length(file.text![k]!.line!.$value))});`,
  )
  .join("\n")}
}
/// The names of the fonts.
pub mod font {
    pub const HEADING: &str = "${family("heading")}";
    pub const TEXT: &str = "${family("sans")}";
    pub const MONO: &str = "${family("mono")}";
}

pub fn colours(style: StyleId, dark: bool, accent: AccentId) -> Colours {
    let [${accent.map(snake).join(", ")}] = match (accent, dark) {
${ACCENT_IDS.flatMap((a) => MODES.map((m) => `        (AccentId::${pascal(a)}, ${m === "dark"}) => [${accent.map((k) => paint(file.accent![a]![m]![k]!.$value)).join(", ")}],`)).join("\n")}
    };
    match (style, dark) {
${STYLE_IDS.flatMap((s) =>
  MODES.map(
    (m) => `        (StyleId::${pascal(s)}, ${m === "dark"}) => Colours {
${ground.map((k) => `            ${snake(k)}: ${paint((file.style![s]![m]!.color![k] ?? fail(k)).$value)},`).join("\n")}
            ${accent.map(snake).join(", ")},
        },`,
  ),
).join("\n")}
    }
}
pub fn metrics(density: DensityId) -> Metrics {
    match density {
${DENSITY_IDS.map(
  (d) => `        DensityId::${pascal(d)} => Metrics {
${metricKeys.map((k) => `            ${snake(k)}: ${px(length(file.density![d]![k]!.$value))},`).join("\n")}
        },`,
).join("\n")}
    }
}
pub fn shape(style: StyleId, dark: bool, c: &Colours, m: &Metrics) -> Shape {
    match (style, dark) {
${STYLE_IDS.flatMap((s) => {
  const [light, dark] = MODES.map((m) => shapeOf(s, m));
  const arm = (when: string, fields: string) =>
    `        (StyleId::${pascal(s)}, ${when}) => Shape {\n${fields}\n        },`;
  return light === dark ? [arm("_", light!)] : [arm("false", light!), arm("true", dark!)];
}).join("\n")}
    }
}
`;
if (process.argv[2] === "check") {
  if (readFileSync(OUT, "utf8") !== text) {
    console.error(
      "src/tokens.rs is older than tokens/paradise.tokens.json. Run: node gpui/tools/tokens.ts",
    );
    process.exit(1);
  }
} else writeFileSync(OUT, text);
