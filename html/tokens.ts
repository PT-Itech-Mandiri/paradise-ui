/** Reads ui/tokens/paradise.tokens.json: every value of ours comes from that file, and none is typed here. */
import { readFileSync } from "node:fs";
import { join } from "node:path";

const OURS = "com.paradiseperkasa.ui";
type Vars = Record<string, string>;
type Colour = { hex: string; alpha?: number };
type Size = { value: number; unit: string };
type Token = { $type: string; $value: Colour | Size | string[] };
type File = {
  $extensions: Record<string, { version: string; first: { style: string; accent: string } }>;
  font: Record<string, Token & { $extensions: Record<string, { npm: string; licence: string }> }>;
  accent: Record<string, Record<"light" | "dark", Record<string, Token>>>;
  density: Record<string, Record<string, Token>>;
  style: Record<
    string,
    { $extensions: Record<string, { name: string; css: { light: Vars; dark: Vars } }> }
  >;
};
const file = JSON.parse(
  readFileSync(join(import.meta.dirname, "../tokens/paradise.tokens.json"), "utf8"),
) as File;
const ours = <T>(o: { $extensions: Record<string, T> }): T => {
  const found = o.$extensions[OURS];
  if (!found) throw new Error(`paradise.tokens.json has no ${OURS} where one was expected`);
  return found;
};
const text = (name: string, t: Token): string => {
  const v = t.$value;
  if (Array.isArray(v)) return v.map((f) => (/[^\w-]/.test(f) ? `"${f}"` : f)).join(", ");
  if ("hex" in v && (v.alpha ?? 1) === 1) return v.hex;
  if ("unit" in v) return `${v.value}${v.unit}`;
  throw new Error(`${name} has a value this tool does not know: ${JSON.stringify(v)}`);
};
const vars = (group: Record<string, Token>): Vars =>
  Object.fromEntries(
    Object.entries(group)
      .filter(([k]) => !k.startsWith("$"))
      .map(([k, t]) => [k, text(k, t)]),
  );

export const FIRST = ours(file).first;
export const STYLES = Object.entries(file.style).map(([id, s]) => ({ id, ...ours(s) }));
export const ACCENTS = Object.entries(file.accent).map(([id, a]) => ({
  id,
  light: vars(a.light),
  dark: vars(a.dark),
}));
export const DENSITIES = Object.entries(file.density).map(([id, d]) => ({ id, vars: vars(d) }));
export const FONTS = Object.entries(file.font).map(([id, f]) => ({
  id,
  family: text(id, f),
  npm: ours(f).npm,
}));
