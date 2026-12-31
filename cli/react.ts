import type { Look } from "./data.ts";
import { Stop } from "./data.ts";
import { init } from "./migrate.ts";
import { add, type Added, fit, target } from "./parts.ts";
import { json, project } from "./project.ts";
import { type Context, filesOf, wordsOf } from "./starter.ts";

/** The parts of the example. The rest comes with `add`. */
export const EXAMPLE = [
  "theme-switch",
  "sidebar",
  "top-bar",
  "button",
  "icon-button",
  "badge",
  "card",
  "data-table",
  "dialog",
  "empty",
  "field",
  "form",
  "input",
  "input-group",
  "number-field",
  "segmented-control",
  "select",
  "toast",
  "tooltip",
];
/** The way of every React framework: paradise.css beside the CSS file with Tailwind, components.json and the core. */
export function setupReact(c: Context) {
  const r = init(project(c.root, c.changes), c.data, c.asked as Partial<Look>, c.changes);
  c.need(...r.npm);
  return r;
}
export function addReact(
  c: Context,
  names: string[],
  o: { take?: ReadonlySet<string>; aside?: boolean } = {},
): Added {
  const r = add(project(c.root, c.changes), c.data, names, c.changes, o);
  c.need(...r.npm);
  return r;
}
/** Copies files as this project writes its imports. Those in components/, lib/ and hooks/ go where its aliases lead. */
export function copyReact(c: Context, from: string, to?: string) {
  const p = project(c.root, c.changes);
  for (const [f, text] of filesOf(from, wordsOf(c)))
    c.put(to === undefined ? target(p, f) : to + f, typeof text === "string" ? fit(p, text) : text);
}
/** The two pages, their frame and the parts they are made of, a README and what a coding agent has to know. */
export function exampleReact(c: Context, o: { aside?: boolean } = {}) {
  addReact(c, EXAMPLE, o);
  copyReact(c, "react/files");
}
/** The README of the framework gives way to ours. Its AGENTS.md stays, with our part after it. */
export function words(c: Context, where: Record<string, string>) {
  const more = { ...wordsOf(c), ...where, framework: c.fw.name, docs: c.fw.docs };
  const text = filesOf("react/words", more);
  // pnpm runs the scripts of a package only when it is named, and stops at one that is not.
  if (c.pm === "pnpm" && !c.has("pnpm-workspace.yaml"))
    c.put("pnpm-workspace.yaml", text.get("pnpm-workspace.yaml") ?? "");
  c.put("README.md", text.get("README.md") ?? "");
  const own = text.get("AGENTS.md") ?? "";
  c.put("AGENTS.md", c.has("AGENTS.md") ? `${c.read("AGENTS.md").trimEnd()}\n\n${own}` : own);
}
/** Tailwind and `@/` for a Vite config, which create-vite leaves out. */
export function tailwindVite(c: Context, config = "vite.config.ts") {
  c.need(
    `@tailwindcss/vite@${c.data.versions["@tailwindcss/vite"]}`,
    `tailwindcss@${c.data.versions.tailwindcss}`,
  );
  c.edit(config, (t) =>
    /@tailwindcss\/vite/.test(t)
      ? t
      : `import tailwindcss from "@tailwindcss/vite";\n${t.replace(/\breact\(\)/, "react(), tailwindcss()")}`,
  );
  if (!/tailwindcss\(\)/.test(c.read(config)))
    throw new Stop(`There is no place for Tailwind in ${config} of ${c.fw.name}.`);
  // Vite reads the paths of tsconfig by itself, so "@/" stands in one place only.
  c.edit(config, (t) => t.replace(/defineConfig\(\{\n/, "$&  resolve: { tsconfigPaths: true },\n"));
}
/** Puts `@/` into a tsconfig and keeps its comments. */
export function paths(c: Context, file: string, to: string) {
  if (json(c.read(file)).compilerOptions) {
    c.edit(file, (t) =>
      t.replace(/"compilerOptions"\s*:\s*\{/, `$&\n    "paths": { "@/*": ["${to}/*"] },`),
    );
  } else
    c.edit(file, (t) =>
      t.replace(/\{/, `{\n  "compilerOptions": { "paths": { "@/*": ["${to}/*"] } },`),
    );
}
