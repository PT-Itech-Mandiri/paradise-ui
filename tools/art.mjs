// art.mjs: Pipo's poses and our own icons as code for the registry, drawn by the brand repo's painters (needs its node_modules)
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { open } from "../../tools/lib.mjs";

const ROOT = resolve(import.meta.dirname, "../..");
const LIB = resolve(ROOT, "ui/registry/paradise/lib");
const OUT = resolve(ROOT, "out/ui/art");
mkdirSync(OUT, { recursive: true });
writeFileSync(
  resolve(ROOT, "out/uiart.ts"),
  `import { toSvg } from "../src/svgctx"; import { pose } from "../src/poses"; import "../src/pack";
Object.assign(window, { art: (who: any, id: any, x: number, y: number, w: number, h: number) => toSvg(w, h, (c) => pose(c, who, id, 300, 610, 520), x, y), icons: async () => (await (window as any).glyphFiles()).map(({ png, ...o }: any) => o) });`,
);
const { p, b } = await open("out/uiart.ts");
const POSES = {
  wave: "Says hello",
  think: "Looks for something and finds nothing",
  cheer: "All done",
  coffee: "Nothing to do for now",
  sleep: "Nobody has written",
  sit: "Sits on the edge of something",
  carry: "On its way",
  reject: "Something went wrong",
};
/** Pipo wears the mark of the house on the helmet. What people install gets the end of a pipe there. */
const MARK = /M-1\.5 -0\.7L0 -1\.3L1\.5 -0\.7[^"]*/g;
const PIPE_END =
  "M-1.3 0A1.3 1.3 0 1 0 1.3 0A1.3 1.3 0 1 0 -1.3 0ZM-0.7 0A0.7 0.7 0 1 0 0.7 0A0.7 0.7 0 1 0 -0.7 0Z";
const less = (svg) =>
  svg
    .replace(/(\d+\.\d)\d+/g, "$1")
    .replace(/ width="600" height="640"/, "")
    .replace(MARK, PIPE_END)
    // A gleam on the helmet that the rounding above has made invisible. Nothing here shines.
    .replace(/<path [^>]*fill-opacity="0\.0"[^>]*\/>/g, "");
const lines = [
  "/** Pipo as SVG text, one constant a pose, so a bundle holds only those it uses. Written by tools/art.mjs. */",
];
for (const [id, about] of Object.entries(POSES))
  lines.push(
    `/** ${about}. */\nexport const ${id} =\n  ${JSON.stringify(less(await p.evaluate((i) => art("pipo", i, 0, 0, 600, 640), id)))};`,
  );
for (const to of [LIB, OUT]) writeFileSync(resolve(to, "pipo-poses.ts"), `${lines.join("\n")}\n`);
const MASCOT_POSES = ["wave", "think", "cheer", "coffee", "sleep", "reject"];
const mascotLines = [
  "/** Pipo, Flo and Flavo poses as SVG text for empty states and lobby art. Written by tools/art.mjs. */",
  'export type MascotName = "pipo" | "flo" | "flavo";',
  `export type MascotPoseId = ${MASCOT_POSES.map((m) => JSON.stringify(m)).join(" | ")};`,
  "export const MASCOT_POSES: Record<MascotName, Record<MascotPoseId, string>> = {",
];
for (const who of ["pipo", "flo", "flavo"]) {
  mascotLines.push(`  ${who}: {`);
  for (const id of MASCOT_POSES) {
    const svg = less(await p.evaluate(([w, i]) => art(w, i, 0, 0, 600, 640), [who, id]));
    mascotLines.push(`    ${id}: ${JSON.stringify(svg)},`);
  }
  mascotLines.push("  },");
}
mascotLines.push("};");
for (const to of [LIB, OUT])
  writeFileSync(resolve(to, "mascot-poses.ts"), `${mascotLines.join("\n")}\n`);
// The mark of the house stays out: people install these.
const icons = (await p.evaluate(() => icons())).filter((i) => i.id !== "mark");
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
console.log(
  icons.length,
  "icons",
  Object.keys(icons[0]),
  lines.join("").length,
  text.join("").length,
);
await b.close();
