import type { Data, Part } from "./data.ts";
import { Stop } from "./data.ts";
import { files, folder, place, type Project } from "./project.ts";
import { type Import, scan } from "./scan.ts";

/**
 * What will be written: a path from the root and its text, or its bytes when it is a font or a picture. Null takes the file away.
 * Nothing touches the disk before it.
 */
export type Changes = Map<string, string | Uint8Array | null>;
/** Reads through the changes. Bytes read as nothing: the file is there, and no text is in it. */
export function now(p: Project, c: Changes, file: string): string | null {
  const noted = c.get(file);
  if (noted instanceof Uint8Array) return "";
  return noted !== undefined ? noted : p.has(file) ? p.read(file) : null;
}

/** The parts asked for, with everything they need. */
export function closure(data: Data, names: Iterable<string>): string[] {
  const out = new Set<string>();
  const add = (n: string) => {
    if (out.has(n)) return;
    const part = data.parts[n];
    if (!part) {
      const near = Object.keys(data.parts).filter((k) => k.includes(n) || n.includes(k));
      throw new Stop(
        `There is no part "${n}".${near.length ? ` Do you mean ${near.join(", ")}?` : ""} "paradise-ui list" shows them all.`,
      );
    }
    out.add(n);
    for (const d of part.needs) add(d);
  };
  for (const n of names) add(n);
  return [...out].sort();
}
/** Where a file of a part goes in this project. */
export function target(p: Project, to: string) {
  // Sent along as it is, such as the licence of the fonts.
  if (to.startsWith("public/")) return to;
  if (!p.alias) throw new Stop("This project has no alias for its parts.");
  const at = to.indexOf("/");
  const kind = to.slice(0, at) as "ui" | "lib" | "hooks" | "components";
  return `${folder(p, p.alias[kind])}${to.slice(at)}`;
}
/** Our text as this project writes its imports. */
export function fit(p: Project, text: string) {
  const a = p.alias;
  if (!a) return text;
  const server = p.frame === "next" || p.components?.rsc === true;
  const out = text
    .replaceAll(/@\/registry\/paradise\/lib\/theme-switch(?=")/g, `${a.components}/theme-switch`)
    .replaceAll(
      /@\/registry\/paradise\/(ui|lib|hooks|components)\//g,
      (_, k: "ui" | "lib" | "hooks" | "components") => `${a[k]}/`,
    )
    .replaceAll(/@\/registry\/paradise\/blocks\//g, `${a.components}/`);
  return server ? out : out.replace(/^"use client";\n/, "");
}
/** The same code, whoever put it in lines, quotes and order of classes. */
const bare = (text: string) =>
  text
    .replaceAll(
      /(["'`])((?:(?!\1)[^\\]|\\.)*)\1/g,
      (_, _q, s: string) => `"${s.split(/\s+/).sort().join(" ")}"`,
    )
    .replace(/^"use client"/, "")
    .replaceAll(/\s+|[;()]|,(?=\s*[)}\]>])/g, "");
export const same = (a: string, b: string) => a === b || bare(a) === bare(b);
/** One of our own values stands in it, so it came from here and somebody changed it. */
export const isOurs = (text: string) =>
  /--(r-(control|field|item|box|pop|tag|check|bar)|h-(sm|md|lg|item|row)|fs-(control|small)|pad-(box|control|field)|sh-(box|pop|control)|t-(fast|pop))\b/.test(
    text,
  );

/** Which of our parts a file is: as it left here, changed since, or not ours. */
export function whose(
  p: Project,
  data: Data,
  file: string,
  text: string,
): { part: string; changed: boolean } | null {
  for (const [name, part] of Object.entries(data.parts))
    for (const f of part.files)
      if (p.alias && f.to.endsWith(`/${file.split("/").at(-1)}`) && target(p, f.to) === file) {
        if (same(text, fit(p, f.text))) return { part: name, changed: false };
        if (isOurs(text)) return { part: name, changed: true };
      }
  return null;
}
export type Added = {
  wrote: string[];
  same: string[];
  kept: string[];
  moved: { from: string; to: string; users: string[] }[];
  npm: string[];
};
/** Everybody who imports a file, with the import itself. */
export function users(p: Project, c: Changes, file: string) {
  const stem = file.replace(/\.(tsx?|jsx?)$/, "");
  const seen = new Set([...files(p.root), ...c.keys()]);
  const out: { file: string; text: string; imports: Import[] }[] = [];
  const last = stem.split("/").at(-1) ?? "";
  for (const f of seen) {
    if (f === file || !/\.(tsx?|jsx?|mjs)$/.test(f)) continue;
    const text = now(p, c, f);
    if (!text?.includes(last)) continue;
    let s;
    try {
      s = scan(f, text);
    } catch {
      continue;
    }
    const imports = s.imports.filter((i) => place(p, f, i.from) === stem);
    if (imports.length) out.push({ file: f, text, imports });
  }
  return out;
}
/**
 * Puts parts into a project. A file that is already there and is not ours stays, unless `take` names it. With `aside` it goes
 * to `ui/old/` and those who import it follow, so ours can stand in its place while the screens move one at a time.
 */
export function add(
  p: Project,
  data: Data,
  names: Iterable<string>,
  c: Changes,
  o: { take?: ReadonlySet<string>; aside?: boolean } = {},
): Added {
  const r: Added = { wrote: [], same: [], kept: [], moved: [], npm: [] };
  const npm = new Set<string>();
  for (const name of closure(data, names)) {
    const part = data.parts[name] as Part;
    for (const d of part.npm) npm.add(d);
    for (const f of part.files) {
      const to = target(p, f.to);
      const text = fit(p, f.text);
      const there = now(p, c, to);
      if (there === null) {
        c.set(to, text);
        r.wrote.push(to);
      } else if (same(there, text)) r.same.push(to);
      else if (o.take?.has(name) || o.take?.has("all")) {
        c.set(to, text);
        r.wrote.push(to);
      } else if (o.aside && !isOurs(there)) {
        // Our own parts stay with ours, whichever of them came first.
        const who = users(p, c, to).filter((u) => !whose(p, data, u.file, u.text));
        if (who.length) {
          const old = to.replace(/\/([^/]+)$/, "/old/$1");
          if (now(p, c, old) !== null) {
            r.kept.push(to);
            continue;
          }
          c.set(old, away(there));
          for (const u of who) c.set(u.file, turn(u.text, u.imports, old, p));
          r.moved.push({ from: to, to: old, users: who.map((u) => u.file) });
        }
        c.set(to, text);
        r.wrote.push(to);
      } else r.kept.push(to);
    }
  }
  r.npm = [...npm].sort();
  return r;
}
/** Imports beside a file, seen from one folder deeper. */
const away = (text: string) =>
  text.replaceAll(
    /(\bfrom\s+["'])\.(\.?)\//g,
    (_, a: string, up: string) => `${a}${up ? "../../" : "../"}`,
  );
/** The same imports from another file. */
export function turn(text: string, imports: Import[], to: string, p: Project) {
  const spec = specOf(p, to);
  let out = text;
  for (const i of imports.toReversed()) {
    const s = i.node.source as { start: number; end: number };
    const q = out[s.start];
    out = `${out.slice(0, s.start)}${q}${spec}${q}${out.slice(s.end)}`;
  }
  return out;
}
/** How a file of the project is imported. */
export function specOf(p: Project, file: string) {
  const stem = file.replace(/\.(tsx?|jsx?)$/, "");
  for (const [prefix, at] of p.paths) {
    const dir = at.endsWith("/") ? at : `${at}/`;
    if (dir === "./") return `${prefix}${stem}`;
    if (stem.startsWith(dir)) return `${prefix}${stem.slice(dir.length)}`;
  }
  throw new Stop(`No alias leads to ${file}.`);
}
/** package.json with the packages in it, sorted as npm sorts them. Null when all are there. */
export function depend(p: Project, c: Changes, npm: Iterable<string>) {
  const text = now(p, c, "package.json") ?? "{}";
  const pkg = JSON.parse(text) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  const have = { ...pkg.devDependencies, ...pkg.dependencies };
  const fresh: string[] = [];
  for (const one of npm) {
    const at = one.lastIndexOf("@");
    const name = at > 0 ? one.slice(0, at) : one;
    if (have[name]) continue;
    (pkg.dependencies ??= {})[name] = at > 0 ? one.slice(at + 1) : "latest";
    fresh.push(one);
  }
  if (!fresh.length) return [];
  pkg.dependencies = Object.fromEntries(
    Object.entries(pkg.dependencies ?? {}).sort(([a], [b]) => (a < b ? -1 : 1)),
  );
  const indent = /^\{\r?\n([ \t]+)/.exec(text)?.[1] ?? "  ";
  c.set("package.json", `${JSON.stringify(pkg, null, indent)}${text.endsWith("\n") ? "\n" : ""}`);
  return fresh;
}
