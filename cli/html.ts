import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { type Look, Stop } from "./data.ts";
import { type Context, filesOf, wordsOf } from "./starter.ts";

/** What `tools/html.ts` packs beside the code: the stylesheet and the script with what belongs to them, and the parts in words. */
export type HtmlData = {
  groups: Record<string, string>;
  parts: Record<
    string,
    {
      title: string;
      about: string;
      group: string;
      notes: string[];
      html: string;
      php: string;
      bladeCode: string;
      /** The Blade components it shows, by name. */
      blade: string[];
    }
  >;
  /** The screens by name, with their files in `screens/` and the Blade components they write. */
  screens: Record<
    string,
    { title: string; about: string; notes: string[]; files: string[]; blade: string[] }
  >;
  /** Every Blade component by name, `menu/item`, with the others it writes. */
  blade: Record<string, { file: string; uses: string[] }>;
};
const ROOT = () =>
  process.env.PARADISE_HTML_PACK ?? fileURLToPath(new URL("./html", import.meta.url));
let read: HtmlData | undefined;
export const loadHtml = (): HtmlData =>
  (read ??= JSON.parse(readFileSync(join(ROOT(), "parts.json"), "utf8")) as HtmlData);
export type Kind = "html" | "php" | "blade";

/** Files of ours below a folder of the package. Only the letters are bytes. */
function all(dir: string) {
  const out = new Map<string, string | Uint8Array>();
  for (const f of readdirSync(join(ROOT(), dir), { recursive: true, withFileTypes: true }))
    if (f.isFile()) {
      const path = join(f.parentPath, f.name);
      const name = path.slice(join(ROOT(), dir).length + 1).replaceAll("\\", "/");
      const bytes = readFileSync(path);
      out.set(name, name.endsWith(".woff2") ? new Uint8Array(bytes) : bytes.toString("utf8"));
    }
  return out;
}
/** What the project has there is the same already. */
function same(c: Context, file: string, next: string | Uint8Array) {
  if (!c.has(file)) return false;
  if (typeof next === "string") return c.read(file) === next;
  const noted = c.changes.get(file);
  const now = noted instanceof Uint8Array ? noted : readFileSync(join(c.root, file));
  return Buffer.compare(now, next) === 0;
}
/** The stylesheet, the script and the letters. They are ours: a newer copy takes the place of an older one. */
export function putParadise(c: Context, to: string, pictures = to) {
  for (const [f, data] of all("paradise")) {
    if (f.endsWith(".d.ts")) continue;
    const at = /^(drawings|loaders|loading)\//.test(f) ? pictures : to;
    if (!same(c, at + f, data)) c.put(at + f, data);
  }
}
/** The types of the script, for an app in TypeScript. */
export function putTypes(c: Context, to: string) {
  const text = all("paradise").get("paradise.d.ts") ?? "";
  if (!same(c, to, text)) c.put(to, text);
}
export function putPhp(c: Context, to: string) {
  // The showpieces lie beside it, for a page that wants them.
  for (const name of ["paradise.php", "paradise-play.php"]) {
    const at = to.replace(/paradise\.php$/, name);
    const text = readFileSync(join(ROOT(), name), "utf8");
    if (!same(c, at, text)) c.put(at, text);
  }
}
/** A name somebody typed, and what is close to it. */
function known(name: string) {
  const d = loadHtml();
  const p = d.parts[name];
  if (p) return p;
  const near = Object.keys(d.parts).filter((k) => k.includes(name) || name.includes(k));
  throw new Stop(
    `There is no part "${name}" without React.${near.length ? ` Do you mean ${near.join(", ")}?` : ""} "paradise-ui list" shows them all.`,
  );
}
const COMPONENTS = "resources/views/components/pd/";
const screenFile = (f: string) => readFileSync(join(ROOT(), "screens", f), "utf8");
/** A file of a screen. What somebody changed stays, and they hear of it. */
function putOwn(c: Context, to: string, text: string, kept: string[]) {
  if (same(c, to, text)) return;
  if (c.has(to)) kept.push(to);
  else c.put(to, text);
}
function tellKept(c: Context, kept: string[]) {
  if (!kept.length) return;
  c.say(
    `NOT replaced, because they were changed here or come from an older version: ${kept.join(", ")}`,
  );
  c.say("To take ours of one of them, delete it and run this again");
  process.exitCode = 2;
}
/** Screens as pages of their own, in screens/ beside the paradise folder that `setup` has put in. */
export function putScreens(c: Context, names: string[], kind: "html" | "php") {
  const base =
    ["public/", "src/", ""].find((d) => c.has(`${d}paradise/paradise.css`)) ?? ("" as string);
  const kept: string[] = [];
  const wrote = new Set<string>();
  for (const id of names) {
    const all = loadHtml().screens[id]?.files ?? [];
    for (const f of all) {
      if (f.endsWith(".blade.php")) continue;
      // The PHP page makes its own HTML, and the HTML page needs no PHP.
      if (f.endsWith(kind === "php" ? ".html" : ".php")) continue;
      putOwn(c, `${base}screens/${f}`, screenFile(f), kept);
      wrote.add(`${base}screens/${f}`);
    }
  }
  c.say(`put in: ${[...wrote].sort().join(", ")}`);
  tellKept(c, kept);
}
/** Screens in a Laravel app: the view, the frame, their style and script, and a line to route each. */
export function putBladeScreens(c: Context, names: string[]) {
  const kept: string[] = [];
  for (const id of names) {
    for (const f of loadHtml().screens[id]?.files ?? []) {
      const to =
        f === "_frame.blade.php"
          ? "resources/views/components/screen/frame.blade.php"
          : f.endsWith(".blade.php")
            ? `resources/views/screens/${f}`
            : /\.(css|js)$/.test(f)
              ? `public/paradise/screens/${f}`
              : null;
      if (to) putOwn(c, to, screenFile(f), kept);
    }
  }
  c.say(
    `Route ${names.length > 1 ? "them" : "it"} in routes/web.php:\n${names.map((id) => `  Route::view('/screens/${id}', 'screens.${id}');`).join("\n")}`,
  );
  tellKept(c, kept);
}
export const isScreen = (name: string) => Object.hasOwn(loadHtml().screens, name);
/** Blade components by part, with what they write themselves. Without names all of them. One that was changed stays. */
export function putBlade(c: Context, names?: string[], also: string[] = []) {
  const d = loadHtml();
  const want = new Set<string>(["head"]);
  const add = (n: string) => {
    if (want.has(n)) return;
    want.add(n);
    for (const u of d.blade[n]?.uses ?? []) add(u);
  };
  if (!names) Object.keys(d.blade).forEach(add);
  else for (const n of names) known(n).blade.forEach(add);
  also.forEach(add);
  const files = all("blade");
  const wrote: string[] = [];
  const kept: string[] = [];
  const put = (to: string, text: string | Uint8Array | undefined) => {
    if (text === undefined) throw new Stop(`${to} is missing in this copy of paradise-ui.`);
    if (same(c, to, text)) return;
    if (c.has(to)) kept.push(to);
    else {
      c.put(to, text);
      wrote.push(to);
    }
  };
  for (const n of [...want].sort()) {
    const file = d.blade[n]?.file ?? `${n}.blade.php`;
    put(COMPONENTS + file, files.get(`pd/${file}`));
  }
  if (want.has("pagination"))
    for (const [f, text] of files) if (f.startsWith("vendor/")) put(`resources/views/${f}`, text);
  if (kept.length) {
    c.say(
      `NOT replaced, because they were changed here or come from an older version: ${kept.join(", ")}`,
    );
    c.say("To take ours of one of them, delete it and run this again");
    process.exitCode = 2;
  }
  return wrote;
}
export const news = new WeakSet<Context>();
/** For `prepare`: the app is new and its pages are ours, so nobody has to be told how to put the theme in. */
export const isNew = (c: Context) => void news.add(c);
const attr = (tag: string, name: string, value: string | null) => {
  const there = new RegExp(`\\s${name}="[^"]*"`);
  if (value === null) return tag.replace(there, "");
  if (there.test(tag)) return tag.replace(there, ` ${name}="${value}"`);
  return tag.replace(/\s*>$/, ` ${name}="${value}">`);
};
/** The look on <html>, which every page starts with. A person who changed it in the page keeps theirs. */
export function wear(text: string, look: Partial<Look>) {
  return text.replace(/<html\b(?:[^>"]|"[^"]*"|(?<=[-=])>)*>/, (tag) => {
    let out = tag;
    for (const k of ["style", "accent", "density"] as const)
      if (look[k] !== undefined) out = attr(out, `data-${k}`, look[k] ?? null);
    if (look.mode) {
      const cls = /\sclass="([^"]*)"/.exec(out)?.[1];
      // A class that a template works out is left alone.
      if (cls === undefined || !/[{<@]/.test(cls)) {
        const rest = (cls ?? "").split(/\s+/).filter((w) => w && w !== "dark");
        if (look.mode === "dark") rest.push("dark");
        out = attr(out, "class", rest.length ? rest.join(" ") : null);
      }
    }
    return out;
  });
}
/** How a page shows that it has the theme already. */
const OURS = /paradise\.css|<x-pd\.head|pd\\head\(/;
/** The two lines for <head>, before the first line of its own that loads something. */
export function intoHead(text: string, lines: string[]) {
  if (OURS.test(text)) return text;
  const head = /<head\b[^>]*>/.exec(text);
  const end = text.indexOf("</head>");
  if (!head || end < 0) return text;
  const from = head.index + head[0].length;
  const first = /\n[ \t]*(?:<link|<style|<script|@vite|<\?|@livewireStyles)/.exec(
    text.slice(from, end),
  );
  const at = first ? from + first.index : text.lastIndexOf("\n", end);
  const pad = /\n([ \t]+)</.exec(text.slice(from, end))?.[1] ?? "    ";
  return `${text.slice(0, at)}\n${lines.map((l) => pad + l).join("\n")}${text.slice(at)}`;
}
/** Theme and look in the pages that are there. Says what it could not do itself. */
export function dressPages(c: Context, pages: string[], lines: string[]) {
  let done = 0;
  for (const f of pages) {
    const was = c.read(f);
    const next = wear(intoHead(was, lines), OURS.test(was) ? c.asked : c.look);
    if (!OURS.test(next)) continue;
    done++;
    if (next !== was) c.put(f, next);
  }
  if (!done && !news.has(c))
    c.say(`Put this into the <head> of your page:\n  ${lines.join("\n  ")}`);
}
export const LINES = (at: string) => [
  `<link rel="stylesheet" href="${at}paradise.css">`,
  `<script src="${at}paradise.js"></script>`,
];
/** Files right in a folder of the project, by their ending. */
export const pagesIn = (c: Context, dir: string, end: RegExp) =>
  existsSync(join(c.root, dir))
    ? readdirSync(join(c.root, dir), { recursive: dir !== "", encoding: "utf8" })
        .map((f) => (dir ? `${dir}/${f}` : f).replaceAll("\\", "/"))
        .filter((f) => end.test(f) && c.has(f))
        .sort()
    : [];

/** README.md and AGENTS.md of a starter. */
export function wordsHtml(
  c: Context,
  w: { needs: string; start: string; pages: string; parts: string; code: string; more?: string },
) {
  const words = { ...wordsOf(c), ...w, more: w.more ?? "", framework: c.fw.name, docs: c.fw.docs };
  for (const [f, text] of filesOf("html/words", words))
    if (f === "AGENTS.md" && c.has(f)) c.put(f, `${c.read(f).trimEnd()}\n\n${text as string}`);
    else c.put(f, text);
}

/** What `list` and `show` say where the parts are classes, functions or Blade components. */
export function listHtml() {
  const d = loadHtml();
  const line = ([n, p]: [string, { about: string }]) => `  ${n.padEnd(22)} ${p.about}`;
  return [
    ...Object.entries(d.groups).map(([g, label]) =>
      [
        `\n${label}`,
        ...Object.entries(d.parts)
          .filter(([, p]) => p.group === g)
          .map(line),
      ].join("\n"),
    ),
    ["\nScreens", ...Object.entries(d.screens).map(line)].join("\n"),
  ].join("\n");
}
export function showHtml(name: string, kind: Kind) {
  const screen = loadHtml().screens[name];
  if (screen) {
    const end = { html: ".html", php: ".php", blade: ".blade.php" }[kind];
    const own = screen.files.filter(
      (f) => f === name + end || f === `${name}.css` || f === `${name}.js`,
    );
    return [
      `### ${screen.title}`,
      "",
      screen.about,
      "",
      ...screen.notes.map((n) => `- ${n}`),
      "",
      `It needs more files than these: "paradise-ui add ${name}" puts them all in.`,
      "",
      ...own.flatMap((f) => [
        `${f}:`,
        `\`\`\`${f.split(".").at(-1)}`,
        screenFile(f).trimEnd(),
        "```",
        "",
      ]),
    ].join("\n");
  }
  const p = known(name);
  const code = { html: p.html, php: p.php, blade: p.bladeCode }[kind];
  return [
    `### ${p.title}`,
    "",
    p.about,
    "",
    ...p.notes.map((n) => `- ${n}`),
    "",
    `\`\`\`${kind}`,
    code,
    "```",
    "",
  ].join("\n");
}
/** How a part is written in this kind of project. */
export const kindOf = (id: string): Kind =>
  id === "php" ? "php" : id === "laravel-blade" || id === "livewire" ? "blade" : "html";
/** For `add` where everything is in the stylesheet already. */
export function addHtml(
  c: Context,
  names: string[],
  setup: (c: Context) => void,
  kind: "html" | "php" = "html",
) {
  const screens = names.filter(isScreen);
  const parts = names.filter((n) => !isScreen(n));
  parts.forEach(known);
  setup(c);
  if (screens.length) putScreens(c, screens, kind);
  if (parts.length)
    c.say(
      `${parts.join(", ")}: in paradise.css and paradise.js already. "paradise-ui show ${parts.join(" ")}" has the lines to copy.`,
    );
}
