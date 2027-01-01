import { hexOf, parse, type Rgb } from "../cli/colour.ts";
import {
  ACCENT_IDS,
  accentColours,
  type Colours,
  type Mode,
  STYLE_IDS,
  type StyleId,
  styleColours,
} from "./colours.ts";
import { styleVars } from "./css.ts";
import {
  BREAKPOINTS,
  FONT_IDS,
  FONTS,
  SPACE,
  SPACING,
  TEXT,
  type TextStep,
  themeVars,
  TOUCH,
  TYPE,
  type TypeRole,
} from "./foundations.ts";
import { SCALE_IDS, scale, scaleVars, toOklab } from "./scale.ts";
import { DENSITY, DENSITY_IDS, STYLE_DENSITY, STYLES } from "./shape.ts";
/**
 * Everything in themes/ as W3C design tokens (format 2025.10), for apps that cannot read CSS and for drawing programs.
 * `calc()`, `var()` and `color-mix()` are worked out here. What the format has no type for, such as a gradient, is named under
 * `leftOut`; its CSS stands with all the others in the `css` of the same style.
 */
export const EXTENSION = "com.paradiseperkasa.ui";
export const FIRST = { style: "lobby", accent: "red", mode: "light" } as const;
type Json = string | number | boolean | null | readonly Json[] | { [k: string]: Json };
type Group = { [k: string]: Json };
type Token = { $type?: string; $value: Json; [k: string]: Json | undefined };

const ext = (more: Group): Group => ({ $extensions: { [EXTENSION]: more } });
const round = (n: number, d = 4) => Number(n.toFixed(d));
const px = (n: number): Json => ({ value: round(n), unit: "px" });

/** Puts in what `var(--x)` stands for, or what comes after the comma, until none is left. */
export function plain(text: string, vars: Colours): string {
  let t = text;
  for (let i = 0; i < 12 && t.includes("var("); i++)
    t = t.replaceAll(
      /var\(--([\w-]+)(?:,\s*([^()]+))?\)/g,
      (all, k: string, other?: string) => vars[k] ?? other ?? all,
    );
  if (t.includes("var(")) throw new Error(`${text}: a name nobody gives a value`);
  return t;
}
/** A sum such as `calc(1 - (1 - 0.96) * 1)`, with one unit at most. Null when it is something else. */
export function sum(text: string): { n: number; unit: string } | null {
  const bare = text.replaceAll("calc", "");
  if (!/^(?:[\d.]+(?:px|ms|em)?|[-+*/()\s])+$/.test(bare)) return null;
  const parts = bare.match(/[\d.]+(?:px|ms|em)?|[-+*/()]/g) ?? [];
  let i = 0;
  let unit = "";
  const one = (): number => {
    const p = parts[i++] ?? "";
    if (p === "-") return -one();
    if (p === "(") {
      const n = add();
      i++;
      return n;
    }
    const m = /^([\d.]+)(px|ms|em)?$/.exec(p);
    if (!m) return Number.NaN;
    unit ||= m[2] ?? "";
    return Number(m[1]);
  };
  const times = () => {
    let n = one();
    while (parts[i] === "*" || parts[i] === "/") n = parts[i++] === "*" ? n * one() : n / one();
    return n;
  };
  const add = () => {
    let n = times();
    while (parts[i] === "+" || parts[i] === "-") n = parts[i++] === "+" ? n + times() : n - times();
    return n;
  };
  const n = add();
  return Number.isFinite(n) && i === parts.length ? { n, unit } : null;
}
/** A colour, also one mixed with another or with nothing. */
export function colour(text: string): Rgb | null {
  const t = text.trim();
  if (t === "transparent") return [0, 0, 0, 0];
  const m = /^color-mix\(in oklab, (.+?) ([\d.]+)%, (.+)\)$/.exec(t);
  if (!m) return parse(t);
  const [a, share, b] = [colour(m[1] ?? ""), Number(m[2]) / 100, colour(m[3] ?? "")];
  if (!a || !b) return null;
  if (b[3] === 0) return [a[0], a[1], a[2], a[3] * share];
  const [x, y] = [toOklab(hexOf(a)), toOklab(hexOf(b))];
  const at = (i: 0 | 1 | 2) => (x[i] * share + y[i] * (1 - share)).toFixed(6);
  return parse(`oklab(${at(0)} ${at(1)} ${at(2)})`);
}
const colourValue = (c: Rgb): Json => ({
  colorSpace: "srgb",
  components: c.slice(0, 3).map((n) => round(n)),
  ...(c[3] < 1 ? { alpha: round(c[3]) } : {}),
  hex: hexOf([c[0], c[1], c[2], 1]),
});
const colourToken = (text: string): Token => {
  const c = colour(text);
  if (!c) throw new Error(`${text} is not a colour`);
  return { $type: "color", $value: colourValue(c) };
};
function shadow(text: string): Token | null {
  const all: Json[] = [];
  for (const one of text.split(/,(?![^(]*\))/)) {
    const m = /^(inset )?((?:-?[\d.]+(?:px)? ){2,4})(.+)$/.exec(one.trim());
    const c = colour(m?.[3] ?? "");
    if (!m || !c) return null;
    const [x = 0, y = 0, blur = 0, spread = 0] = (m[2] ?? "")
      .trim()
      .split(" ")
      .map(Number.parseFloat);
    if (c[3] === 0) continue;
    all.push({
      color: colourValue(c),
      offsetX: px(x),
      offsetY: px(y),
      blur: px(blur),
      spread: px(spread),
      ...(m[1] ? { inset: true } : {}),
    });
  }
  // No shadow at all is one that cannot be seen: the format wants at least one.
  if (!all.length)
    all.push({
      color: colourValue([0, 0, 0, 0]),
      offsetX: px(0),
      offsetY: px(0),
      blur: px(0),
      spread: px(0),
    });
  return { $type: "shadow", $value: all.length === 1 ? (all[0] as Json) : all };
}
const SIDES = ["top", "right", "bottom", "left"];
const CORNERS = ["top-left", "top-right", "bottom-right", "bottom-left"];
/** A value of a style as a token, told apart by how it is written. A list of lengths becomes a group with four of them. */
export function token(name: string, value: string): Token | Group | null {
  if (/^sh-|-sh$/.test(name)) return shadow(value);
  const bezier = /^cubic-bezier\(([^)]+)\)$/.exec(value);
  if (bezier) return { $type: "cubicBezier", $value: (bezier[1] ?? "").split(",").map(Number) };
  const s = sum(value);
  if (s) {
    if (name.startsWith("w-")) return { $type: "fontWeight", $value: s.n };
    if (s.unit === "px") return { $type: "dimension", $value: px(s.n) };
    if (s.unit === "ms") return { $type: "duration", $value: { value: round(s.n), unit: "ms" } };
    // Letter spacing in em has no type of its own: a number, a part of the size.
    return { $type: "number", $value: round(s.n), ...(s.unit ? ext({ unit: s.unit }) : {}) };
  }
  // A part of the whole, 0 to 1.
  const part = /^([\d.]+)%$/.exec(value);
  if (part) return { $type: "number", $value: Number(part[1]) / 100, ...ext({ unit: "%" }) };
  const list = value.split(" ").map(sum);
  if (list.length > 1 && list.length < 5 && list.every(Boolean)) {
    const n = list.map((l) => l?.n ?? 0);
    const four = [n[0], n[1] ?? n[0], n[2] ?? n[0], n[3] ?? n[1] ?? n[0]];
    const names = /^r-|-r$/.test(name) ? CORNERS : SIDES;
    return Object.fromEntries(
      names.map((k, i) => [k, { $type: "dimension", $value: px(four[i] ?? 0) }]),
    );
  }
  return colour(value) ? colourToken(value) : null;
}
const OF_ACCENT = Object.keys(accentColours("red", "light"));
/** What each colour is for. The pages and the token files say it in the same words. */
export const COLOUR_USE: Record<string, string> = {
  background: "The page",
  foreground: "Text on the page",
  card: "A card, a field, a table",
  "card-foreground": "Text on a card",
  popover: "What opens over the page",
  "popover-foreground": "Text in what opens",
  muted: "A quiet area: the head of a table, a track",
  "muted-foreground": "Help, dates, what matters less",
  accent: "The line under the pointer in a menu or a list",
  "accent-foreground": "Text on that line",
  tag: "A neutral badge, on a card and on a chosen line",
  primary: "The one thing to press",
  "primary-hover": "The same under the pointer",
  "primary-foreground": "Text on it",
  link: "The lead colour as a word or a thin line",
  ring: "The line round what the keyboard is on",
  secondary: "A second filled button",
  "secondary-foreground": "Text on it",
  "secondary-hover": "The same button under the pointer or a finger",
  border: "Lines between things. Never the only sign that something can be used",
  input: "The line of a field, three to one against its ground",
  "switch-off": "The track of a switch that is off",
  edge: "The line round a button or a card",
  drop: "The hard shadow of Pop",
  success: "It worked, it is there",
  "success-soft": "Its ground",
  warning: "Look at this before you go on",
  "warning-soft": "Its ground",
  info: "Good to know",
  "info-soft": "Its ground",
  destructive: "It failed, or it takes something away for good",
  "destructive-soft": "Its ground",
  "destructive-soft-hover": "That ground under the pointer or a finger",
  sidebar: "The menu at the side",
  "sidebar-foreground": "Text in it",
  "sidebar-primary": "Its mark or its first button",
  "sidebar-primary-foreground": "Text on that",
  "sidebar-accent": "The page that is open",
  "sidebar-accent-foreground": "Text on it",
  "sidebar-border": "Lines in it",
  "sidebar-ring": "The line of the keyboard in it",
  "chart-1": "First row of numbers",
  "chart-2": "Second",
  "chart-3": "Third",
  "chart-4": "Fourth",
  "chart-5": "Fifth. Red looks like a warning, so it comes last",
};
function style(id: StyleId): Group {
  const light = styleVars(id, "light");
  const both = { light, dark: { ...light, ...styleVars(id, "dark") } };
  const names = new Set([...Object.keys(styleColours(id, "light")), "drop"]);
  const leftOut: string[] = [];
  const shape: Group = {};
  const looks: Record<Mode, { color: Group; paint: Group; shadow: Group }> = {
    light: { color: {}, paint: {}, shadow: {} },
    dark: { color: {}, paint: {}, shadow: {} },
  };
  const density = new Set(Object.keys(DENSITY.regular));
  for (const [name, raw] of Object.entries(light)) {
    // Accents and densities have groups of their own.
    if (OF_ACCENT.includes(name) || density.has(name)) continue;
    if (names.has(name)) {
      for (const mode of ["light", "dark"] as const)
        looks[mode].color[name] = {
          ...colourToken(both[mode][name] ?? ""),
          $description: COLOUR_USE[name] ?? "",
        } as Group;
      continue;
    }
    const got = token(name, plain(raw, light));
    if (!got) leftOut.push(name);
    else if (got.$type === "color" || got.$type === "shadow")
      for (const mode of ["light", "dark"] as const) {
        const own = token(name, plain(both[mode][name] ?? "", both[mode])) as Token;
        const from = /^var\(--([\w-]+)\)$/.exec(raw)?.[1];
        const names_ = [...raw.matchAll(/var\(--([\w-]+)\)/g)].map((m) => m[1] ?? "");
        const alias =
          from && names.has(from)
            ? `{style.${id}.${mode}.color.${from}}`
            : from && OF_ACCENT.includes(from)
              ? `{accent.${FIRST.accent}.${mode}.${from}}`
              : null;
        looks[mode][got.$type === "color" ? "paint" : "shadow"][name] = {
          ...own,
          ...(alias ? { $value: alias } : {}),
          ...(names_.length ? ext({ from: names_ }) : {}),
        } as Group;
      }
    else {
      const from = /^var\(--([\w-]+)\)$/.exec(raw)?.[1];
      shape[name] = { ...got, ...(from ? ext({ from: [from] }) : {}) } as Group;
    }
  }
  return {
    $description: STYLES[id].about,
    ...ext({
      name: STYLES[id].name,
      density: STYLE_DENSITY[id],
      leftOut,
      css: { light, dark: styleVars(id, "dark") },
    }),
    shape,
    light: looks.light,
    dark: looks.dark,
  };
}
const colours = (all: Colours): Group =>
  Object.fromEntries(
    Object.entries(all).map(([k, v]) => [
      k,
      { ...colourToken(v), ...(COLOUR_USE[k] ? { $description: COLOUR_USE[k] } : {}) } as Group,
    ]),
  );
const known = (group: Record<string, string>): Group =>
  Object.fromEntries(Object.entries(group).map(([k, v]) => [k, token(k, v) as Group]));
/** The weight and spacing of a title come from the style, so these are those of the first one, and `from` says where to look. */
function typography(r: TypeRole, step: TextStep): Group {
  const first = styleVars(FIRST.style, FIRST.mode);
  const [size, line] = TEXT[step];
  const weight = typeof r.weight === "number" ? r.weight : Number(first[`w-${r.weight}`]);
  const em = r.spacing === "title" ? Number.parseFloat(first["track-title"] ?? "0") : r.spacing;
  const from = {
    ...(typeof r.weight === "number" ? {} : { fontWeight: `w-${r.weight}` }),
    ...(r.spacing === "title" ? { letterSpacing: "track-title" } : {}),
  };
  return {
    $type: "typography",
    $value: {
      fontFamily: `{font.${r.font}}`,
      fontSize: `{text.${step}.size}`,
      fontWeight: weight,
      letterSpacing: px(em * size),
      lineHeight: round(line / size),
    },
    ...ext({ step, letterSpacingEm: em, ...(Object.keys(from).length ? { from } : {}) }),
  };
}
const families = (css: string) => css.split(",").map((f) => f.trim().replaceAll('"', ""));
export function tokens(version: string): Group {
  return {
    $schema: "https://www.designtokens.org/schemas/2025.10/format.json",
    $description:
      "The colours, sizes, fonts and styles of Paradise UI. Written by ui/tools/tokens.ts from ui/themes: change it there.",
    ...ext({
      version,
      first: { ...FIRST },
      css: { theme: { ...themeVars() }, colour: { ...scaleVars() } },
    }),
    font: Object.fromEntries(
      FONT_IDS.map((id) => [
        id,
        {
          $type: "fontFamily",
          $value: [FONTS[id].family, FONTS[id].name, ...families(FONTS[id].fallback)],
          $description: FONTS[id].role,
          ...ext({ npm: FONTS[id].npm, licence: "OFL-1.1", weights: [...FONTS[id].weights] }),
        },
      ]),
    ),
    text: Object.fromEntries(
      Object.entries(TEXT).map(([id, [size, line]]) => [
        id,
        {
          size: { $type: "dimension", $value: px(size) },
          line: { $type: "dimension", $value: px(line) },
        },
      ]),
    ),
    type: Object.fromEntries(
      Object.entries(TYPE as Record<string, TypeRole>).map(([id, r]) => [
        id,
        { $description: r.use, phone: typography(r, r.phone), desktop: typography(r, r.desktop) },
      ]),
    ),
    // A name may not hold a dot, so half a step is 0_5.
    space: Object.fromEntries(
      SPACE.map((n) => [
        String(n).replace(".", "_"),
        { $type: "dimension", $value: px(n * SPACING) },
      ]),
    ),
    size: {
      touch: { $type: "dimension", $value: px(TOUCH), $description: "The least a finger needs" },
    },
    breakpoint: Object.fromEntries(
      Object.entries(BREAKPOINTS).map(([id, w]) => [id, { $type: "dimension", $value: px(w) }]),
    ),
    color: Object.fromEntries(
      SCALE_IDS.map((id) => [
        id,
        Object.fromEntries(
          scale(id).map(({ step, hex }) => [String(step), colourToken(hex) as Group]),
        ),
      ]),
    ),
    accent: Object.fromEntries(
      ACCENT_IDS.map((id) => [
        id,
        { light: colours(accentColours(id, "light")), dark: colours(accentColours(id, "dark")) },
      ]),
    ),
    density: Object.fromEntries(DENSITY_IDS.map((id) => [id, known(DENSITY[id])])),
    style: Object.fromEntries(STYLE_IDS.map((id) => [id, style(id)])),
  };
}
/** One token to a line, so a change shows as the line it is. */
export function write(value: Json, pad = ""): string {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    return JSON.stringify(value);
  const all = Object.entries(value as Group);
  if ("$value" in (value as Group) || !all.length) return JSON.stringify(value);
  return `{\n${all.map(([k, v]) => `${pad}  ${JSON.stringify(k)}: ${write(v, `${pad}  `)}`).join(",\n")}\n${pad}}`;
}
