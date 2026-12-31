// tokens.ts [check]: writes src/tokens.rs from ui/themes, so a colour or a corner is never typed a second time.
// `check` only compares, and fails when the file is old. Run it with `node ui/gpui/tools/tokens.ts`.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { ACCENT_IDS, accentColours, STYLE_IDS, styleColours } from "../../themes/colours.ts";
import { CORE, DENSITY, DENSITY_IDS, DROP, SHAPE, STYLE_DENSITY, STYLES } from "../../themes/shape.ts";

const OUT = resolve(import.meta.dirname, "../src/tokens.rs");
const snake = (s: string) => s.replaceAll("-", "_");
const pascal = (s: string) => s.replace(/(^|-)(\w)/g, (_, _d, c: string) => c.toUpperCase());
const f32 = (n: number) => {
  if (!Number.isFinite(n)) throw new Error("not a number");
  const s = String(Math.round(n * 10000) / 10000);
  return s.includes(".") ? s : `${s}.`;
};
const px = (n: number) => `px(${f32(n)})`;

/** What each value of `ui/themes/shape.ts` becomes. A name that is not here stops the script. */
type Kind = "px" | "edges" | "corners" | "shadow" | "number" | "ms" | "ease" | "paint" | "height" | "pad";
const KINDS: Record<Exclude<keyof typeof CORE, "edge">, Kind> = {
  "r-control": "px", "r-field": "px", "r-item": "px", "r-box": "px", "r-pop": "px", "r-tag": "px", "r-check": "px", "r-bar": "px",
  "fill-line": "paint", "side-mark": "px", "bw-control": "px", "bw-field": "edges", "bw-box": "edges", "bw-pop": "px",
  "sh-control": "shadow", "sh-lift": "shadow", "sh-field": "shadow", "sh-box": "shadow", "sh-pop": "shadow",
  "w-label": "number", "w-title": "number", "track-title": "number",
  "press-scale": "number", "press-shift": "px", "lift-shift": "px", "pop-scale": "number", "pop-shift": "px",
  "t-fast": "ms", "t-pop": "ms", ease: "ease",
  "tab-list": "paint", "tab-pad": "px", "tab-gap": "px", "tab-line": "edges", "tab-list-r": "px", "tab-mark": "paint",
  "tab-mark-r": "corners", "tab-mark-h": "height", "tab-mark-line": "px", "tab-mark-sh": "shadow", "tab-on": "paint",
  "th-bg": "paint", "th-ink": "paint", "cell-line": "px", "row-line": "px", "row-alt": "paint",
  "box-x": "pad", "box-head": "paint", "box-head-line": "px",
};
/** The note beside a field that needs one. */
const NOTES: Partial<Record<keyof typeof KINDS, string>> = {
  "track-title": "In em. GPUI 0.3 has no letter spacing, so nothing reads it yet.",
  "tab-mark-h": "`None` is as high as the tab.",
  "press-scale": "GPUI does not scale elements. A button draws its ground smaller instead.",
  "pop-scale": "Not used by GPUI: what opens moves by `pop_shift` and fades.",
};
const TYPE: Record<Kind, string> = {
  px: "Pixels", pad: "Pixels", edges: "Edges<Pixels>", corners: "Corners<Pixels>", shadow: "Vec<BoxShadow>",
  number: "f32", ms: "Duration", ease: "[f32; 4]", paint: "Hsla", height: "Option<Pixels>",
};
type Vars = Record<string, string>;
const COLOURS = Object.keys({ ...styleColours("lobby", "light"), ...accentColours("red", "light"), drop: "" });

function length(text: string, vars: Vars): number {
  const t = text.trim();
  const one = /^var\(--([\w-]+)\)$/.exec(t);
  if (one) return length(vars[one[1]!] ?? fail(t), vars);
  const calc = /^calc\((.+?) \* ([\d.]+)\)$/.exec(t);
  if (calc) return length(calc[1]!, vars) * Number(calc[2]);
  const n = /^(-?[\d.]+)(px)?$/.exec(t);
  return n && (n[2] || Number(n[1]) === 0) ? Number(n[1]) : fail(t);
}
function fail(t: string): never {
  throw new Error(`tokens.ts cannot read "${t}"`);
}
/** One, two, three or four values, the way CSS repeats them. */
function four(text: string, vars: Vars): [string, string, string, string] {
  const v = (/^(var|calc)\(/.test(text) ? [text] : text.split(" ")).map((x) => px(length(x, vars)));
  return [v[0]!, v[1] ?? v[0]!, v[2] ?? v[0]!, v[3] ?? v[1] ?? v[0]!];
}
function paint(text: string): string {
  const t = text.trim();
  if (t === "transparent" || t === "#0000") return "CLEAR";
  const hex = /^#([0-9a-f]{6})$/i.exec(t);
  if (hex) return `hex(0x${hex[1]!.toUpperCase()})`;
  const v = /^var\(--([\w-]+)\)$/.exec(t);
  if (v) return COLOURS.includes(v[1]!) ? `c.${snake(v[1]!)}` : fail(t);
  const see = /^color-mix\(in oklab, (var\(--[\w-]+\)) ([\d.]+)%, transparent\)$/.exec(t);
  if (see) return `${paint(see[1]!)}.opacity(${f32(Number(see[2]) / 100)})`;
  const rgb = /^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/.exec(t);
  if (rgb) {
    const n = [rgb[1], rgb[2], rgb[3]].map((x) => Number(x).toString(16).padStart(2, "0")).join("");
    return `hex(0x${n.toUpperCase()}).opacity(${f32(Number(rgb[4]))})`;
  }
  return fail(t);
}
function shadows(text: string, vars: Vars): string {
  const all = text.split(/,(?![^(]*\))/).map((one) => {
    const m = /^(inset )?((?:-?[\d.]+(?:px)? ){2,4})(.+)$/.exec(one.trim()) ?? fail(one);
    const [x = 0, y = 0, blur = 0, spread = 0] = m[2]!.trim().split(" ").map((n) => length(n, vars));
    const colour = paint(m[3]!);
    return colour === "CLEAR" ? "" : `shadow(${[x, y, blur, spread].map(f32).join(", ")}, ${colour}, ${Boolean(m[1])})`;
  });
  return `vec![${all.filter(Boolean).join(", ")}]`;
}
function value(kind: Kind, text: string, vars: Vars): string {
  switch (kind) {
    case "px": return px(length(text, vars));
    case "pad": return text === "var(--pad-box)" ? "m.pad_box" : px(length(text, vars));
    case "edges": { const [t, r, b, l] = four(text, vars); return `Edges { top: ${t}, right: ${r}, bottom: ${b}, left: ${l} }`; }
    case "corners": { const [a, b, c, d] = four(text, vars); return `Corners { top_left: ${a}, top_right: ${b}, bottom_right: ${c}, bottom_left: ${d} }`; }
    case "shadow": return shadows(text, vars);
    case "number": return f32(Number(text.replace(/em$/, "")));
    case "ms": return `Duration::from_millis(${/^(\d+)ms$/.exec(text)?.[1] ?? fail(text)})`;
    case "ease": return `[${(/^cubic-bezier\((.+)\)$/.exec(text)?.[1] ?? fail(text)).split(",").map((n) => f32(Number(n))).join(", ")}]`;
    case "paint": return paint(text);
    case "height": return text === "100%" ? "None" : `Some(${px(length(text, vars))})`;
  }
}

const shapeKeys = Object.keys(CORE).filter((k) => k !== "edge") as (keyof typeof KINDS)[];
for (const k of shapeKeys) if (!KINDS[k]) throw new Error(`ui/themes has a new value, ${k}: say in tools/tokens.ts what it is`);
const metricKeys = Object.keys(DENSITY.regular) as (keyof typeof DENSITY.regular)[];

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
const match = (name: string, type: string, arms: (id: (typeof STYLE_IDS)[number]) => string, about: string) => `    /// ${about}
    pub const fn ${name}(self) -> ${type} {
        match self {
${STYLE_IDS.map((i) => `            Self::${pascal(i)} => ${arms(i)},`).join("\n")}
        }
    }
`;
const ground = Object.keys(styleColours("lobby", "light"));
const accent = Object.keys(accentColours("red", "light"));

const text = `// Written by ui/gpui/tools/tokens.ts from ui/themes. Change it there, then run the script again.
use crate::colour::{CLEAR, hex, shadow};
use gpui::{BoxShadow, Corners, Edges, Hsla, Pixels, px};
use std::time::Duration;

${enumOf("StyleId", "The seven looks. Each is a list of values, never a second set of parts.", STYLE_IDS, "lobby",
  match("name", "&'static str", (i) => JSON.stringify(STYLES[i].name), "The name to show.") +
  match("about", "&'static str", (i) => JSON.stringify(STYLES[i].about), "What it is for, in one line.") +
  match("density", "DensityId", (i) => `DensityId::${pascal(STYLE_DENSITY[i])}`, "The density it comes with."))}
${enumOf("AccentId", "The colour of what is most important.", ACCENT_IDS, "red")}
${enumOf("DensityId", "How much fits on the screen.", DENSITY_IDS, "regular")}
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
${shapeKeys.map((k) => `${NOTES[k] ? `    /// ${NOTES[k]}\n` : ""}    pub ${snake(k)}: ${TYPE[KINDS[k]]},`).join("\n")}
}

pub fn colours(style: StyleId, dark: bool, accent: AccentId) -> Colours {
    let [${accent.map(snake).join(", ")}] = match (accent, dark) {
${ACCENT_IDS.flatMap((a) => (["light", "dark"] as const).map((m) => `        (AccentId::${pascal(a)}, ${m === "dark"}) => [${Object.values(accentColours(a, m)).map(paint).join(", ")}],`)).join("\n")}
    };
    match (style, dark) {
${STYLE_IDS.flatMap((s) => (["light", "dark"] as const).map((m) => {
  const c = styleColours(s, m);
  return `        (StyleId::${pascal(s)}, ${m === "dark"}) => Colours {
${ground.map((k) => `            ${snake(k)}: ${paint(c[k]!)},`).join("\n")}
            drop: ${paint(DROP[m])},
            ${accent.map(snake).join(", ")},
        },`;
})).join("\n")}
    }
}
pub fn metrics(density: DensityId) -> Metrics {
    match density {
${DENSITY_IDS.map((d) => `        DensityId::${pascal(d)} => Metrics {
${metricKeys.map((k) => `            ${snake(k)}: ${px(length(DENSITY[d][k], {}))},`).join("\n")}
        },`).join("\n")}
    }
}
pub fn shape(style: StyleId, c: &Colours, m: &Metrics) -> Shape {
    match style {
${STYLE_IDS.map((s) => {
  const vars: Vars = { ...CORE, ...SHAPE[s] };
  return `        StyleId::${pascal(s)} => Shape {
${shapeKeys.map((k) => `            ${snake(k)}: ${value(KINDS[k], vars[k]!, vars)},`).join("\n")}
        },`;
}).join("\n")}
    }
}
`;
if (process.argv[2] === "check") {
  if (readFileSync(OUT, "utf8") !== text) {
    console.error("src/tokens.rs is older than ui/themes. Run: node ui/gpui/tools/tokens.ts");
    process.exit(1);
  }
} else writeFileSync(OUT, text);
