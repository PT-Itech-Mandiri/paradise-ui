// build.ts: Paradise UI without React, in dist/html: paradise.css, paradise.js and the letters. Every value comes from
// tokens/paradise.tokens.json, as in every other version; html/src holds only what a part does with them. PARADISE_HTML is
// another folder to write to, as for the public site.
import {
  copyFileSync,
  cpSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { type ComponentType, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { minify, transformWithOxc } from "vite";
import { ICONS } from "./icons.ts";
import { ACCENTS, DENSITIES, FIRST, FONTS, STYLES } from "./tokens.ts";

const HERE = import.meta.dirname;
const OUT = resolve(process.env.PARADISE_HTML ?? join(HERE, "../dist/html"));
const need = createRequire(import.meta.url);
const pkg = JSON.parse(readFileSync(join(HERE, "../package.json"), "utf8")) as { version: string };

const block = (selector: string, vars: Record<string, string>) =>
  `${selector} {\n${Object.entries(vars)
    .map(([k, v]) => `  ${k === "color-scheme" ? k : `--${k}`}: ${v};`)
    .join("\n")}\n}\n`;
/** Dark on <html> itself, or on something round it. */
const dark = (attr: string) => `.dark${attr}, .dark ${attr}`;
function values() {
  const first = STYLES.find((s) => s.id === FIRST.style);
  if (!first) throw new Error(`There is no style ${FIRST.style}`);
  const letters = Object.fromEntries(FONTS.map((f) => [`font-${f.id}`, f.family]));
  // What is the same in every style stands once. It says [data-style] as well, so a style on a part of the page counts anew with
  // the values of that part.
  const same = (mode: "light" | "dark") =>
    Object.fromEntries(
      Object.entries(first.css[mode]).filter(([k, v]) => STYLES.every((s) => s.css[mode][k] === v)),
    );
  const own = (css: Record<string, string>, rest: Record<string, string>) =>
    Object.fromEntries(Object.entries(css).filter(([k]) => !(k in rest)));
  const [light, night] = [same("light"), same("dark")];
  return [
    block(":root", { "color-scheme": "light", ...letters }),
    block(".dark", { "color-scheme": "dark" }),
    block(":root, [data-style]", light),
    block(":root", own(first.css.light, light)),
    block(`.dark, ${dark("[data-style]")}`, night),
    block(".dark", own(first.css.dark, night)),
    ...STYLES.flatMap(({ id, css }) => [
      block(`[data-style="${id}"]`, own(css.light, light)),
      block(dark(`[data-style="${id}"]`), own(css.dark, night)),
    ]),
    ...ACCENTS.flatMap((a) => [
      block(`[data-accent="${a.id}"]`, a.light),
      block(dark(`[data-accent="${a.id}"]`), a.dark),
    ]),
    ...DENSITIES.map((d) => block(`[data-density="${d.id}"]`, d.vars)),
  ].join("");
}
type Node = readonly [tag: string, attributes: Record<string, string>];
const tabler = dirname(need.resolve("@tabler/icons-react/package.json"));
async function drawing(name: string): Promise<string> {
  const file = `Icon${name.replaceAll(/(^|-)(\w)/g, (_, _d, c: string) => c.toUpperCase())}.mjs`;
  const { __iconNode } = (await import(join(tabler, "dist/esm/icons", file))) as {
    __iconNode: readonly Node[];
  };
  return __iconNode
    .map(([tag, a]) => {
      const text = Object.entries(a).map(([k, v]) => (k === "key" ? "" : ` ${k}='${v}'`));
      return `<${tag}${text.join("")}/>`;
    })
    .join("");
}
const picture = (inside: string, stroke = 2, colour = "#000", fill = "none") =>
  `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='${fill}' stroke='${colour}' stroke-width='${stroke}' stroke-linecap='round' stroke-linejoin='round'>${inside}</svg>`
    .replaceAll("#", "%23")
    .replaceAll("<", "%3C")
    .replaceAll(">", "%3E")}")`;

async function icons() {
  const vars: Record<string, string> = {};
  for (const n of ICONS)
    vars[`pd-i-${n}`] = n.endsWith("-filled")
      ? picture(await drawing(n), 0, "#000", "#000")
      : picture(await drawing(n));
  vars["pd-i-tick"] = picture(await drawing("check"), 2.6);
  vars["pd-i-tick-small"] = picture(await drawing("check"), 3.2);
  vars["pd-i-minus-small"] = picture(await drawing("minus"), 3.2);
  vars["pd-i-cloud-upload-thin"] = picture(await drawing("cloud-upload"), 1.6);
  // A background can't take the colour of the text, so a closed <select> in an older browser has one for light and dark.
  const arrows = await drawing("selector");
  vars["pd-i-select-field"] = picture(arrows, 2, "#5B616B");
  const dark = { "pd-i-select-field": picture(arrows, 2, "#B4BAC3") };
  return [
    block(":root", vars),
    block(".dark", dark),
    ...ICONS.map((n) => `.pd-icon[data-icon="${n}"] {\n  --pd-i: var(--pd-i-${n});\n}\n`),
    `.pd-icon[data-icon="mode"] {\n  --pd-i: var(--pd-i-moon);\n  .dark & {\n    --pd-i: var(--pd-i-sun);\n  }\n}\n`,
  ].join("");
}
/** The letters lie beside the stylesheet, so no page asks another server for them. A browser takes only what a page shows. */
function fonts() {
  mkdirSync(join(OUT, "fonts"), { recursive: true });
  return FONTS.map(({ npm }) => {
    const from = dirname(need.resolve(`${npm}/package.json`));
    copyFileSync(join(from, "LICENSE"), join(OUT, `fonts/OFL-${npm.split("/").at(-1)}.txt`));
    return readFileSync(join(from, "index.css"), "utf8")
      .replaceAll(/url\(\.\/files\/([\w.-]+)\)/g, (_, f: string) => {
        copyFileSync(join(from, "files", f), join(OUT, "fonts", f));
        return `url("fonts/${f}")`;
      })
      .trim();
  }).join("\n");
}
/** The line drawings of an empty page, from the React part: <svg> to stand in a page, where it takes the colours of the theme. */
async function drawings() {
  const source = readFileSync(join(HERE, "../registry/paradise/ui/empty.tsx"), "utf8");
  const { code } = await transformWithOxc(source, "empty.tsx", { jsx: { runtime: "automatic" } });
  // Beside the packages it needs.
  const file = join(HERE, `../.build/empty-${process.pid}.mjs`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, code);
  const { Drawing } = (await import(file)) as { Drawing: ComponentType<{ of: string }> };
  rmSync(file);
  mkdirSync(join(OUT, "drawings"), { recursive: true });
  const names = [...source.matchAll(/^ {2}(\w+): \{\n {4}box:/gm)].map((m) => m[1] ?? "");
  for (const of of names)
    writeFileSync(
      join(OUT, `drawings/${of}.svg`),
      `${renderToStaticMarkup(createElement(Drawing, { of }))
        .replace(/ data-slot="\w+"/, "")
        .replace(/ class="[^"]*"/, ' class="pd-drawing"')
        .replaceAll(/<(\w+)([^>]*)><\/\1>/g, "<$1$2/>")}\n`,
    );
  return names;
}
/** The screens, ready to open. As written they lie one folder beside paradise/, here they lie inside it. */
function screens() {
  const from = join(HERE, "screens");
  mkdirSync(join(OUT, "screens"), { recursive: true });
  for (const f of readdirSync(from).filter((f) => /\.(html|css|js)$/.test(f)))
    writeFileSync(
      join(OUT, "screens", f),
      readFileSync(join(from, f), "utf8").replaceAll('="../paradise/', '="../'),
    );
}
/** What comes ready as plain HTML in docs/, for PHP and Blade and for who wants a file. */
function loaders() {
  cpSync(join(HERE, "../docs/loaders"), join(OUT, "loaders"), { recursive: true });
  // The whole loading screens, which tools/loading.ts writes beside the React ones.
  mkdirSync(join(OUT, "loading"), { recursive: true });
  const blocks = join(HERE, "../registry/paradise/blocks");
  for (const id of readdirSync(blocks).filter((d) => d.startsWith("loading-")))
    copyFileSync(join(blocks, id, `${id}.html`), join(OUT, `loading/${id.slice(8)}.html`));
}
const part = (f: string) => readFileSync(join(HERE, "src", f), "utf8").trim();
const ORDER = ["popup.css"];
const parts = readdirSync(join(HERE, "src/parts")).sort(
  (a, b) => ORDER.indexOf(b) - ORDER.indexOf(a) || (a < b ? -1 : 1),
);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
await drawings();
loaders();
screens();
const head = `/*! Paradise UI ${pkg.version} without React: https://ui.paradiseperkasa.com. Icons: Tabler, MIT. Letters: Archivo, Plus Jakarta Sans, Geist Mono and Newsreader, SIL OFL 1.1. */`;
const css = [
  head,
  "/* Load it before Tailwind or your own rules. Theirs win, whatever they look like. */",
  "@layer theme, base, paradise, components, utilities;",
  fonts(),
  "@layer paradise {",
  "/* Values. The usual style is Lobby; data-style, data-accent and data-density on <html> choose another. */",
  values(),
  await icons(),
  part("base.css"),
  ...parts.map((f) => part(`parts/${f}`)),
  "}",
].join("\n");
// A browser that does not know one selector of a list throws the whole rule away. These three are young, so outside @supports
// they never share a list with what every browser has to show.
for (const [, before, list] of css
  .replaceAll(/\/\*[^]*?\*\//g, "")
  .replaceAll(
    /@supports \(appearance: base-select\) ?\{(?:[^{}]|\{(?:[^{}]|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\})*\})*\}/g,
    "",
  )
  .matchAll(/([{};]|^)([^{};]*::(?:picker|checkmark)[^{};]*)\{/g))
  if (list?.includes(",") && list.split(",").some((s) => !/::(picker|checkmark)/.test(s)))
    throw new Error(`Old browsers drop this whole rule: ${before}${list}`);
writeFileSync(join(OUT, "paradise.css"), `${css}\n`);
// The core, with each file of src/js in a block of its own where it says @modules: one scope for the helpers, none for names.
const modules = readdirSync(join(HERE, "src/js"))
  .sort()
  .map((f) => `  // ==== ${f}\n  {\n${part(`js/${f}`)}\n  }`)
  .join("\n");
const js = `${head}\n${part("paradise.js").replace("  // @modules", () => modules)}\n`;
writeFileSync(join(OUT, "paradise.js"), js);
copyFileSync(join(HERE, "src/paradise.d.ts"), join(OUT, "paradise.d.ts"));
// ---- The showpieces and the moving controls, in files of their own: a page without them pays nothing
const PLAY = join(HERE, "src/play");
const ONLY = process.env.PLAY_ONLY;
const playFiles = (end: string) =>
  readdirSync(PLAY)
    // PLAY_ONLY=switches builds one file of them, for work on it.
    .filter((f) => f.endsWith(end) && (!ONLY || f === `00-base${end}` || f === `${ONLY}${end}`))
    .sort();
/**
 * A file of the React parts' library as plain script, so springs, sounds and drawings are written once. Its hooks are for
 * React and stay behind.
 */
async function lib(name: string): Promise<string> {
  let text = readFileSync(join(HERE, `../registry/paradise/lib/${name}.ts`), "utf8");
  // The drawings are 150 KB of paths. Only those another of these files takes come along.
  if (name === "glyphs") {
    const taken = LIBS.flatMap((other) => {
      const from = readFileSync(join(HERE, `../registry/paradise/lib/${other}.ts`), "utf8");
      return /import \{([^}]*)\} from "[^"]*\/glyphs"/.exec(from)?.[1]?.split(",") ?? [];
    }).map((n) => n.trim());
    text = [...text.matchAll(/^export const (\w+): GlyphPaths = \{[^]*?^\};\n/gm)]
      .filter((m) => taken.includes(m[1] ?? ""))
      .map((m) => m[0])
      .join("");
  }
  const source = text
    .replaceAll(/^(?:\/\*\*(?:(?!\*\/)[^])*\*\/\n)?export function use[A-Z][^]*?^\}\n/gm, "")
    .replaceAll(/^import [^;]*;\n/gm, "")
    .replace(/^"use client";\n/, "");
  const { code } = await transformWithOxc(source, `${name}.ts`, {});
  const out = [...code.matchAll(/^export (?:async )?(?:const|function|class|let) (\w+)/gm)].map(
    (m) => m[1],
  );
  const body = code.replaceAll(/^export \{[^}]*\};?\n?/gm, "").replaceAll(/^export /gm, "");
  return `  const { ${out.join(", ")} } = (() => {\n${body.trim()}\n    return { ${out.join(", ")} };\n  })();`;
}
const playParts = playFiles(".js").filter((f) => f !== "00-base.js");
const playSource = playParts.map((f) => readFileSync(join(PLAY, f), "utf8")).join("\n");
const asked = [...playSource.matchAll(/^\/\/ @lib +(.+)$/gm)].flatMap((m) =>
  (m[1] ?? "").split(/ +/),
);
// The order matters: each may use what stands before it.
const LIBS = [...new Set(["spring", "springs", "sound", ...asked])];
const playModules = playParts
  .map((f) => `  // ==== ${f}\n  {\n${readFileSync(join(PLAY, f), "utf8").trim()}\n  }`)
  .join("\n");
const libs = (await Promise.all(LIBS.map(lib))).join("\n");
const playJs = `${head}\n${readFileSync(join(PLAY, "00-base.js"), "utf8")
  .trim()
  .replace("  // @libs", () => libs)
  .replace("  // @modules", () => playModules)}\n`;
const playStyle = playFiles(".css")
  .map((f) => readFileSync(join(PLAY, f), "utf8").trim())
  .join("\n");
// Pictures only these need: `/* @icons name name */` in a file of src/play.
const playIcons = [
  ...new Set(
    [...playStyle.matchAll(/\/\* @icons +([\w -]+?) *\*\//g)].flatMap((m) =>
      (m[1] ?? "").split(/ +/),
    ),
  ),
].filter((n) => !(ICONS as readonly string[]).includes(n));
const playVars: Record<string, string> = {};
for (const n of playIcons) playVars[`pd-i-${n}`] = picture(await drawing(n));
const playCss = [
  head,
  "/* The showpieces and moving controls. Load it after paradise.css. */",
  "@layer paradise {",
  playIcons.length ? block(":root", playVars) : "",
  ...playIcons.map((n) => `.pd-icon[data-icon="${n}"] {\n  --pd-i: var(--pd-i-${n});\n}`),
  playStyle,
  "}",
].join("\n");
writeFileSync(join(OUT, "paradise-play.css"), `${playCss}\n`);
writeFileSync(join(OUT, "paradise-play.js"), playJs);

// ---- The same, small. Lightning CSS and Oxc both come with Vite.
const { transform } = createRequire(need.resolve("vite/package.json"))("lightningcss") as {
  transform: (o: { filename: string; code: Buffer; minify: boolean }) => { code: Uint8Array };
};
const small: Record<string, string> = {};
for (const [name, text] of [
  ["paradise.css", css],
  ["paradise-play.css", playCss],
] as const)
  small[name] = `${head}\n${Buffer.from(
    transform({ filename: name, code: Buffer.from(text), minify: true }).code,
  ).toString()}\n`;
for (const [name, text] of [
  ["paradise.js", js],
  ["paradise-play.js", playJs],
] as const) {
  const { code, errors } = await minify(name, text);
  if (errors.length) throw new Error(`${name}: ${errors[0]?.message}`);
  small[name] = `${head}\n${code.trim()}\n`;
}
for (const [name, text] of Object.entries(small))
  writeFileSync(join(OUT, name.replace(".", ".min.")), text);

const size = (s: string) =>
  `${(s.length / 1024).toFixed(1)} KB, ${(gzipSync(s).length / 1024).toFixed(1)} KB sent`;
for (const [name, text] of [
  ["paradise.css", css],
  ["paradise.js", js],
  ["paradise-play.css", playCss],
  ["paradise-play.js", playJs],
] as const)
  console.log(`${name} ${size(text)}; .min ${size(small[name] ?? "")}`);
