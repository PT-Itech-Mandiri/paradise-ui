// demos.mts [check]: writes demos/index.ts, the list of the examples, from the files in demos/ and the words in docs/items.ts.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { PARTS } from "../docs/items.ts";

const DIR = resolve(import.meta.dirname, "../demos");
const there = new Set(
  readdirSync(DIR)
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => f.replace(/\.tsx$/, "")),
);
const names = Object.keys(PARTS);
const lost = [...names.filter((n) => !there.has(n)), ...[...there].filter((n) => !(n in PARTS))];
if (lost.length) throw new Error(`No example, or no words in items.ts: ${lost.join(", ")}`);
const camel = (n: string) => `${n.replaceAll(/-(\w)/g, (_, c: string) => c.toUpperCase())}Demo`;
const text = `import type { ComponentType } from "react";
${names
  .toSorted()
  .map((n) => `import ${camel(n)} from "./${n}";`)
  .join("\n")}

/** The example of each part, by the name of its file. Written by tools/demos.mts. */
export const DEMOS: Record<string, ComponentType> = {
${names.map((n) => `  ${/-/.test(n) ? `"${n}"` : n}: ${camel(n)},`).join("\n")}
};
`;
const file = join(DIR, "index.ts");
if (process.argv[2] === "check") {
  if (readFileSync(file, "utf8") !== text) {
    console.log("demos/index.ts is older than the examples. Run node tools/demos.mts");
    process.exit(1);
  }
} else writeFileSync(file, text);
