import { frameworkOf } from "./frameworks.ts";
import type { Changes } from "./parts.ts";
import { json, project, type Project } from "./project.ts";

/** Adds `@/` to the options of a tsconfig. */
export const withPath = (text: string, to: string) =>
  json(text).compilerOptions
    ? text.replace(/"compilerOptions"\s*:\s*\{/, `$&\n    "paths": { "@/*": ["${to}/*"] },`)
    : text.replace(/\{/, `{\n  "compilerOptions": { "paths": { "@/*": ["${to}/*"] } },`);
/**
 * `@/` for a project of Vite or Astro that has none, since their own commands leave it out. The files are noted in `c`, and what
 * comes back is the project that knows the path. Where something of the kind stands there already, or the files look different,
 * nothing is touched and `ready` says what is missing.
 */
export function pathed(p: Project, c: Changes = new Map(), done: string[] = []): Project {
  const at = project(p.root, c);
  const id = frameworkOf(at.deps, at.has)?.id ?? "";
  if (at.alias || !["vite", "viteplus", "astro"].includes(id) || !at.has("src")) return p;
  const files = ["tsconfig.json", "tsconfig.app.json"].filter(at.has);
  const free = (f: string) => {
    const o = json(at.read(f)).compilerOptions as Record<string, unknown> | undefined;
    return !o?.paths && !o?.baseUrl;
  };
  if (!files.length || !files.every(free)) return p;
  const changed = [...files];
  if (id !== "astro") {
    const name = ["vite.config.ts", "vite.config.mts", "vite.config.js"].find(at.has);
    const start = /defineConfig\(\{[ \t]*\n/;
    const text = name ? at.read(name) : "";
    if (!name || !start.test(text) || /\bresolve\s*:/.test(text)) return p;
    // Vite reads the paths of tsconfig from 8 on.
    const old = Number(/\d+/.exec(at.deps.vite ?? "")?.[0] ?? 8) < 8;
    c.set(
      name,
      old
        ? `import { fileURLToPath } from "node:url";\n${text.replace(start, '$&  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },\n')}`
        : text.replace(start, "$&  resolve: { tsconfigPaths: true },\n"),
    );
    changed.push(name);
  }
  for (const f of files) c.set(f, withPath(at.read(f), "./src"));
  done.push(`the path "@/" leads to src now, in ${changed.join(", ")}`);
  const { alias, paths } = project(p.root, c);
  return { ...p, alias, paths };
}
