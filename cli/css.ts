import type { Data, Look, Vars } from "./data.ts";
import { Stop } from "./data.ts";

/** One declaration of a value such as `--primary: #fff;`, and in which kind of block it stands. */
export type Value = {
  name: string;
  value: string;
  kind: "light" | "dark" | "theme";
  start: number;
  end: number;
};
/** Skips strings and comments, so a brace in one of them does not count. Gives every rule with its place. */
function* rules(css: string): Generator<{ path: string[]; start: number; end: number }> {
  const stack: { name: string; from: number }[] = [];
  let word = 0;
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      i = end < 0 ? css.length : end + 1;
      if (
        !css
          .slice(word, i + 1)
          .replaceAll(/\/\*[\s\S]*?\*\//g, "")
          .trim()
      )
        word = i + 1;
    } else if (c === '"' || c === "'") {
      for (i++; i < css.length && css[i] !== c; i++) if (css[i] === "\\") i++;
    } else if (c === "{") {
      stack.push({
        name: css
          .slice(word, i)
          .replaceAll(/\/\*[\s\S]*?\*\//g, "")
          .trim(),
        from: i + 1,
      });
      word = i + 1;
    } else if (c === "}") {
      const top = stack.pop();
      if (top) yield { path: [...stack.map((s) => s.name), top.name], start: top.from, end: i };
      word = i + 1;
    } else if (c === ";") word = i + 1;
  }
}
const DARK =
  /\.dark\b|\[data-(?:theme|mode|bs-theme)=["']?dark["']?\]|prefers-color-scheme:\s*dark/;
/** The values of a theme: in `:root`, in the dark block and in `@theme`. */
export function valuesOf(css: string): Value[] {
  const out: Value[] = [];
  for (const r of rules(css)) {
    const own = r.path.at(-1) ?? "";
    const theme = own.startsWith("@theme");
    const root =
      /^(:root|:host|html|body|\*|\.light|\.dark|\[data-[\w-]+=[^\]]+\]|[\s,]|:where\(|:is\(|\))+$/.test(
        own,
      );
    if (!theme && !root) continue;
    const kind = theme ? "theme" : DARK.test(r.path.join(" ")) ? "dark" : "light";
    for (const m of css
      .slice(r.start, r.end)
      .matchAll(/(?<=^|[;{}\s])--([\w-]+)\s*:\s*([^;{}]+?)\s*(?:;|$)/g))
      out.push({
        name: m[1] ?? "",
        value: m[2] ?? "",
        kind,
        start: r.start + m.index,
        end: r.start + m.index + m[0].length,
      });
  }
  return out.sort((a, b) => a.start - b.start);
}
/** The selector that means dark in this project, from its `@custom-variant dark`. */
export const darkOf = (css: string) =>
  /@custom-variant\s+dark\s*\(\s*&:(?:is|where)\(\s*([^\s,*)]+)/.exec(css)?.[1] ?? null;

const block = (selector: string, vars: Vars) =>
  `${selector} {\n${Object.entries(vars)
    .map(([k, v]) => `  --${k}: ${v};`)
    .join("\n")}\n}\n`;
export function look(data: Data, l: Look): { light: Vars; dark: Vars } {
  const find = <T extends { id: string }>(all: T[], id: string, what: string): T => {
    const one = all.find((a) => a.id === id);
    if (!one)
      throw new Stop(`There is no ${what} "${id}". There are: ${all.map((a) => a.id).join(", ")}.`);
    return one;
  };
  const style = find(data.styles, l.style, "style");
  const accent = find(data.accents, l.accent, "accent");
  const density = find(data.densities, l.density ?? style.density, "density");
  return {
    light: { ...style.light, ...density.vars, ...accent.light },
    dark: { ...style.dark, ...accent.dark },
  };
}
/** The file with the whole theme. `variant` is false when the project says itself what dark means. */
export function themeCss(data: Data, l: Look, dark = ".dark", variant = true) {
  const v = look(data, l);
  const of = `${l.style}, ${l.accent}${l.density ? `, ${l.density}` : ""}`;
  return `/* Paradise UI: ${of}. Written by paradise-ui. "paradise-ui init --style <name>" writes it anew. */
${Object.keys(data.fonts)
  .map((f) => `@import "${f}";\n`)
  .join("")}
${variant ? `@custom-variant dark (&:is(${dark} *));\n\n` : ""}${block("@theme inline", data.theme)}
${data.utilities}
${block(":root", v.light)}
${block(dark, v.dark)}
@keyframes paradise-slide {
  from {
    translate: -110%;
  }
  to {
    translate: 330%;
  }
}
@layer base {
  * {
    border-color: var(--border);
  }
  body {
    background: var(--background);
    color: var(--foreground);
    font-family: var(--font-sans);
  }
}
`;
}
/** Which look a theme file was written for. */
export function lookOf(css: string): Look | null {
  const m = /\/\* Paradise UI: ([\w-]+), ([\w-]+)(?:, ([\w-]+))?\./.exec(css);
  return m ? { style: m[1] ?? "", accent: m[2] ?? "", density: m[3] ?? null, mode: "light" } : null;
}
/**
 * The project's own CSS with our theme: takes out the values that the theme gives, leaves everything else, and imports the
 * file. `old` holds what stood there, so colours in the code can be traced to a name.
 */
export function wear(css: string, data: Data, vars: { light: Vars; dark: Vars }, file: string) {
  const old: { light: Vars; dark: Vars } = { light: {}, dark: {} };
  // Text steps, room and widths a project set for itself stay: its rules come after ours and win.
  const has = (v: Value) =>
    v.kind === "theme"
      ? v.name in data.theme && !/^(spacing$|text-|breakpoint-)/.test(v.name)
      : v.name in vars.light || v.name in vars.dark;
  let out = css;
  const gone = valuesOf(css).filter(has);
  for (const v of gone) {
    const direct = v.kind === "theme" ? /^color-(.+)$/.exec(v.name)?.[1] : v.name;
    if (!direct || v.value.startsWith("var(")) continue;
    old[v.kind === "dark" ? "dark" : "light"][direct] ??= v.value;
  }
  for (const v of gone.toReversed()) {
    // The whole line goes, with its line break.
    const from = out.lastIndexOf("\n", v.start) + 1;
    const alone = !out.slice(from, v.start).trim();
    const next = /^[ \t]*\r?\n/.exec(out.slice(v.end));
    out =
      out.slice(0, alone ? from : v.start) +
      out.slice(v.end + (alone ? (next?.[0].length ?? 0) : 0));
  }
  // What is empty now: `:root {}`.
  if (gone.length)
    out = out
      .replaceAll(/^[ \t]*(?::root|\.dark|@theme(?: inline)?)[^{}\n]*\{\s*\}[ \t]*\r?\n?/gm, "")
      .replaceAll(/\n{3,}/g, "\n\n");
  const line = `@import "${file}";`;
  if (!out.includes(file)) {
    const last = [...out.matchAll(/^@import[^;]+;[^\n]*$/gm)].at(-1);
    out = last
      ? `${out.slice(0, last.index + last[0].length)}\n${line}${out.slice(last.index + last[0].length)}`
      : `${line}\n${out}`;
  }
  return { css: out, old, gone: gone.map((v) => v.name) };
}
