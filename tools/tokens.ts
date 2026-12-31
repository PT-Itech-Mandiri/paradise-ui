// tokens.ts [check]: writes tokens/paradise.tokens.json from themes/. `check` only compares, and fails when the file is old.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tokens, write } from "../themes/tokens.ts";

const ROOT = resolve(import.meta.dirname, "..");
const FILE = join(ROOT, "tokens/paradise.tokens.json");
const { version } = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as {
  version: string;
};
const text = `${write(tokens(version) as Parameters<typeof write>[0])}\n`;
if (process.argv[2] === "check") {
  if (readFileSync(FILE, "utf8") !== text) {
    console.error("tokens/paradise.tokens.json is old: run node tools/tokens.ts");
    process.exit(1);
  }
} else {
  mkdirSync(join(ROOT, "tokens"), { recursive: true });
  writeFileSync(FILE, text);
}
console.log(`tokens/paradise.tokens.json: ${Math.round(text.length / 1024)} KB`);
