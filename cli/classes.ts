import type { Data, Vars } from "./data.ts";
import { parse, type Rgb } from "./colour.ts";

export type Token = {
  whole: string;
  /** `dark`, `hover`, in the order they stand. */
  variants: string[];
  util: string;
  value: string;
  opacity: string;
  bang: boolean;
};
const UTIL =
  /^(bg|text|border(?:-[xytrblse])?|ring-offset|ring|inset-ring|outline|fill|stroke|from|via|to|shadow|drop-shadow|inset-shadow|divide|placeholder|caret|accent|decoration|rounded(?:-[a-z]{1,2})?|h|w|min-w|max-w|min-h|size)-(.+)$/;
/** Cuts at colons that are not inside brackets. */
export function token(t: string): Token | null {
  let depth = 0;
  let from = 0;
  const cut: string[] = [];
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === "[" || c === "(") depth++;
    else if (c === "]" || c === ")") depth--;
    else if (c === ":" && !depth) {
      cut.push(t.slice(from, i));
      from = i + 1;
    }
  }
  const last = t.slice(from);
  const bang = last.startsWith("!") || last.endsWith("!");
  const m = UTIL.exec(last.replace(/^!|!$/g, ""));
  if (!m) return null;
  const v = /^(\[[^\]]*\]|\([^)]*\)|[^/]+)(\/.+)?$/.exec(m[2] ?? "");
  if (!v) return null;
  return {
    whole: t,
    variants: cut,
    util: m[1] ?? "",
    value: v[1] ?? "",
    opacity: v[2] ?? "",
    bang,
  };
}
export const tokens = (text: string) =>
  text
    .split(/\s+/)
    .map(token)
    .filter((t) => t !== null);
const COLOUR =
  /^(bg|text|border|ring|inset-ring|outline|fill|stroke|from|via|to|shadow|divide|placeholder|caret|accent|decoration|ring-offset)(-[xytrblse])?$/;
export type Found =
  | { kind: "theme"; name: string }
  | { kind: "palette"; name: string; rgb: Rgb }
  | { kind: "literal"; text: string; rgb: Rgb }
  | { kind: "variable"; name: string };
/** Which colour a token names, or null when it names something else. */
export function colourOf(t: Token, data: Data): Found | null {
  if (!COLOUR.test(t.util)) return null;
  if (`color-${t.value}` in data.theme) return { kind: "theme", name: t.value };
  const p = data.palette[t.value];
  if (p) {
    const rgb = parse(p);
    return rgb && { kind: "palette", name: t.value, rgb };
  }
  const inside =
    /^\[(?:color:)?(.+)\]$/.exec(t.value)?.[1] ?? /^\((?:color:)?(.+)\)$/.exec(t.value)?.[1];
  if (!inside) return null;
  const v = /^(?:(?:hsl|rgb|oklch|color)a?\()?(?:var\()?--([\w-]+)\)?\)?$/.exec(inside)?.[1];
  if (v) return { kind: "variable", name: v };
  const rgb = parse(inside);
  return rgb && { kind: "literal", text: inside, rgb };
}
const GREY = /^(gray|grey|slate|zinc|neutral|stone)-(\d+)$/;
const FAMILY: [RegExp, string][] = [
  [/^(red|rose)-/, "destructive"],
  [/^(green|emerald|teal|lime)-/, "success"],
  [/^(amber|yellow|orange)-/, "warning"],
  [/^(blue|sky|cyan|indigo)-/, "info"],
];
/** The value of the theme that does the job of this colour. A guess from its name, so it is never written by itself. */
export function suggest(t: Token, name: string): string | null {
  const words = /^(text|fill|stroke|placeholder|caret|decoration)$/.test(t.util);
  const line = /^(border|divide|ring|outline)/.test(t.util);
  const u = `${t.util}-`;
  const dark = t.variants.includes("dark");
  if (dark) return "leave it out: the theme has its own dark value";
  if (name === "white") return words ? `${u}primary-foreground` : line ? `${u}border` : "bg-card";
  if (name === "black")
    return words
      ? `${u}foreground`
      : t.opacity
        ? "the backdrop of Dialog, or bg-foreground/10"
        : `${u}foreground`;
  const g = Number(GREY.exec(name)?.[2]);
  if (g) {
    if (words)
      return g < 600 ? `${u}muted-foreground` : g < 700 ? `${u}muted-foreground` : `${u}foreground`;
    if (line) return `${u}border`;
    return g < 150
      ? `${u}muted`
      : g < 400
        ? `${u}accent`
        : g < 700
          ? `${u}muted-foreground`
          : `${u}foreground`;
  }
  const f = FAMILY.find(([r]) => r.test(name))?.[1];
  const step = Number(/\d+$/.exec(name)?.[0]);
  if (f) return words || line || step >= 300 ? `${u}${f}` : `${u}${f}-soft`;
  return /^(violet|purple|fuchsia|pink)-/.test(name) ? `${u}primary, or a chart colour` : null;
}
const roleFits = (util: string, name: string) => {
  const words = /^(text|fill|stroke|placeholder|caret|decoration|color)$/.test(util);
  if (words)
    return /foreground$|^(primary|link|success|warning|info|destructive|chart-\d)$/.test(name);
  if (/^(border|divide|ring|outline)/.test(util)) return !/foreground$|-soft$/.test(name);
  return !/foreground$|^(border|input|ring|edge|link)$/.test(name);
};
/** The one name of the theme that has exactly this value, for this use. Two that have it make it unsure, so none. */
export function exact(util: string, rgb: Rgb, from: Vars[], data: Data): string | null {
  const key = (c: Rgb) => c.map((n) => Math.round(n * 255)).join();
  for (const vars of from) {
    const hit = Object.entries(vars)
      .filter(([n, v]) => {
        const c = `color-${n}` in data.theme && roleFits(util, n) && parse(v);
        return c && key(c) === key(rgb);
      })
      .map(([n]) => n);
    if (hit.length === 1) return hit[0] ?? null;
    if (hit.length > 1) return null;
  }
  return null;
}
