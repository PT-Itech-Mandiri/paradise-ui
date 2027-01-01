// art.mjs: our own icons as code for the registry, drawn by the brand repo's painters (needs its node_modules)
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { open } from "../../tools/lib.mjs";

const ROOT = resolve(import.meta.dirname, "../..");
const LIB = resolve(ROOT, "ui/registry/paradise/lib");
const OUT = resolve(ROOT, "out/ui/art");
mkdirSync(OUT, { recursive: true });
writeFileSync(
  resolve(ROOT, "out/uiart.ts"),
  `import "../src/pack";
Object.assign(window, { icons: async () => (await (window as any).glyphFiles()).map(({ png, ...o }: any) => o) });`,
);
const { p, b } = await open("out/uiart.ts");
const less = (svg) => svg.replace(/(\d+\.\d)\d+/g, "$1");
// People install these: the mark of the house and the characters stay out.
const OURS = ["mark", "pipo", "flo", "flavo"];
const icons = (await p.evaluate(() => icons())).filter((i) => !OURS.includes(i.id));
const word = (id) => (["map", "switch", "delete", "import", "in"].includes(id) ? `${id}Icon` : id);
const text = [
  "/** The Paradise icons: what we sell, and what an office and a yard need. Two drawings each, on a grid of 104 from -52. Written by tools/art.mjs. */",
  "export type GlyphPaths = { name: string; filled: string; outline: string };",
  ...icons.map(
    (i) =>
      `export const ${word(i.id)}: GlyphPaths = ${JSON.stringify({ name: i.name ?? i.label ?? i.id, filled: less((i.small ?? i).filled), outline: less((i.small ?? i).outline) })};`,
  ),
];
for (const to of [LIB, OUT]) writeFileSync(resolve(to, "glyphs.ts"), `${text.join("\n")}\n`);
console.log(icons.length, "icons", Object.keys(icons[0]), text.join("").length);
await b.close();
