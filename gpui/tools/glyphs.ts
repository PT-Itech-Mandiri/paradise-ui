// glyphs.ts [check]: writes src/parts/glyph_paths.rs from registry/paradise/lib/glyphs.ts, so an icon is drawn once.
// `check` only compares, and fails when the file is old. Run it with `node gpui/tools/glyphs.ts`.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import * as glyphs from "../../registry/paradise/lib/glyphs.ts";

const OUT = resolve(import.meta.dirname, "../src/parts/glyph_paths.rs");
const svg = (d: string, paint: string) =>
  `br#"<svg xmlns="http://www.w3.org/2000/svg" viewBox="-52 -52 104 104" ${paint}><path fill-rule="evenodd" d="${d}"/></svg>"#`;
const FILLED = `fill="black"`;
const OUTLINE = `fill="none" stroke="black" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"`;

const all = Object.entries(glyphs).map(
  ([id, g]) => [id.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toUpperCase(), g] as const,
);
const rust = `// Written by gpui/tools/glyphs.ts from registry/paradise/lib/glyphs.ts. Never change it by hand.
use super::GlyphPaths;

${all
  .map(
    ([name, g]) =>
      `pub const ${name}: GlyphPaths = GlyphPaths {\n    name: ${JSON.stringify(g.name)},\n    filled: ${svg(g.filled, FILLED)},\n    outline: ${svg(g.outline, OUTLINE)},\n};`,
  )
  .join("\n")}
/// Every icon, in the order of the web.
pub const ALL: [GlyphPaths; ${all.length}] = [
${all.map(([name]) => `    ${name},`).join("\n")}
];
`;
if (process.argv[2] === "check") {
  if (readFileSync(OUT, "utf8") !== rust) {
    console.error("src/parts/glyph_paths.rs is old: node gpui/tools/glyphs.ts");
    process.exit(1);
  }
} else {
  writeFileSync(OUT, rust);
}
