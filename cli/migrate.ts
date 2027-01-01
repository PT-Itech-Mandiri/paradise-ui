import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathed } from "./alias.ts";
import { colourOf, exact, tokens } from "./classes.ts";
import { contrast, parse } from "./colour.ts";
import { darkOf, look as varsOf, lookOf, wear } from "./css.ts";
import { type Data, FIRST, type Look, Stop, type Vars } from "./data.ts";
import { BY_ITSELF, STOCK, WORDS } from "./map.ts";
import { foundationCss, foundationPackages } from "./foundations.ts";
import { add, type Changes, depend, isOurs, now, target, users, whose } from "./parts.ts";
import { files, folder, git, json, place, type Project, quiet, ready } from "./project.ts";
import { styleWord } from "./prompts.ts";
import { type Element, type Node, scan, shape, within } from "./scan.ts";

export type Left = { what: string; where: string[]; why: string };
export type Plan = {
  changes: Changes;
  look: Look;
  done: string[];
  /** Parts that were put in place, by name. */
  swapped: string[];
  left: Left[];
  npm: string[];
  old: { light: Vars; dark: Vars };
};
/** Forgets what would be written the way it already is. */
export function settle(p: Project, c: Changes) {
  for (const [f, t] of c)
    if (
      t === null
        ? !p.has(f)
        : p.has(f) &&
          (typeof t === "string" ? p.read(f) === t : readFileSync(join(p.root, f)).equals(t))
    )
      c.delete(f);
}
/** The theme, the address of the registry and the core. */
export function init(p: Project, data: Data, ask: Partial<Look>, c: Changes = new Map()): Plan {
  const done: string[] = [];
  p = pathed(p, c, done);
  ready(p);
  const left: Left[] = [];
  const css = p.css as string;
  const file = `${dirname(css) === "." ? "" : `${dirname(css)}/`}paradise.css`;
  const there = p.has(file) ? p.read(file) : null;
  const was = there === null ? null : lookOf(there);
  const base = was ?? FIRST;
  const next: Look = {
    ...base,
    ...ask,
    density: ask.density === undefined ? base.density : ask.density,
  };
  const text = p.read(css);
  const dark = darkOf(text) ?? ".dark";
  const vars = varsOf(data, next);
  const same =
    was && was.style === next.style && was.accent === next.accent && was.density === next.density;
  if (!same) {
    c.set(file, foundationCss(data, next, dark, !darkOf(text)));
    done.push(`${file}: the theme, ${styleWord(data.styles, next.style)} with ${next.accent}`);
  }
  const worn = wear(text, data, vars, "./paradise.css");
  if (worn.css !== text) {
    c.set(css, worn.css);
    done.push(
      `${css}: imports the theme${worn.gone.length ? `, and ${worn.gone.length} values that it now gives are out` : ""}`,
    );
  }
  if (/prefers-color-scheme:\s*dark/.test(text) && !darkOf(text))
    left.push({
      what: "Dark mode",
      where: [css],
      why: `It followed the system. The theme uses the class ${dark.slice(1)} on <html>: set it from the system or from a switch.`,
    });
  // components.json, so that shadcn's own command finds the registry too.
  const own = p.components;
  if (!own) {
    const a = p.alias as NonNullable<Project["alias"]>;
    c.set(
      "components.json",
      `${JSON.stringify(
        {
          $schema: "https://ui.shadcn.com/schema.json",
          style: "base-nova",
          rsc: p.frame === "next",
          tsx: true,
          tailwind: { config: "", css, baseColor: "neutral", cssVariables: true, prefix: "" },
          iconLibrary: "tabler",
          aliases: {
            components: a.components,
            utils: a.utils,
            ui: a.ui,
            lib: a.lib,
            hooks: a.hooks,
          },
          registries: { [data.namespace]: data.itemUrl },
        },
        null,
        2,
      )}\n`,
    );
    done.push("components.json: new, with the address of the registry");
  } else if ((own.registries as Vars | undefined)?.[data.namespace] !== data.itemUrl) {
    const raw = p.read("components.json");
    const indent = /^\{\r?\n([ \t]+)/.exec(raw)?.[1] ?? "  ";
    const o = json(raw);
    o.registries = { ...(o.registries as object | undefined), [data.namespace]: data.itemUrl };
    c.set("components.json", `${JSON.stringify(o, null, indent)}\n`);
    done.push("components.json: the address of the registry");
  }
  const core = add(p, data, ["core"], c);
  if (core.kept.length)
    left.push({
      what: "Core",
      where: core.kept,
      why: "A file of this name is yours, and every part needs ours there. Give yours another name first.",
    });
  else if (core.wrote.length) done.push(`${core.wrote.join(", ")}: what all parts share`);
  const flat = panels(p, data, c, worn.old.light);
  if (flat.files.length)
    done.push(
      `${flat.files.join(", ")}: panels in the colour of the sidebar are bg-${flat.to} now. It was as light as the page, and in our styles it can be dark`,
    );
  const npm = [...foundationPackages(data), ...core.npm];
  return { changes: c, look: next, done, swapped: [], left, npm, old: worn.old };
}

type Edit = [start: number, end: number, text: string];
const apply = (code: string, edits: Edit[]) =>
  edits
    .toSorted((a, b) => b[0] - a[0])
    .reduce((s, [a, b, t]) => s.slice(0, a) + t + s.slice(b), code);
const src = (code: string, n: Node) => code.slice(n.start, n.end);
/** The part of a tag after its name, where a new prop goes. */
const afterName = (e: Element) =>
  ((e.open.typeParameters ?? e.open.typeArguments ?? e.open.name) as Node).end;
const valueOf = (code: string, e: Element, name: string) => {
  const a = e.attrs.get(name);
  const v = a?.node.value as Node | undefined;
  if (!v) return null;
  return v.type === "JSXExpressionContainer"
    ? src(code, v.expression as Node)
    : JSON.stringify(a?.value);
};
const real = (e: Element) =>
  (e.node.children as Node[]).filter((c) => !(c.type === "JSXText" && !String(c.value).trim()));
const isNote = (c: Node) =>
  c.type === "JSXExpressionContainer" && (c.expression as Node).type === "JSXEmptyExpression";

/**
 * `<Button asChild variant="outline"><a href="/x">Go</a></Button>` as `<a className={buttonVariants({ variant: "outline" })}
 * href="/x">Go</a>`, one at a time because they can lie in each other. Says why when one cannot be turned.
 */
function links(
  p: Project,
  file: string,
  text: string,
  stem: string,
): { text: string; why: string[] } {
  const why: string[] = [];
  const skip = new Set<number>();
  let code = text;
  let turned = false;
  for (let round = 0; round < 400; round++) {
    const s = scan(file, code);
    const imp = s.imports.find(
      (i) => i.names.some((n) => n.theirs === "Button") && samePlace(p, file, i.from, stem),
    );
    const local = imp?.names.find((n) => n.theirs === "Button")?.mine;
    if (!imp || !local) break;
    const e = s.elements.find(
      (x) => x.name === local && x.attrs.has("asChild") && !skip.has(x.node.start),
    );
    if (!e) {
      if (turned) code = tidy(code, s, local, imp.node);
      break;
    }
    const kids = real(e);
    const notes = kids.filter(isNote);
    const [child, more] = e.inside;
    const only = child && !more && kids.length === notes.length + 1;
    // Radix hands every other prop on to what is inside, unless that has it already.
    const others = [...e.attrs.keys()].filter(
      (a) => !["asChild", "variant", "size", "className", "key"].includes(a),
    );
    const odd = others.filter((a) => a === "ref" || (a === "disabled" && child?.name !== "button"));
    const passed = others
      .filter((a) => !child?.attrs.has(a))
      .map((a) => e.attrs.get(a))
      .flatMap((a) => (a ? [` ${src(code, a.node)}`] : []))
      .join("");
    const both = others.some((a) => /^on[A-Z]|^style$/.test(a) && child?.attrs.has(a));
    const closed = child?.open.selfClosing === true;
    if (
      !only ||
      odd.length ||
      both ||
      e.spread ||
      child.attrs.has("className") ||
      child.spread ||
      (notes.length && closed)
    ) {
      why.push(
        `${file}:${e.line} <${local} asChild>${odd.length ? ` with ${odd.join(", ")}` : ""}`,
      );
      skip.add(e.node.start);
      continue;
    }
    const given = ["variant", "size"].flatMap((k) => {
      const v = valueOf(code, e, k);
      return v ? [`${k}: ${v}`] : [];
    });
    const call = `buttonVariants(${given.length ? `{ ${given.join(", ")} }` : ""})`;
    const cls = valueOf(code, e, "className");
    const key = e.attrs.get("key");
    const at = afterName(child) - child.node.start;
    const body = src(code, child.node);
    const open = (child.open.end as number) - child.node.start;
    const made =
      body.slice(0, at) +
      (key && !child.attrs.has("key") ? ` ${src(code, key.node)}` : "") +
      passed +
      ` className={${cls ? `cn(${call}, ${cls})` : call}}` +
      body.slice(at, open) +
      notes.map((n) => src(code, n)).join("") +
      body.slice(open);
    code = code.slice(0, e.node.start) + made + code.slice(e.node.end);
    code = need(p, code, file, "buttonVariants", imp.from);
    if (cls) code = need(p, code, file, "cn", cnFrom(p));
    turned = true;
  }
  return { text: code, why };
}
const samePlace = (p: Project, file: string, spec: string, stem: string) =>
  place(p, file, spec) === stem;
const cnFrom = (p: Project) => {
  const a = p.alias as NonNullable<Project["alias"]>;
  const at = folder(p, a.utils);
  return [`${at}.ts`, `${at}.tsx`].some((f) => p.has(f) && /\bcn\b/.test(p.read(f)))
    ? a.utils
    : "cn";
};
/** Brings a name in, in the import that is there or in a new one. */
function need(_p: Project, code: string, file: string, name: string, from: string) {
  const s = scan(file, code);
  if (s.imports.some((i) => i.names.some((n) => n.mine === name))) return code;
  const quote = /from\s+'/.test(code) ? "'" : '"';
  const at = s.imports.find(
    (i) =>
      i.from === from &&
      i.node.importKind !== "type" &&
      i.names.some((n) => !["default", "*"].includes(n.theirs)),
  );
  if (at) {
    const last = (at.node.specifiers as Node[]).at(-1) as Node;
    return `${code.slice(0, last.end)}, ${name}${code.slice(last.end)}`;
  }
  const end = s.imports.at(-1)?.node.end ?? 0;
  const semi = /import[^\n]*;/.test(code) ? ";" : "";
  return `${code.slice(0, end)}${end ? "\n" : ""}import { ${name} } from ${quote}${from}${quote}${semi}${end ? "" : "\n"}${code.slice(end)}`;
}
/** Takes a name out of its import when nothing uses it any more. */
function tidy(code: string, s: ReturnType<typeof scan>, name: string, imp: Node) {
  const rest = code.slice(0, imp.start) + code.slice(imp.end);
  if (
    new RegExp(`(?<![\\w$."'])${name}(?![\\w$])`).test(
      rest.replaceAll(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, ""),
    )
  )
    return code;
  const one = (imp.specifiers as Node[]).find((x) => (x.local as { name?: string }).name === name);
  if (!one || !s.imports.length) return code;
  if ((imp.specifiers as Node[]).length === 1)
    return code.slice(0, imp.start) + code.slice(imp.end).replace(/^[^\S\n]*\n/, "");
  const after = /^\s*,\s*/.exec(code.slice(one.end));
  const start = after
    ? one.start
    : one.start - (/\s*,\s*$/.exec(code.slice(0, one.start))?.[0].length ?? 0);
  return code.slice(0, start) + code.slice(one.end + (after?.[0].length ?? 0));
}

/** What shadcn's copy does not have: somebody of this project put it there. */
function edited(p: Project, name: string, file: string, text: string): string[] {
  const why: string[] = [];
  const stock = STOCK[name];
  const s = scan(file, text);
  const is = shape(s);
  if (!stock) return ["there is no copy of shadcn's to hold it against"];
  const extra = is.exports.filter((e) => !stock.exports.includes(e));
  if (extra.length) why.push(`it also exports ${extra.join(", ")}`);
  for (const [k, words] of Object.entries(is.choices)) {
    const more = words.filter((w) => !stock.choices?.[k]?.includes(w));
    if (more.length) why.push(`${k} ${more.join(", ")} was added`);
  }
  const props = is.props.filter(
    (x) => !["className", "children", "ref", ...(stock.props ?? [])].includes(x),
  );
  if (props.length) why.push(`it takes ${props.join(", ")}`);
  const from = s.imports
    .map((i) => i.from)
    .filter(
      (f) =>
        /^[@~#.][^/]*\//.test(f) &&
        !/^@(radix-ui|base-ui|base-ui-components|hugeicons|tabler|phosphor-icons|remixicon)\//.test(
          f,
        ) &&
        !/\/(utils|cn)$|\/ui\/|^\.\//.test(f),
    );
  if (from.length) why.push(`it uses ${from.join(", ")} of this project`);
  const log = quiet(p.root, "log", "--format=%h", "--", file)?.split("\n").filter(Boolean) ?? [];
  if (log.length > 1)
    why.push(`it was changed in ${log.slice(0, -1).join(", ")} after it was put in`);
  return why;
}
/** Puts one part in place of the project's copy, with small changes where it is used. Gives the reasons when it does not fit. */
function swap(
  p: Project,
  data: Data,
  name: string,
  file: string,
  c: Changes,
  types: boolean,
): string[] {
  const why: string[] = [];
  const ours = data.parts[name];
  const old = now(p, c, file) ?? "";
  if (!ours) return ["there is no such part"];
  const theirs = shape(scan(file, old));
  const stem = file.replace(/\.\w+$/, "");
  const words = WORDS[name];
  const plain = name === "button" && !/@base-ui(-components)?\/react/.test(old);
  const notes: string[] = [];
  for (const u of users(p, c, file)) {
    let text = u.text;
    if (name === "button" && /\basChild\b/.test(text)) {
      const r = links(p, u.file, text, stem);
      text = r.text;
      why.push(...r.why.map((w) => `${w}: it holds more than one plain element`));
    }
    const s = scan(u.file, text);
    const mine = new Map(
      s.imports
        .filter((i) => samePlace(p, u.file, i.from, stem))
        .flatMap((i) => i.names.map((n) => [n.mine, n.theirs] as const)),
    );
    for (const n of mine.values())
      if (n === "*" || !ours.exports.includes(n))
        why.push(`${u.file} imports ${n}, which ours does not have`);
    const edits: Edit[] = [];
    for (const e of s.elements) {
      const what = mine.get(e.name);
      if (!what || !/^[A-Z]/.test(what)) continue;
      const at = `${u.file}:${e.line}`;
      for (const gone of [
        "asChild",
        "decorative",
        ...(name === "switch" ? ["size"] : []),
        ...(name === "badge" ? ["render"] : []),
      ])
        if (e.attrs.has(gone) && !(name === "button" && gone === "asChild"))
          why.push(`${at} uses ${gone}`);
      if (/data-\[state=/.test(e.classes) && !/data-\[state=/.test(ours.files[0]?.text ?? ""))
        why.push(`${at} styles a state by its Radix name`);
      if (name === "checkbox" && e.attrs.get("checked")?.texts.includes("indeterminate"))
        why.push(`${at} can be half chosen`);
      if (e.spread && !types) why.push(`${at} passes props on, and the types could not be checked`);
      for (const [k, allowed] of Object.entries(ours.choices)) {
        const a = e.attrs.get(k);
        if (!a) continue;
        for (const t of s.texts.filter((x) => x.start >= a.node.start && x.end <= a.node.end)) {
          const to = (words?.prop === k && words.map[t.value]) || t.value;
          if (!allowed.includes(to))
            why.push(`${at} has ${k}="${t.value}", ours has ${allowed.join(", ")}`);
          else if (to !== t.value)
            edits.push([t.start, t.end, text.slice(t.start, t.end).replace(t.value, to)]);
        }
        if (!a.texts.length && a.value === null && !types)
          why.push(`${at} works ${k} out, and the types could not be checked`);
      }
      if (words?.without && !e.attrs.has(words.prop) && !e.spread && what === "Badge") {
        const was = theirs.standard[words.prop] ?? "default";
        const to = words.map[was] ?? was;
        if (to !== words.without)
          edits.push([afterName(e), afterName(e), ` ${words.prop}="${to}"`]);
      }
      if (plain && what === "Button" && !e.attrs.has("type") && !e.spread) {
        if (within(e, (x) => x.name === "form" || x.name.endsWith("Form")))
          edits.push([afterName(e), afterName(e), ' type="submit"']);
        else if (
          !e.attrs.has("onClick") &&
          !within(e, (x) => /Trigger|Close|Action|Cancel/.test(x.name))
        )
          notes.push(at);
      }
    }
    if (edits.length) text = apply(text, edits);
    if (text !== u.text) c.set(u.file, text);
  }
  if (why.length) return why;
  const r = add(p, data, [name], c, { take: new Set([name]) });
  if (r.kept.length) return [`it needs ${r.kept.join(", ")}, and that file is yours`];
  if (notes.length) c.set("\0notes", [c.get("\0notes"), ...notes].filter(Boolean).join("\n"));
  return [];
}
/** Classes and styles that say exactly a value of the theme in other words. */
function colours(
  p: Project,
  data: Data,
  c: Changes,
  old: Plan["old"],
  next: { light: Vars; dark: Vars },
) {
  let n = 0;
  const all = [...new Set([...files(p.root), ...c.keys()])].filter((f) =>
    /\.(tsx|jsx|ts|js)$/.test(f),
  );
  for (const f of all) {
    const text = now(p, c, f);
    if (!text || !/\[|\(--/.test(text) || whose(p, data, f, text) || isOurs(text)) continue;
    let s;
    try {
      s = scan(f, text);
    } catch {
      continue;
    }
    const edits: Edit[] = [];
    for (const t of s.texts) {
      let raw = text.slice(t.start, t.end);
      for (const k of tokens(t.value)) {
        const col = colourOf(k, data);
        if (!col || (col.kind !== "variable" && col.kind !== "literal")) continue;
        const dark = k.variants.includes("dark");
        const name =
          col.kind === "variable"
            ? `color-${col.name}` in data.theme
              ? col.name
              : null
            : exact(k.util, col.rgb, dark ? [old.dark, next.dark] : [old.light, next.light], data);
        if (!name) continue;
        const to = `${[...k.variants, ""].join(":")}${k.bang && !k.whole.endsWith("!") ? "!" : ""}${k.util}-${name}${k.opacity}${k.whole.endsWith("!") ? "!" : ""}`;
        raw = raw
          .split(/(\s+)/)
          .map((w) => (w.replaceAll(/^["'`]|["'`]$/g, "") === k.whole ? w.replace(k.whole, to) : w))
          .join("");
        n++;
      }
      if (raw !== text.slice(t.start, t.end)) edits.push([t.start, t.end, raw]);
    }
    for (const st of s.styles) {
      const rgb =
        /^(color|background|backgroundColor|borderColor|fill|stroke)$/.test(st.name) &&
        parse(st.value);
      const name =
        rgb &&
        exact(
          st.name.startsWith("b") && st.name !== "borderColor"
            ? "bg"
            : st.name === "borderColor"
              ? "border"
              : "text",
          rgb,
          [old.light, next.light],
          data,
        );
      if (name) {
        edits.push([st.start, st.end, `"var(--${name})"`]);
        n++;
      }
    }
    if (edits.length) c.set(f, apply(text, edits));
  }
  return n;
}
/**
 * Many themes give the sidebar nearly the colour of the page, so it gets used for any panel. Ours can be dark in light mode, and
 * the words of such a panel would drown. Where nothing in the file speaks of the words of a sidebar, the panel gets the value
 * that was nearest to it.
 */
function panels(p: Project, data: Data, c: Changes, old: Vars) {
  const of = (n: string) => parse(old[n] ?? "");
  const [side, page] = [of("sidebar"), of("background")];
  const out: { files: string[]; to: string } = { files: [], to: "" };
  if (!side || !page || contrast(side, page) > 1.6) return out;
  const far = (n: string) => {
    const v = of(n);
    return v ? Math.hypot(...[0, 1, 2].map((i) => (v[i] ?? 0) - (side[i] ?? 0))) : 9;
  };
  out.to = ["card", "background", "muted"].sort((a, b) => far(a) - far(b))[0] ?? "card";
  for (const f of files(p.root).filter((x) => /\.(tsx|jsx)$/.test(x))) {
    const text = now(p, c, f);
    if (!text || !/\bbg-sidebar(?![\w-])/.test(text) || /\btext-sidebar-/.test(text)) continue;
    if (whose(p, data, f, text) || isOurs(text)) continue;
    let s;
    try {
      s = scan(f, text);
    } catch {
      continue;
    }
    const edits = s.texts.flatMap((t): Edit[] => {
      const raw = text.slice(t.start, t.end);
      if (!/\bbg-sidebar(?![\w-])/.test(raw)) return [];
      return [
        [
          t.start,
          t.end,
          raw
            .replaceAll(/\bbg-sidebar(?![\w-])/g, `bg-${out.to}`)
            .replaceAll(/\b(border(?:-[xytrbl])?)-sidebar-border\b/g, "$1-border"),
        ],
      ];
    });
    if (!edits.length) continue;
    c.set(f, apply(text, edits));
    out.files.push(f);
  }
  return out;
}
/** Everything that can be done by itself, as changes that are not written yet. `skip` holds parts whose types did not fit. */
export function plan(
  p: Project,
  data: Data,
  ask: Partial<Look>,
  o: { take: ReadonlySet<string>; skip?: ReadonlyMap<string, string[]>; types: boolean },
): Plan {
  const r = init(p, data, ask);
  p = pathed(p);
  const { changes: c } = r;
  for (const t of o.take)
    if (t !== "all" && !BY_ITSELF.includes(t))
      throw new Stop(
        `--take works for ${BY_ITSELF.join(", ")}. The others differ in names or in what is inside: use "add ${t} --aside" and move the places over.`,
      );
  for (const name of BY_ITSELF) {
    const file = target(p, `ui/${name}.tsx`);
    const text = now(p, c, file);
    if (text === null || whose(p, data, file, text) || isOurs(text)) continue;
    const skipped = o.skip?.get(name);
    const own = skipped ? [] : edited(p, name, file, text);
    const taken = o.take.has(name) || o.take.has("all");
    let why = skipped ?? (taken ? [] : own);
    if (!why.length) {
      // On a copy, so a part that does not fit leaves nothing behind.
      const trial: Changes = new Map(c);
      why = swap(p, data, name, file, trial, o.types);
      if (!why.length) {
        const note = trial.get("\0notes");
        trial.delete("\0notes");
        if (typeof note === "string")
          r.left.push({
            what: "Buttons without a type",
            where: note.split("\n"),
            why: 'Outside a form in their file. A plain button sends the form it stands in, ours does not: write type="submit" where one of these did.',
          });
        for (const [f, t] of trial) c.set(f, t);
        r.swapped.push(name);
        r.npm.push(...(data.parts[name]?.npm ?? []));
        for (const n of data.parts[name]?.needs ?? []) r.npm.push(...(data.parts[n]?.npm ?? []));
        r.done.push(
          `${file}: ours now${taken && own.length ? `. Your changes to it are out: ${own.join("; ")}` : ""}`,
        );
        continue;
      }
    }
    r.left.push({
      what: `${data.parts[name]?.title ?? name}`,
      where: [file],
      why: `${why.slice(0, 6).join("; ")}${why.length > 6 ? `; and ${why.length - 6} more` : ""}.${!skipped && !taken && own.length ? ` Yours stays. Only its look was changed? Then "migrate --take ${name}" swaps it.` : ""}`,
    });
  }
  const n = colours(p, data, c, r.old, varsOf(data, r.look));
  if (n) r.done.push(`${n} colours that were exactly a value of the theme now say its name`);
  settle(p, c);
  r.npm = depend(p, c, new Set(r.npm));
  settle(p, c);
  if (r.npm.length) r.done.push(`package.json: ${r.npm.join(", ")}`);
  return r;
}
export function write(p: Pick<Project, "root">, c: Changes) {
  for (const [f, t] of c) {
    const at = join(p.root, f);
    if (t === null) {
      rmSync(at, { force: true });
      try {
        // Only an empty folder goes with its last file.
        rmdirSync(dirname(at));
      } catch {
        // Something else is in it, or it was never there.
      }
    } else {
      mkdirSync(dirname(at), { recursive: true });
      writeFileSync(at, t);
    }
  }
}
/** The changes as git shows them, without writing into the project. */
export function diff(p: Project, c: Changes) {
  const dir = mkdtempSync(join(tmpdir(), "paradise-ui-"));
  try {
    const out: string[] = [];
    const fresh: string[] = [];
    for (const [f, t] of [...c].sort(([a], [b]) => (a < b ? -1 : 1))) {
      if (t !== null && !p.has(f)) {
        fresh.push(
          `new file ${f}, ${typeof t === "string" ? `${t.split("\n").length} lines` : `${Math.ceil(t.length / 1024)} kB`}`,
        );
        continue;
      }
      for (const [side, text] of [
        ["a", p.has(f) ? readFileSync(join(p.root, f)) : ""],
        ["b", t ?? ""],
      ] as const) {
        mkdirSync(join(dir, side, dirname(f)), { recursive: true });
        writeFileSync(join(dir, side, f), text);
      }
      const r = spawnSync(
        "git",
        ["diff", "--no-index", "--no-color", "--no-prefix", "--", `a/${f}`, `b/${f}`],
        { cwd: dir, encoding: "utf8" },
      );
      out.push(r.stdout.replace(/^index .*\n/m, ""));
    }
    return `${out.join("")}${fresh.length ? `${fresh.join("\n")}\n` : ""}`;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const INSTALL = {
  vp: ["vp", "install", "--no-frozen-lockfile"],
  pnpm: ["pnpm", "install", "--no-frozen-lockfile"],
  npm: ["npm", "install", "--no-audit", "--no-fund"],
  yarn: ["yarn", "install"],
  bun: ["bun", "install"],
} as const;
export const installWords = (pm: Project["pm"]) => `${pm} install`;
/** Installs, and gives back a line for the person when something is left to them. */
export function install(root: string, pm: Project["pm"]): string | null {
  const [cmd, ...args] = INSTALL[pm];
  const r = spawnSync(cmd as string, args as string[], {
    cwd: root,
    stdio: ["ignore", "pipe", "pipe"],
    encoding: "utf8",
    shell: process.platform === "win32",
  });
  const said = `${r.stdout ?? ""}\n${r.stderr ?? ""}`;
  // pnpm ends with an error when a package wants to run a script that nobody allowed. All packages are in place by then.
  const asks = /ERR_PNPM_IGNORED_BUILDS/.test(said);
  if (asks)
    return `pnpm did not run the scripts of ${/Ignored build scripts: ([^\n]+)/.exec(said)?.[1]?.trim() ?? "some packages"}. Everything is installed. Allow what you trust with: ${pm === "vp" ? "vp pm" : "pnpm"} approve-builds`;
  if (r.error || r.status !== 0)
    throw new Stop(
      `${INSTALL[pm].join(" ")} did not work:\n${(r.stderr || r.stdout || String(r.error)).trim().split("\n").slice(-12).join("\n")}`,
    );
  return null;
}
const tsc = (root: string) => {
  for (let d = root; ; d = dirname(d)) {
    const at = join(d, "node_modules/.bin", process.platform === "win32" ? "tsc.cmd" : "tsc");
    if (existsSync(at)) return at;
    if (dirname(d) === d) return null;
  }
};
export const hasTypes = (root: string) => tsc(root) !== null;
/** Mistakes the project's own TypeScript finds, one line each, without their place in the line. */
export function mistakes(p: Pick<Project, "root">): Map<string, number> {
  const cmd = tsc(p.root);
  const out = new Map<string, number>();
  if (!cmd) return out;
  const main = json(readFileSync(join(p.root, "tsconfig.json"), "utf8"));
  const refs = ((main.references ?? []) as { path: string }[]).map((r) => r.path);
  for (const cfg of refs.length ? refs : ["tsconfig.json"]) {
    const r = spawnSync(cmd, ["-p", cfg, "--noEmit", "--pretty", "false"], {
      cwd: p.root,
      encoding: "utf8",
      maxBuffer: 2 ** 27,
      shell: process.platform === "win32",
    });
    for (const line of (r.stdout ?? "").split("\n")) {
      const m = /^(.+?)\((\d+),\d+\): error (TS\d+: .*)$/.exec(line);
      if (m) {
        const k = `${(m[1] ?? "").split("\\").join("/")}|${m[3]}`;
        out.set(k, (out.get(k) ?? 0) + 1);
      }
    }
  }
  return out;
}
/** Refuses anything but a clean tree, so that everything can be taken back. */
export function clean(p: Project) {
  if (!p.git)
    throw new Stop(
      "This folder is not under git, so nothing could be taken back. Run: git init && git add -A && git commit -m start. Nothing was changed.",
    );
  if (quiet(p.root, "rev-parse", "HEAD") === null)
    throw new Stop("There is no commit yet to go back to. Commit first. Nothing was changed.");
  const open = git(p.root, "status", "--porcelain", "--", ".");
  if (open)
    throw new Stop(
      `There are changes that are not committed:\n${open.split("\n").slice(0, 10).join("\n")}${open.split("\n").length > 10 ? "\n..." : ""}\nCommit or stash them first, so that this can be taken back. Nothing was changed.`,
    );
}
export type Run = Plan & {
  branch: string;
  from: string;
  committed: boolean;
  commitWhy: string;
  types: "checked" | "none";
};
export function migrate(
  p: Project,
  data: Data,
  ask: Partial<Look>,
  o: { take: ReadonlySet<string>; branch: string; install: boolean; say: (s: string) => void },
): Run {
  p = pathed(p);
  ready(p);
  clean(p);
  const here = quiet(p.root, "branch", "--show-current") ?? "";
  const from = here || git(p.root, "rev-parse", "--short", "HEAD");
  const types = o.install && hasTypes(p.root);
  let r = plan(p, data, ask, { take: o.take, types });
  const none = {
    branch: here,
    from,
    committed: false,
    commitWhy: "",
    types: types ? "checked" : "none",
  } as const;
  if (!r.changes.size) return { ...r, ...none };
  let before = new Map<string, number>();
  if (types) {
    o.say("Checking the types as they are now");
    before = mistakes(p);
  }
  const stay = here === o.branch || here.startsWith(`${o.branch}-`);
  if (!stay) {
    if (quiet(p.root, "rev-parse", "--verify", `refs/heads/${o.branch}`))
      throw new Stop(
        `The branch ${o.branch} is there already. Go on with it (git switch ${o.branch}), or name another: --branch <name>. Nothing was changed.`,
      );
    git(p.root, "switch", "-c", o.branch);
  }
  const restore = (c: Changes) => {
    for (const f of c.keys()) {
      if (quiet(p.root, "cat-file", "-e", `HEAD:./${f}`) !== null)
        git(p.root, "checkout", "HEAD", "--", f);
      else rmSync(join(p.root, f), { force: true });
    }
  };
  const skip = new Map<string, string[]>();
  const extra: Left[] = [];
  try {
    write(p, r.changes);
    if (o.install && r.changes.has("package.json")) {
      o.say(`Installing with ${p.pm}`);
      const more = install(p.root, p.pm);
      if (more) o.say(more);
    }
    for (let round = 0; types && round < 4; round++) {
      o.say(round ? "Checking the types again" : "Checking the types");
      const fresh = [...mistakes(p)].filter(([k, n]) => n > (before.get(k) ?? 0)).map(([k]) => k);
      if (!fresh.length) break;
      let found = false;
      for (const k of fresh) {
        const [f = "", what = ""] = k.split("|");
        const text = p.has(f) ? p.read(f) : "";
        const guilty = r.swapped.filter(
          (n) =>
            target(p, `ui/${n}.tsx`) === f ||
            scanImports(p, f, text).has(target(p, `ui/${n}.tsx`).replace(/\.tsx$/, "")),
        );
        for (const n of guilty) {
          skip.set(n, [
            ...(skip.get(n) ?? []),
            `the types do not fit in ${f}: ${what.slice(0, 160)}`,
          ]);
          found = true;
        }
        if (!guilty.length)
          extra.push({ what: "A mistake in the types", where: [f], why: what.slice(0, 300) });
      }
      if (!found) break;
      restore(r.changes);
      r = plan(p, data, ask, { take: o.take, types, skip });
      write(p, r.changes);
      extra.length = 0;
    }
  } catch (e) {
    restore(r.changes);
    if (!stay) {
      quiet(p.root, "checkout", "HEAD", "--", ".");
      git(p.root, "switch", here || "-");
      git(p.root, "branch", "-D", o.branch);
    }
    if (e instanceof Stop) throw new Stop(`${e.message}\nEverything was put back as it was.`);
    throw e;
  }
  r.left.push(...extra);
  const locks = [
    "pnpm-lock.yaml",
    "package-lock.json",
    "yarn.lock",
    "bun.lock",
    "bun.lockb",
  ].filter((f) => p.has(f));
  let committed = false;
  let commitWhy = "";
  try {
    git(p.root, "add", "-A", "--", ...r.changes.keys());
    for (const f of locks) quiet(p.root, "add", "--", f);
    git(
      p.root,
      "commit",
      "-m",
      `refactor(ui): ${r.swapped.length ? "Paradise UI, the part that fits by itself" : "the theme of Paradise UI"}`,
      "-m",
      r.done.map((d) => `- ${d}`).join("\n"),
    );
    committed = true;
  } catch (e) {
    commitWhy = String((e as { stderr?: string }).stderr || (e as Error).message)
      .trim()
      .split("\n")
      .slice(-6)
      .join("\n");
  }
  return {
    ...r,
    branch: git(p.root, "branch", "--show-current"),
    from,
    committed,
    commitWhy,
    types: types ? "checked" : "none",
  };
}
function scanImports(p: Project, file: string, text: string) {
  try {
    return new Set(scan(file, text).imports.map((i) => place(p, file, i.from)));
  } catch {
    return new Set<string | null>();
  }
}
