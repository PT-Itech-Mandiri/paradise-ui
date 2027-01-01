import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type Data, type Look, Stop } from "./data.ts";
import { LOOK_SCRIPT } from "./look.ts";
import type { Framework } from "./frameworks.ts";
import { type Changes, depend } from "./parts.ts";
import type { Project } from "./project.ts";
import { RUNS } from "./tools.ts";

/**
 * What a starter works with. Nothing is written before it is done: `put`, `edit` and `remove` only note it, so `--dry-run` can
 * show it. In `new` the framework's own command has run by then, and nothing is installed yet.
 */
export type Context = {
  data: Data;
  fw: Framework;
  /** The whole look. In `init` only `asked` is what the person named, and the rest stays as the project has it. */
  look: Look;
  asked: Partial<Look>;
  pm: Project["pm"];
  root: string;
  /** The folder's name, and the same as a title. */
  name: string;
  title: string;
  /** This command, as in `vp dlx https://.../paradise-ui.tgz`. */
  run: string;
  changes: Changes;
  has: (file: string) => boolean;
  /** Reads through what is noted. Stops when the file is not there. */
  read: (file: string) => string;
  /** Text, or the bytes of a font or a picture. */
  put: (file: string, text: string | Uint8Array) => void;
  /** Changes a file of the framework. Stops with the file's name when `change` alters nothing: its command has moved on. */
  edit: (file: string, change: (text: string) => string) => void;
  remove: (file: string) => void;
  /** Packages from npm, as `name@range`, into package.json. */
  need: (...packages: string[]) => void;
  /** Copies `starters/<from>` into the project, below `to`. */
  copy: (from: string, to?: string) => void;
  /** A line for the person at the end. */
  say: (line: string) => void;
};
/** `starters/<id>.ts` has one of these as its default export. In `new` they run in this order, all on one set of notes. */
export type Starter = {
  /** Only for `new`: what the framework's own command leaves out and the theme needs, such as Tailwind or `@/`. */
  prepare?: (c: Context) => void | Promise<void>;
  /**
   * Theme, dark mode and fonts, for `new` and for `init` in a project that is there. Run twice it changes nothing. Left out: the
   * way of React, with paradise.css, components.json and the core. An entry with other `parts` has to have it.
   */
  setup?: (c: Context) => void | Promise<void>;
  /** Only for `new`: the example pages. */
  example?: (c: Context) => void | Promise<void>;
  /** `add`. Left out: the React parts. An entry with other `parts` has to have it. */
  add?: (c: Context, names: string[]) => void | Promise<void>;
};
export async function starterOf(id: string): Promise<Starter> {
  const end = import.meta.url.endsWith(".ts") ? "ts" : "js";
  const at = new URL(`./starters/${id}.${end}`, import.meta.url);
  if (!existsSync(at)) throw new Stop(`There is no starter for ${id} yet.`);
  return ((await import(at.href)) as { default: Starter }).default;
}
/**
 * The files of a starter by the name they get. A leading _ becomes a dot, because npm leaves such files out of a package, two
 * become one, and a last .txt goes, so the tools of this repository let them be. {{name}} and the like are filled in. Fonts and
 * pictures stay bytes.
 */
export function filesOf(
  from: string,
  words: Record<string, string>,
): Map<string, string | Uint8Array> {
  const root = new URL(`./starters/${from.replace(/\/?$/, "/")}`, import.meta.url);
  const out = new Map<string, string | Uint8Array>();
  const walk = (dir: string) => {
    for (const f of readdirSync(new URL(dir || ".", root), { withFileTypes: true }))
      if (f.isDirectory()) walk(`${dir}${f.name}/`);
      else {
        const bytes = readFileSync(new URL(dir + f.name, root));
        out.set(
          `${dir}${f.name}`
            .replaceAll(/(^|\/)(__?)/g, (_, a: string, b: string) => a + (b === "_" ? "." : "_"))
            .replace(/\.txt$/, ""),
          bytes.includes(0)
            ? bytes
            : bytes
                .toString("utf8")
                .replaceAll(/\{\{(\w+)\}\}/g, (all, k: string) => words[k] ?? all),
        );
      }
  };
  walk("");
  return out;
}
/** One of them, which is text. */
export function textOf(from: string, file: string, words: Record<string, string>) {
  const text = filesOf(from, words).get(file);
  return typeof text === "string" ? text : "";
}
/** `latest` in a package.json moves under the feet of the app, so it becomes the number it means today. */
const today = new Map<string, string>();
function ranged(one: string) {
  if (!one.endsWith("@latest")) return one;
  const known = today.get(one);
  if (known) return known;
  const r = spawnSync("npm", ["view", one, "version"], {
    encoding: "utf8",
    shell: process.platform === "win32",
    timeout: 20_000,
  });
  const v = r.stdout?.trim();
  const out = v && /^\d[\w.-]*$/.test(v) ? one.replace(/latest$/, `^${v}`) : one;
  today.set(one, out);
  return out;
}
const upper = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
/** What may stand between {{ }} in the files of a starter. */
export function wordsOf(
  c: Pick<Context, "data" | "fw" | "look" | "name" | "title" | "pm" | "run">,
): Record<string, string> {
  const { data, look } = c;
  // A Vite+ app has `vp dev` and `vp build` themselves.
  const script = c.pm === "vp" && c.fw.id === "viteplus" ? "vp" : RUNS[c.pm];
  const list = (all: { id: string }[]) =>
    all.map((a) => `  { value: "${a.id}", label: "${upper(a.id)}" },`).join("\n");
  return {
    name: c.name,
    title: c.title,
    pm: c.pm,
    run: c.run,
    address: data.address,
    install: `${c.pm} install`,
    dev: `${script} dev`,
    build: `${script} build`,
    style: look.style,
    accent: look.accent,
    density: look.density ? `"${look.density}"` : "null",
    densityAttr: look.density ? ` data-density="${look.density}"` : "",
    mode: look.mode,
    dark: look.mode === "dark" ? ' class="dark"' : "",
    script: LOOK_SCRIPT,
    styles: data.styles
      .map((s) => `  { value: "${s.id}", label: "${s.name}", note: ${JSON.stringify(s.about)} },`)
      .join("\n"),
    accents: list(data.accents),
    densities: list(data.densities),
  };
}
export function context(
  base: Pick<Context, "data" | "fw" | "look" | "asked" | "pm" | "root" | "name" | "run">,
): Context & { added: string[]; lines: string[] } {
  const changes: Changes = new Map();
  const added: string[] = [];
  const lines: string[] = [];
  const disk = (f: string) => existsSync(join(base.root, f));
  const c = {
    ...base,
    title: upper(base.name.replaceAll(/[-_]+/g, " ")),
    changes,
    added,
    lines,
    has: (f: string) => (changes.has(f) ? changes.get(f) !== null : disk(f)),
    read(f: string) {
      const noted = changes.get(f);
      if (typeof noted === "string") return noted;
      if (noted) throw new Stop(`${f} is not text.`);
      if (noted === null || !disk(f)) throw new Stop(`${f} is not there, and it was expected.`);
      return readFileSync(join(base.root, f), "utf8");
    },
    put: (f: string, text: string | Uint8Array) => void changes.set(f, text),
    edit(f: string, change: (text: string) => string) {
      const was = c.read(f);
      const next = change(was);
      if (next === was)
        throw new Stop(
          `${f} of ${base.fw.name} looks different from what this tool knows. Tell us, and use "init" meanwhile.`,
        );
      changes.set(f, next);
    },
    remove: (f: string) => void changes.set(f, null),
    need: (...packages: string[]) =>
      void added.push(
        ...depend({ has: c.has, read: c.read } as Project, changes, packages.map(ranged)),
      ),
    copy(from: string, to = "") {
      for (const [f, text] of filesOf(from, wordsOf(c))) changes.set(to + f, text);
    },
    say: (line: string) => void lines.push(line),
  };
  return c;
}
