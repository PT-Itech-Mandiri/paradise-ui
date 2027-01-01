import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { delimiter, dirname, join, posix, relative, resolve, sep } from "node:path";
import { Stop } from "./data.ts";
import { DLX, type Tool } from "./tools.ts";

/** JSON with comments and loose commas, as tsconfig has it. Strings such as "@/*" and "https://" stay whole. */
export function json(text: string): Record<string, unknown> {
  const clean = text
    .replace(/^\uFEFF/, "")
    .replaceAll(
      /("(?:[^"\\]|\\.)*")|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
      (_, s: string | undefined) => s ?? "",
    )
    .replaceAll(/("(?:[^"\\]|\\.)*")|,(?=\s*[}\]])/g, (_, s: string | undefined) => s ?? "");
  return JSON.parse(clean) as Record<string, unknown>;
}
const words = (o: unknown) => (o && typeof o === "object" ? (o as Record<string, string>) : {});

export type Project = {
  root: string;
  /** Path from the root with slashes, to text. Files that are not there throw. */
  read: (file: string) => string;
  has: (file: string) => boolean;
  deps: Record<string, string>;
  frame: "vite" | "next" | "other";
  react: number | null;
  /** The version of Tailwind, or null. */
  tailwind: number | null;
  css: string | null;
  /** From `@/components/ui` to `src/components/ui`. */
  alias: { ui: string; lib: string; hooks: string; components: string; utils: string } | null;
  /** `@/` and the folder it stands for. */
  paths: [prefix: string, folder: string][];
  components: Record<string, unknown> | null;
  /** What the commands are typed with: the manager of the project, or vp in front of it. */
  pm: Tool;
  git: boolean;
  typescript: boolean;
};
const onPath = (cmd: string) =>
  (process.env.PATH ?? "")
    .split(delimiter)
    .some((d) =>
      (process.platform === "win32" ? [`${cmd}.exe`, `${cmd}.cmd`] : [cmd]).some(
        (f) => d && existsSync(join(d, f)),
      ),
    );
/** Where no project says: who runs this command, if that is npm, yarn or bun, else vp, else pnpm. */
export function toolHere(): Tool {
  const agent = /^(npm|yarn|bun)\//.exec(process.env.npm_config_user_agent ?? "")?.[1];
  return (agent as Tool | undefined) ?? (onPath("vp") ? "vp" : "pnpm");
}
export function git(root: string, ...args: string[]) {
  return execFileSync("git", args, {
    cwd: root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 2 ** 28,
  }).replace(/\n$/, "");
}
export const quiet = (root: string, ...args: string[]) => {
  try {
    return git(root, ...args);
  } catch {
    return null;
  }
};
const SKIP =
  /(^|\/)(node_modules|dist|build|out|coverage|vendor|\.[\w-]+|__tests__|__mocks__|e2e|storybook-static)\/|\.min\.|\.d\.ts$|\.(test|spec|stories)\.|(^|\/)routeTree\.gen\./;
/** Files of the project's own code, by name. What git ignores is left out. */
export function files(root: string, more = false): string[] {
  const list = quiet(root, "ls-files", "-co", "--exclude-standard", "-z", "--", ".");
  const all: string[] = [];
  if (list !== null) all.push(...new Set(list.split("\0").filter(Boolean)));
  else {
    const walk = (dir: string) => {
      for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
        const path = posix.join(dir, e.name);
        if (e.isDirectory()) {
          if (!SKIP.test(`${path}/`)) walk(path);
        } else all.push(path);
      }
    };
    walk("");
  }
  return all
    .filter(
      (f) =>
        /\.(tsx|jsx|ts|js|mjs|css)$/.test(f) &&
        (more || !SKIP.test(f)) &&
        existsSync(join(root, f)),
    )
    .filter((f) => statSync(join(root, f)).size < 600_000)
    .sort();
}
const major = (range: string | undefined) => {
  const n = /(\d+)(?:\.|$|\s|-)/.exec(range ?? "")?.[1];
  return n ? Number(n) : null;
};
function installed(root: string, name: string) {
  for (let dir = root; ; dir = dirname(dir)) {
    try {
      const p = JSON.parse(readFileSync(join(dir, "node_modules", name, "package.json"), "utf8"));
      return major((p as { version: string }).version);
    } catch {
      if (dirname(dir) === dir) return null;
    }
  }
}
/** With `changes` it is the project as it will be once they are written. */
export function project(
  folder: string,
  changes?: ReadonlyMap<string, string | Uint8Array | null>,
): Project {
  const root = resolve(folder);
  const has = (f: string) =>
    changes?.has(f) ? changes.get(f) !== null : existsSync(join(root, f));
  const read = (f: string) => {
    const noted = changes?.get(f);
    return noted instanceof Uint8Array ? "" : (noted ?? readFileSync(join(root, f), "utf8"));
  };
  if (!has("package.json"))
    throw new Stop(
      `${root} has no package.json. Go into the folder of the app, or name it: paradise-ui <command> <folder>.`,
    );
  const pkg = json(read("package.json"));
  const deps = {
    ...words(pkg.peerDependencies),
    ...words(pkg.devDependencies),
    ...words(pkg.dependencies),
  };
  const isGit = quiet(root, "rev-parse", "--is-inside-work-tree") === "true";
  const components = has("components.json") ? json(read("components.json")) : null;

  // Where `@/` leads: from tsconfig, also through its references.
  const paths: [string, string][] = [];
  for (const f of ["tsconfig.json", "tsconfig.app.json", "jsconfig.json"]) {
    if (!has(f)) continue;
    const o = (json(read(f)).compilerOptions ?? {}) as {
      baseUrl?: string;
      paths?: Record<string, string[]>;
    };
    for (const [k, [to] = []] of Object.entries(o.paths ?? {}))
      if (k.endsWith("/*") && to?.endsWith("/*") && !paths.some(([p]) => p === k.slice(0, -1)))
        paths.push([
          k.slice(0, -1),
          posix.normalize(posix.join(o.baseUrl ?? ".", to.slice(0, -1))),
        ]);
  }
  const first = paths.find(([p]) => p === "@/") ?? paths.find(([p]) => /^[@~#]/.test(p));
  const said = words(components?.aliases);
  const at = said.components ?? (first ? `${first[0]}components` : null);
  const lib = said.lib ?? (first ? `${first[0]}lib` : null);
  const alias =
    at && lib && paths.length
      ? {
          components: at,
          ui: said.ui ?? `${at}/ui`,
          lib,
          utils: said.utils ?? `${lib}/utils`,
          hooks: said.hooks ?? at.replace(/components$/, "hooks"),
        }
      : null;

  const range = deps.tailwindcss ?? deps["@tailwindcss/vite"] ?? deps["@tailwindcss/postcss"];
  const said2 = (components?.tailwind as { css?: string } | undefined)?.css;
  let css = said2 && has(said2) ? said2 : null;
  css ??=
    [...(changes?.keys() ?? []), ...files(root)].find(
      (f) => f.endsWith(".css") && has(f) && /@import\s+["']tailwindcss["']/.test(read(f)),
    ) ?? null;

  const locks = (
    [
      ["pnpm-lock.yaml", "pnpm"],
      ["yarn.lock", "yarn"],
      ["bun.lock", "bun"],
      ["bun.lockb", "bun"],
      ["package-lock.json", "npm"],
    ] as const
  ).filter(([f]) => has(f));
  const { packageManager, devEngines } = pkg as {
    packageManager?: string;
    devEngines?: { packageManager?: { name?: string } };
  };
  const wish = /^(pnpm|npm|yarn|bun)/.exec(
    packageManager ?? devEngines?.packageManager?.name ?? "",
  )?.[1] as Tool | undefined;
  // Two lock files: the one that changed last is the one in use.
  const when = (f: string) =>
    Number((isGit && quiet(root, "log", "-1", "--format=%ct", "--", f)) || 0);
  const own =
    wish ?? (locks.length > 1 ? locks.toSorted(([a], [b]) => when(b) - when(a)) : locks)[0]?.[1];
  // vp keeps the manager of a Vite+ project, so it can stand in front of it.
  const pm = own ? (deps["vite-plus"] && onPath("vp") ? "vp" : own) : toolHere();
  return {
    root,
    has,
    read,
    deps,
    frame: deps.next ? "next" : deps.vite || deps["vite-plus"] ? "vite" : "other",
    react: installed(root, "react") ?? major(deps.react),
    tailwind: range ? (installed(root, "tailwindcss") ?? major(range) ?? 4) : null,
    css,
    alias,
    paths,
    components,
    pm,
    git: isGit,
    typescript: has("tsconfig.json"),
  };
}
/** `@/components/ui/button` as a file of the project without its ending, or null for a package. */
export function place(p: Pick<Project, "paths">, from: string, spec: string): string | null {
  if (spec.startsWith("."))
    return posix.normalize(posix.join(posix.dirname(from), spec)).replace(/\.(tsx?|jsx?)$/, "");
  for (const [prefix, folder] of p.paths)
    if (spec.startsWith(prefix))
      return posix
        .normalize(posix.join(folder, spec.slice(prefix.length)))
        .replace(/\.(tsx?|jsx?)$/, "");
  return null;
}
export const slash = (root: string, file: string) => relative(root, file).split(sep).join("/");
/** Ends with a sentence that says what is missing, before anything is written. */
export function ready(p: Project) {
  if (p.react === null)
    throw new Stop("This project has no React. Paradise UI is made of React components.");
  if (p.react < 19)
    throw new Stop(
      `This project has React ${p.react}. The parts need React 19: update it first. Nothing was changed.`,
    );
  if (p.tailwind === null)
    throw new Stop(
      "This project has no Tailwind. The parts are styled with Tailwind 4, so it has to be there first: https://tailwindcss.com/docs/installation. Nothing was changed.",
    );
  if (p.tailwind < 4)
    throw new Stop(
      `This project has Tailwind ${p.tailwind}. The theme needs Tailwind 4. Tailwind's own command moves a project: ${DLX[p.pm]} @tailwindcss/upgrade. Look at the result, commit it, and run this again. Nothing was changed.`,
    );
  if (!p.css)
    throw new Stop(
      'No CSS file with @import "tailwindcss" was found, so there is no place for the theme. Nothing was changed.',
    );
  if (/@import\s+["']tailwindcss["'][^;]*prefix\(/.test(p.read(p.css)))
    throw new Stop(
      "Tailwind has a prefix in this project. The parts are written without one. Nothing was changed.",
    );
  if (!p.typescript)
    throw new Stop(
      "This project has no TypeScript. The parts are .tsx files: add TypeScript first. Nothing was changed.",
    );
  if (!p.alias)
    throw new Stop(
      `The parts import each other through "@/". Add it first, then run this again:
  tsconfig.json    "compilerOptions": { "paths": { "@/*": ["./src/*"] } }
  vite.config.ts   resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } }
Nothing was changed.`,
    );
}
/** The folder an alias leads to, such as `src/components/ui`. */
export function folder(p: Project, alias: string) {
  const at = place(p, "", alias);
  if (!at)
    throw new Stop(
      `components.json says ${alias}, and tsconfig.json does not say where that is. Nothing was changed.`,
    );
  return at;
}
