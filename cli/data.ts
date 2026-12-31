import { readFileSync } from "node:fs";

/** What `tools/cli.ts` packs beside the code: the parts, the styles and the words, all read from the library itself. */
export type Vars = Record<string, string>;
export type Part = {
  title: string;
  about: string;
  group: string;
  /** Packages from npm, as `name@range`. */
  npm: string[];
  /** Other parts it needs. */
  needs: string[];
  /** `to` starts with ui/, lib/, hooks/ or components/. The text imports from `@/registry/paradise/`. */
  files: { to: string; text: string }[];
  exports: string[];
  /** Allowed words of a choice such as `variant`, read from the source. */
  choices: Record<string, string[]>;
  props?: readonly (readonly [name: string, type: string, standard: string, note: string])[];
  base?: string;
};
export type Style = {
  id: string;
  name: string;
  about: string;
  density: string;
  light: Vars;
  dark: Vars;
};
export type Data = {
  version: string;
  /** Changes with every change of the tool or of a part. */
  hash: string;
  address: string;
  itemUrl: string;
  namespace: string;
  groups: Record<string, string>;
  styles: Style[];
  accents: { id: string; light: Vars; dark: Vars }[];
  densities: { id: string; vars: Vars }[];
  /** Tailwind names and what they read: `color-primary` is `var(--primary)`. */
  theme: Vars;
  /** A class for each role of text, as CSS. */
  utilities: string;
  /** Movements the parts name, and less of them for who asked for that, as CSS. */
  motion: string;
  /** Packages the theme needs, with their range. */
  fonts: Vars;
  /** Ranges for a new app. */
  versions: Vars;
  /** Tailwind's own colours as hex: `red-500`. */
  palette: Vars;
  parts: Record<string, Part>;
  /** One example of each, as in the showcase. */
  examples: Vars;
};
export type Look = {
  style: string;
  accent: string;
  density: string | null;
  mode: "light" | "dark";
};
export const FIRST: Look = { style: "lobby", accent: "red", density: null, mode: "light" };

export const load = (): Data =>
  JSON.parse(
    readFileSync(process.env.PARADISE_DATA ?? new URL("./data.json", import.meta.url), "utf8"),
  ) as Data;

/** Stops with words a person can act on, and no stack. */
export class Stop extends Error {}
