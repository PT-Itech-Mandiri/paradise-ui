import { contrast, hexOf, over, parse, type Rgb } from "./colour.ts";
import { colourOf, suggest, type Token, tokens } from "./classes.ts";
import { valuesOf } from "./css.ts";
import type { Data, Vars } from "./data.ts";
import { LIBRARIES, ours, SHADCN } from "./map.ts";
import { type Changes, isOurs, now, whose } from "./parts.ts";
import { files, folder, place, type Project } from "./project.ts";
import { all, type Element, scan, type Scan, within } from "./scan.ts";

export const AREAS = {
  parts: ["Parts", "Buttons, fields, dialogs and tables that come from Paradise UI", 3],
  colours: ["Colours", "Colours that are a value of the theme", 2],
  shape: ["Size and shape", "Letters, corners and shadows without a number of their own", 1],
  labels: ["Names", "Fields, icon buttons and pictures that a screen reader can name", 2],
  focus: ["Keyboard", "Controls that the keyboard reaches and shows", 2],
  contrast: ["Contrast", "Words that are far enough from their ground, 4.5 to 1", 2],
  rules: [
    "House rules",
    "Files without emojis, long dashes, Show more, browser pop-ups and fixed widths",
    1,
  ],
} as const;
export type Area = keyof typeof AREAS;
export type Sure = "sure" | "likely" | "look";
export type Finding = {
  area: Area;
  rule: string;
  file: string;
  line: number;
  /** What stands there. */
  now: string;
  /** What to do. */
  use: string;
  /** The part of ours that takes its place. */
  part?: string;
  sure: Sure;
};
export type Copy = {
  file: string;
  part: string | null;
  uses: number;
  users: string[];
  note: string;
};
export type Report = {
  tool: string;
  score: number;
  areas: Record<Area, { good: number; bad: number; score: number | null }>;
  uses: Record<string, number>;
  copies: Copy[];
  findings: Finding[];
  unread: string[];
  files: number;
};
const INPUTS: Record<string, [part: string, use: string, sure: Sure]> = {
  checkbox: ["checkbox", "Checkbox", "sure"],
  radio: ["radio-group", "RadioGroup with RadioItem", "sure"],
  range: ["slider", "Slider", "sure"],
  number: ["number-field", "NumberField", "likely"],
  date: ["date-picker", "DatePicker", "sure"],
  "datetime-local": ["date-picker", "DatePicker and TimeField", "likely"],
  time: ["time-field", "TimeField", "sure"],
  file: ["file-upload", "FileUpload", "likely"],
  submit: ["button", 'Button type="submit"', "sure"],
  button: ["button", "Button", "sure"],
};
const HIDDEN = new Set(["hidden", "image", "color"]);
const FIELD = /^(input|select|textarea)$/;
const FIELD_PART =
  /^(Input|Textarea|TextField|NumberField|SelectTrigger|SelectField|Checkbox|Switch|Slider|ComboboxInput|AutocompleteInput|DatePicker|DateRangePicker|TimeField|Select|InputGroupInput)$/;
const EMOJI = /(?![©®™↔↕↩↪▪▫▶◀☑✔✖])\p{Extended_Pictographic}/u;
const MORE =
  /\b(show|load|see|view) more\b|\b(muat|lihat|tampilkan) (lebih banyak|lainnya|selengkapnya)\b/i;
const says = (e: Element, ...names: string[]) =>
  names.some((n) => {
    const a = e.attrs.get(n);
    return a && a.value !== "";
  });
const cut = (s: string, n = 90) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}...` : s);
const tag = (e: Element) => {
  const type = e.attrs.get("type")?.value;
  return `<${e.name}${typeof type === "string" ? ` type="${type}"` : ""}>`;
};
const resolve = (vars: Vars, name: string, depth = 0): Rgb | null => {
  const v = vars[name];
  if (!v || depth > 5) return null;
  const to = /^var\(--([\w-]+)\)$/.exec(v)?.[1];
  return to ? resolve(vars, to, depth + 1) : parse(v);
};
const PAIRS = [
  ["foreground", "background"],
  ["card-foreground", "card"],
  ["popover-foreground", "popover"],
  ["primary-foreground", "primary"],
  ["secondary-foreground", "secondary"],
  ["accent-foreground", "accent"],
  ["muted-foreground", "background"],
  ["muted-foreground", "card"],
  ["muted-foreground", "muted"],
  ["destructive", "background"],
  ["sidebar-foreground", "sidebar"],
  ["sidebar-primary-foreground", "sidebar-primary"],
] as const;

/** The step of the type scale nearest to a hand-written size. */
function sizeName(value: string) {
  const [, n, unit] = /^\[(\d*\.?\d+)(px|rem|em)\]$/.exec(value) ?? [];
  const px = Number(n) * (unit === "px" ? 1 : 16);
  const steps = [
    ["xs", 12],
    ["sm", 14],
    ["base", 16],
    ["lg", 18],
    ["xl", 20],
    ["2xl", 24],
    ["3xl", 30],
    ["4xl", 36],
    ["5xl", 48],
    ["6xl", 60],
  ] as const;
  return `text-${steps.reduce((a, b) => (Math.abs(b[1] - px) <= Math.abs(a[1] - px) ? b : a))[0]}`;
}

/** `only` is the start of a path: one screen, or one folder. The theme and the copies are then left out of the count. */
export function audit(p: Project, data: Data, changes: Changes = new Map(), only?: string): Report {
  const counts = (file: string) => !only || file.startsWith(only);
  const findings: Finding[] = [];
  const count = Object.fromEntries(
    Object.keys(AREAS).map((a) => [a, { good: 0, bad: 0 }]),
  ) as Record<Area, { good: number; bad: number }>;
  const uses: Record<string, number> = {};
  const unread: string[] = [];
  const bad = (f: Finding, times = 1) => {
    count[f.area].bad += times;
    findings.push(f);
  };
  const names = [
    ...new Set([
      ...files(p.root),
      ...[...changes]
        .filter(([f, t]) => t !== null && /\.(tsx?|jsx?|css)$/.test(f))
        .map(([f]) => f),
    ]),
  ]
    .filter((f) => now(p, changes, f) !== null)
    .sort();
  const uiFolder = p.alias && p.paths.length ? folder(p, p.alias.ui) : null;

  // Whose files are they: ours, a copy of shadcn, or the project's own.
  const mine = new Map<string, string>();
  const copies = new Map<string, Copy>();
  const scans: Scan[] = [];
  const sheets: { file: string; text: string }[] = [];
  for (const f of names) {
    const text = now(p, changes, f) ?? "";
    if (f.endsWith(".css")) {
      sheets.push({ file: f, text });
      continue;
    }
    const w = whose(p, data, f, text);
    const stem = f.replace(/\.\w+$/, "");
    if (w) {
      mine.set(stem, w.part);
      continue;
    }
    const base = stem.split("/").at(-1) ?? "";
    const known = SHADCN[base];
    if (uiFolder && known && [uiFolder, `${uiFolder}/old`].some((d) => stem === `${d}/${base}`)) {
      copies.set(stem, { file: f, part: known.to, uses: 0, users: [], note: known.note ?? "" });
      if (!/@headlessui|styled/.test(text)) continue;
    }
    try {
      scans.push(scan(f, text));
    } catch (e) {
      unread.push(`${f}: ${(e as Error).message.split("\n")[0]}`);
    }
  }
  // Copies that import another copy keep it in use.
  for (const [stem, c] of copies) {
    try {
      const s = scan(c.file, now(p, changes, c.file) ?? "");
      for (const i of s.imports) {
        const at = place(p, c.file, i.from);
        const other = at && at !== stem ? copies.get(at) : undefined;
        if (other) other.users.push(`${c.file}:${i.line}`);
      }
    } catch (e) {
      unread.push(`${c.file}: ${(e as Error).message.split("\n")[0]}`);
    }
  }

  // The values of the theme, with ours on top of what is left.
  const light: Vars = {};
  const dark: Vars = {};
  for (const s of sheets)
    for (const v of valuesOf(s.text)) {
      if (v.kind === "theme") {
        const n = /^color-(.+)$/.exec(v.name)?.[1];
        if (n && !v.value.startsWith("var(")) light[n] ??= v.value;
      } else (v.kind === "dark" ? dark : light)[v.name] ??= v.value;
    }
  const modes: [string, Vars][] = [["light", light]];
  if (Object.keys(dark).length) modes.push(["dark", { ...light, ...dark }]);
  const themeFile = p.css ?? "the theme";
  for (const [mode, vars] of only ? [] : modes)
    for (const [front, back] of PAIRS) {
      const f = resolve(vars, front);
      const b = resolve(vars, back);
      if (!f || !b || b[3] < 1) continue;
      const r = contrast(over(f, b), b);
      if (r >= 4.5) count.contrast.good++;
      else
        bad({
          area: "contrast",
          rule: "theme",
          file: themeFile,
          line: 0,
          now: `${front} on ${back}, ${mode}: ${(Math.floor(r * 100) / 100).toFixed(2)}`,
          use: "a theme of Paradise UI, where every pair has been measured",
          sure: "sure",
        });
    }

  for (const s of scans.filter((x) => counts(x.file))) {
    const at = (line: number) => ({ file: s.file, line });
    let faults = 0;
    const house = (
      line: number,
      rule: string,
      what: string,
      use: string,
      sure: Sure = "sure",
      part?: string,
    ) => {
      faults++;
      findings.push({ area: "rules", rule, ...at(line), now: what, use, sure, part });
    };
    /** Local name to where it comes from. */
    const from = new Map<string, { lib?: string; stem?: string; theirs: string; path: string }>();
    for (const i of s.imports) {
      const stem = place(p, s.file, i.from);
      const lib = stem === null ? LIBRARIES.find(([r]) => r.test(i.from))?.[1] : undefined;
      const copy = stem ? copies.get(stem) : undefined;
      if (copy && !copy.users.includes(`${s.file}:${i.line}`))
        copy.users.push(`${s.file}:${i.line}`);
      for (const n of i.names)
        from.set(n.mine, { lib, stem: stem ?? undefined, theirs: n.theirs, path: i.from });
      if (
        lib &&
        i.names.length &&
        i.names.every((n) => !s.elements.some((e) => e.name.split(".")[0] === n.mine)) &&
        /toast/.test(lib)
      )
        bad({
          area: "parts",
          rule: "library",
          ...at(i.line),
          now: `${i.from} (${lib})`,
          use: "toast.add()",
          part: "toast",
          sure: "sure",
        });
    }
    const partOf = (e: Element) => {
      const f = from.get(e.name.split(".")[0] ?? "");
      return f?.stem ? mine.get(f.stem) : undefined;
    };
    const seenDialog = new Set<Element>();
    const labelled = new Set(
      s.elements
        .filter((e) => /label/i.test(e.name))
        .flatMap((e) => {
          const a = e.attrs.get("htmlFor");
          return a ? [s.code.slice(a.node.start, a.node.end).replace(/^htmlFor=/, "")] : [];
        }),
    );
    for (const e of s.elements) {
      const root = e.name.split(".")[0] ?? "";
      const src = from.get(root);
      const native = /^[a-z]/.test(e.name);
      const part = partOf(e);
      const copy = src?.stem ? copies.get(src.stem) : undefined;
      const inSvg = e.name !== "svg" && within(e, (u) => u.name === "svg");
      if (inSvg) continue;
      // Parts
      if (part) {
        count.parts.good++;
        uses[part] = (uses[part] ?? 0) + 1;
      } else if (copy) {
        copy.uses++;
        count.parts.bad++;
      } else if (src?.lib) {
        const leaf =
          src.theirs === "default" || src.theirs === "*"
            ? e.name.split(".")[1] && !/^(Root|Portal|Provider)$/.test(e.name.split(".")[1] ?? "")
              ? (e.name.split(".")[0] ?? "")
              : (src.path.split("/").at(-1) ?? "").replace(/^react-/, "")
            : src.theirs;
        const to =
          ours(leaf) ??
          ours((src.path.split("/").at(-1) ?? "").replace(/^react-(?=[a-z]+(-|$))/, ""));
        // Root, Trigger and Content of one thing are one finding, on the outermost.
        const same = within(e, (u) => from.get(u.name.split(".")[0] ?? "")?.path === src.path);
        if (same) count.parts.bad++;
        else
          bad({
            area: "parts",
            rule: "library",
            ...at(e.line),
            now: `<${e.name}> from ${src.lib}`,
            use: to
              ? (data.parts[to]?.title ?? to)
              : "no part of ours: build it from Card, Field and the values of the theme",
            part: to ?? undefined,
            sure: to ? "likely" : "look",
          });
      } else if (native) homemade(e);

      // Names
      const type = e.attrs.get("type")?.value;
      const isField =
        (FIELD.test(e.name) &&
          !HIDDEN.has(String(type)) &&
          !/^(submit|button|reset)$/.test(String(type))) ||
        (!native && FIELD_PART.test(e.name) && !(e.name === "Select" && e.inside.length));
      if (isField) {
        const id = e.attrs.get("id");
        const key = id && s.code.slice(id.node.start, id.node.end).replace(/^id=/, "");
        const ok =
          e.spread ||
          says(e, "aria-label", "aria-labelledby", "label") ||
          (key && labelled.has(key)) ||
          within(
            e,
            (u) => u.name === "label" || /Label|Field(?!set)|FormItem|FormControl/.test(u.name),
          );
        if (ok) count.labels.good++;
        else
          bad({
            area: "labels",
            rule: "field without a name",
            ...at(e.line),
            now: `${tag(e)}${says(e, "placeholder") ? " with only a placeholder" : ""}`,
            use: "Field with FieldLabel, or aria-label where the words would be too much",
            part: "field",
            sure: id && !/^["']/.test(key ?? "") ? "look" : "sure",
          });
      }
      if (/^(button|a|Button|IconButton|Link)$/.test(e.name)) {
        const pictures = e.inside.length > 0;
        const words =
          e.text.trim() ||
          e.dynamic ||
          [...all(e)].some((x) => says(x, "alt", "aria-label", "title"));
        if (
          words ||
          e.spread ||
          says(e, "aria-label", "aria-labelledby", "title", "label") ||
          !pictures
        )
          count.labels.good++;
        else if (!e.attrs.has("asChild") && !e.attrs.has("render"))
          bad({
            area: "labels",
            rule: "picture without a name",
            ...at(e.line),
            now: `${tag(e)} with only ${e.inside
              .map((x) => `<${x.name}>`)
              .slice(0, 2)
              .join(" ")}`,
            use: "IconButton with a label",
            part: "icon-button",
            sure: e.inside.every((x) => /^(svg|i|img)$|Icon$|^[A-Z][a-zA-Z0-9]*$/.test(x.name))
              ? "likely"
              : "look",
          });
      }
      if (e.name === "img") {
        if (e.attrs.has("alt") || e.spread) count.labels.good++;
        else
          bad({
            area: "labels",
            rule: "picture without a name",
            ...at(e.line),
            now: "<img> without alt",
            use: 'alt with what it shows, or alt="" when it says nothing',
            sure: "sure",
          });
      }

      // Keyboard
      const click = e.attrs.get("onClick");
      if (
        native &&
        click &&
        !/^(button|a|input|select|textarea|label|summary|option)$/.test(e.name)
      ) {
        const code = s.code.slice(click.node.start, click.node.end);
        const only = /stopPropagation\(\)[;\s]*\}?\s*\}?$/.test(code) && code.length < 90;
        const back = /\b(fixed|absolute)\b/.test(e.classes) && /\binset-0\b/.test(e.classes);
        if (only) continue;
        if ((says(e, "role") && says(e, "tabIndex")) || says(e, "aria-hidden")) count.focus.good++;
        else if (!back)
          bad({
            area: "focus",
            rule: "click without a key",
            ...at(e.line),
            now: `<${e.name} onClick>`,
            use: "a Button, or a link when it goes somewhere",
            part: "button",
            sure: "likely",
          });
      } else if (part || /^(button|a|input|select|textarea)$/.test(e.name)) {
        const off = /(?:^|\s)(?:focus(?:-visible)?:)?outline-(?:none|hidden)(?:\s|$)/.test(
          e.classes,
        );
        const on = /focus(?:-visible|-within)?:(?!outline-(?:none|hidden))|data-focus|has-\[/.test(
          e.classes,
        );
        if (off && !on && !part)
          bad({
            area: "focus",
            rule: "focus not shown",
            ...at(e.line),
            now: `${tag(e)} with outline-none`,
            use: "a part of ours, which shows a ring, or focus-visible:outline-2 outline-ring",
            sure: "sure",
          });
        else count.focus.good++;
      }
      const tab = e.attrs.get("tabIndex");
      if (tab && /\{\s*[1-9]/.test(s.code.slice(tab.node.start, tab.node.end)))
        bad({
          area: "focus",
          rule: "order of the keys",
          ...at(e.line),
          now: "tabIndex above 0",
          use: "the order of the page, without tabIndex",
          sure: "sure",
        });

      // What is said to people
      for (const a of e.attrs.values())
        if (/^(title|placeholder|label|alt|aria-label|description|note|hint)$/.test(a.name))
          for (const t of a.texts) words(t, e.line);
      if (part && e.classes) {
        const extra = tokens(e.classes).filter(
          (t) =>
            !t.variants.some((v) => v !== "dark") &&
            /^(bg|h|rounded|shadow)$/.test(t.util) &&
            !/^(auto|full|fit|transparent)$/.test(t.value),
        );
        if (
          extra.length &&
          /^(button|icon-button|input|select|badge|textarea|dialog|card)$/.test(part)
        )
          findings.push({
            area: "shape",
            rule: "over the theme",
            ...at(e.line),
            now: `<${e.name}> with ${extra.map((t) => t.whole).join(" ")}`,
            use: "leave it out: the style and the density decide this",
            part,
            sure: "look",
          });
      }
    }
    function words(t: string, line: number) {
      const e = EMOJI.exec(t);
      if (e) house(line, "emoji", cut(t.trim()), "an icon from Tabler, or nothing");
      if (t.includes("\u2014"))
        house(line, "long dash", cut(t.trim()), "a comma, a full stop or a colon");
      if (MORE.test(t))
        house(line, "show more", cut(t.trim()), "Pagination", "likely", "pagination");
    }
    function homemade(e: Element) {
      const c = e.classes;
      const type = String(e.attrs.get("type")?.value ?? "text");
      const role = e.attrs.get("role")?.value;
      const line = at(e.line);
      const raw = (part: string, use: string, sure: Sure, what = tag(e)) =>
        bad({ area: "parts", rule: "own", ...line, now: what, use, part, sure });
      if (e.name === "button") {
        const text = e.text.trim() || e.dynamic;
        const popup = e.attrs.has("aria-haspopup");
        if (role === "switch") return raw("switch", "Switch", "sure", '<button role="switch">');
        if (role === "tab") return raw("tabs", "Tabs", "sure", '<button role="tab">');
        if (role === "checkbox")
          return raw("checkbox", "Checkbox", "sure", '<button role="checkbox">');
        if (role === "radio")
          return raw(
            "segmented-control",
            "SegmentedControl or RadioGroup",
            "likely",
            '<button role="radio">',
          );
        if (e.attrs.has("aria-pressed"))
          return raw(
            "toggle",
            "Toggle, or SegmentedControl for one of a few",
            "likely",
            "<button aria-pressed>",
          );
        if (popup)
          return raw("menu", "Menu, Select or Popover", "likely", "<button aria-haspopup>");
        if (!text)
          return raw(
            "icon-button",
            "IconButton with a label",
            "likely",
            "<button> with only a picture",
          );
        return raw("button", "Button", /\b(bg-|border|px-|btn)/.test(c) ? "sure" : "likely");
      }
      if (e.name === "input") {
        if (HIDDEN.has(type)) return;
        const known = INPUTS[type];
        return known ? raw(...known) : raw("input", "Input in a Field", "sure");
      }
      if (e.name === "select") return raw("select", "SelectField", "sure");
      if (e.name === "textarea") return raw("textarea", "Textarea in a Field", "sure");
      if (e.name === "dialog") return raw("dialog", "Dialog", "sure");
      if (e.name === "progress") return raw("progress", "Progress", "sure");
      if (e.name === "meter") return raw("meter", "Meter", "sure");
      if (e.name === "details") return raw("collapsible", "Collapsible or Accordion", "likely");
      if (e.name === "hr") return raw("separator", "Separator", "sure");
      if (e.name === "kbd") return raw("kbd", "Kbd", "sure");
      if (e.name === "table") {
        const maps = /\.map\(/.test(s.code.slice(e.node.start, e.node.end));
        return raw(
          maps ? "data-table" : "table",
          maps ? "DataTable, or Table when it never sorts and has few rows" : "Table",
          "likely",
        );
      }
      const modal = role === "dialog" || role === "alertdialog" || e.attrs.has("aria-modal");
      const layer =
        /(^|\s)fixed(\s|$)/.test(c) && /(^|\s)inset-0(\s|$)/.test(c) && e.inside.length > 0;
      if ((modal || layer) && !within(e, (u) => seenDialog.has(u))) {
        seenDialog.add(e);
        if (
          !modal &&
          ![...all(e)].some((x) =>
            /^(dialog|alertdialog)$/.test(String(x.attrs.get("role")?.value)),
          )
        )
          bad({
            area: "focus",
            rule: "own dialog",
            ...line,
            now: "a layer over the page without role, Escape or a way back for the focus",
            use: "Dialog, which has all of it",
            part: "dialog",
            sure: "likely",
          });
        return raw(
          "dialog",
          "Dialog, or AlertDialog when it asks before something that cannot be undone",
          modal ? "sure" : "likely",
          `<${e.name}> over the page`,
        );
      }
      if (
        /(^|\s)absolute(\s|$)/.test(c) &&
        /(^|\s)z-/.test(c) &&
        /(^|\s)shadow/.test(c) &&
        /top-full|mt-|origin-/.test(c)
      )
        return raw(
          "popover",
          "Menu, Select or Popover",
          "look",
          `<${e.name}> that opens under something`,
        );
      if (/animate-spin/.test(c))
        return raw(
          "spinner",
          "Spinner, or loading on the Button",
          "likely",
          `<${e.name}> with animate-spin`,
        );
      if (/animate-pulse/.test(c))
        return raw("skeleton", "Skeleton", "likely", `<${e.name}> with animate-pulse`);
      if (
        e.name === "span" &&
        /rounded-(full|md|lg)/.test(c) &&
        /text-(xs|\[1[0-2])/.test(c) &&
        /\bpx-/.test(c)
      )
        return raw("badge", "Badge", "likely", "<span> that looks like a badge");
      if (
        /^(div|section|article)$/.test(e.name) &&
        /\b(bg-card|bg-white)\b/.test(c) &&
        /\brounded/.test(c) &&
        /(^|\s)(border|shadow)/.test(c) &&
        !within(e, (u) => /\b(bg-card|bg-white)\b/.test(u.classes))
      )
        return raw("card", "Card", "look", `<${e.name}> that looks like a card`);
    }

    // Colours and shape, from every text with class names in it.
    for (const t of s.texts) {
      if (!/[a-z]-|\[/.test(t.value)) continue;
      const found = tokens(t.value);
      for (const k of found) values(k, t.line, s.file);
      pairs(found, t.line, s.file);
    }
    for (const e of s.elements) grounded(e, s.file);
    for (const st of s.styles) {
      const rgb = /color|background|border|fill|stroke/i.test(st.name) ? parse(st.value) : null;
      if (rgb && st.value !== "transparent")
        bad({
          area: "colours",
          rule: "style",
          ...at(st.line),
          now: `${st.name}: ${st.value}`,
          use: "a class with a colour of the theme",
          sure: "likely",
        });
      else if (/^(fontSize|borderRadius|boxShadow)$/.test(st.name) && !/var\(/.test(st.value))
        bad({
          area: "shape",
          rule: "style",
          ...at(st.line),
          now: `${st.name}: ${st.value}`,
          use:
            st.name === "fontSize"
              ? "text-sm, text-base and so on"
              : st.name === "borderRadius"
                ? "rounded-(--r-control) or rounded-(--r-box)"
                : "shadow-(--sh-box)",
          sure: "likely",
        });
    }
    // Words between tags.
    for (const e of s.elements) {
      let own = "";
      for (const c of e.node.children as {
        type: string;
        value?: unknown;
        expression?: { type: string; value?: unknown };
      }[])
        if (c.type === "JSXText") own += ` ${String(c.value).trim()}`;
        else if (c.expression?.type === "StringLiteral") own += ` ${String(c.expression.value)}`;
      if (own.trim()) words(own, e.line);
    }
    for (const c of s.calls)
      if (
        /^(window\.)?(alert|confirm|prompt)$/.test(c.name) &&
        !from.has(c.name) &&
        !new RegExp(`(function|const|let) +${c.name}\\b|[{,]\\s*${c.name}\\s*[,}]`).test(s.code)
      )
        house(
          c.line,
          "browser pop-up",
          `${c.name}()`,
          c.name.endsWith("alert") ? "toast.add()" : "AlertDialog",
          "sure",
          c.name.endsWith("alert") ? "toast" : "alert-dialog",
        );
    if (s.elements.length) {
      if (faults) count.rules.bad++;
      else count.rules.good++;
    }
  }
  function values(k: Token, line: number, file: string) {
    const col = colourOf(k, data);
    if (col) {
      if (col.kind === "theme") count.colours.good++;
      else if (col.kind === "palette")
        bad({
          area: "colours",
          rule: "colour",
          file,
          line,
          now: k.whole,
          use: suggest(k, col.name) ?? "a colour of the theme",
          sure: k.variants.includes("dark") || !suggest(k, col.name) ? "look" : "likely",
        });
      else if (col.kind === "literal")
        bad({
          area: "colours",
          rule: "colour",
          file,
          line,
          now: k.whole,
          use: "a colour of the theme",
          sure: "likely",
        });
      else if (`color-${col.name}` in data.theme)
        bad({
          area: "colours",
          rule: "long way",
          file,
          line,
          now: k.whole,
          use: `${k.util}-${col.name}${k.opacity}`,
          sure: "sure",
        });
      return;
    }
    if (k.util === "text") {
      if (/^\[\d*\.?\d+(px|rem|em)\]$/.test(k.value))
        bad({
          area: "shape",
          rule: "size of letters",
          file,
          line,
          now: k.whole,
          use: sizeName(k.value),
          sure: "likely",
        });
      else if (/^(xs|sm|base|lg|\d?xl)$/.test(k.value) || k.value.startsWith("("))
        count.shape.good++;
    } else if (k.util.startsWith("rounded")) {
      if (/^\[(?!inherit)(?!.*var\()/.test(k.value))
        bad({
          area: "shape",
          rule: "corner",
          file,
          line,
          now: k.whole,
          use: "rounded-(--r-control), rounded-(--r-item) or rounded-(--r-box)",
          sure: "likely",
        });
      else count.shape.good++;
    } else if (/^(shadow|drop-shadow)$/.test(k.util)) {
      if (/^\[(?!.*var\()/.test(k.value))
        bad({
          area: "shape",
          rule: "shadow",
          file,
          line,
          now: k.whole,
          use: "shadow-(--sh-box) or shadow-(--sh-pop)",
          sure: "likely",
        });
      else if (k.value !== "none") count.shape.good++;
    } else if (/^(w|min-w)$/.test(k.util) && !k.variants.length) {
      const px = Number(/^\[(\d+)px\]$/.exec(k.value)?.[1] ?? 0);
      if (px > 340)
        findings.push({
          area: "rules",
          rule: "fixed width",
          file,
          line,
          now: k.whole,
          use: `w-full max-w-[${px}px], so it fits 360 pixels`,
          sure: "look",
        });
    }
  }
  /**
   * Words whose ground is set further out: on a panel in the colour of the sidebar, which is dark in some styles while the page
   * is light. Only within one file, and not through a component that may bring a ground of its own.
   */
  function grounded(e: Element, file: string) {
    const plain = (x: Element, util: string) =>
      tokens(x.classes).filter((t) => t.util === util && !t.variants.length && colourOf(t, data));
    const ground = (x: Element) =>
      plain(x, "bg")[0] ??
      (/^Sidebar(Content|Header|Footer|Group|GroupLabel|Menu|MenuItem)?$/.test(x.name)
        ? tokens("bg-sidebar")[0]
        : undefined);
    const own = plain(e, "text");
    const bg = ground(e);
    if (bg && own.length) return;
    // A panel that says nothing about its words gives them those of the page.
    if (bg?.whole === "bg-sidebar" && e.classes) {
      if (!within(e, (u) => plain(u, "text").length > 0))
        pairs([...tokens("text-foreground"), bg], e.line, file);
      return;
    }
    if (!own.length) return;
    for (let u = e.up; u; u = u.up) {
      const g = ground(u);
      if (g) return void pairs([...own, g], e.line, file);
      if (/^[A-Z]/.test(u.name)) return;
    }
  }
  function pairs(list: Token[], line: number, file: string) {
    for (const [mode, vars] of [
      ["light", light],
      ["dark", { ...light, ...dark }],
    ] as const) {
      const has = list.some((t) => t.variants.join() === "dark");
      if (mode === "dark" && !has) continue;
      const pick = (util: string) => {
        const of = (v: string) =>
          list
            .filter((t) => t.util === util && t.variants.join() === v)
            .findLast((t) => colourOf(t, data));
        return (mode === "dark" && of("dark")) || of("");
      };
      const [f, b] = [pick("text"), pick("bg")];
      if (!f || !b) continue;
      const rgb = (t: Token): Rgb | null => {
        const c = colourOf(t, data);
        const v = !c
          ? null
          : c.kind === "theme" || c.kind === "variable"
            ? resolve(vars, c.name)
            : c.rgb;
        // /10, /[0.07] and /[7%]
        const [, n = "", unit] = /^\/\[?([\d.]+)(%?)\]?$/.exec(t.opacity) ?? [];
        const o = n === "" ? 1 : Number(n) / (t.opacity.includes("[") && !unit ? 1 : 100);
        return v && [v[0], v[1], v[2], v[3] * o];
      };
      const page = resolve(vars, "background") ?? (mode === "dark" ? [0, 0, 0, 1] : [1, 1, 1, 1]);
      const [x, y] = [rgb(f), rgb(b)];
      if (!x || !y) continue;
      const ground = over(y, page);
      const r = contrast(over(x, ground), ground);
      const large = list.some((t) => t.util === "text" && /^([2-9]xl)$/.test(t.value));
      if (r >= (large ? 3 : 4.5)) count.contrast.good++;
      else
        bad({
          area: "contrast",
          rule: "words",
          file,
          line,
          now: `${f.whole} on ${b.whole}, ${mode}: ${(Math.floor(r * 100) / 100).toFixed(2)} (${hexOf(over(x, ground))} on ${hexOf(ground)})`,
          use:
            f.value === "primary"
              ? "text-link: the same colour, dark enough for words"
              : "a pair of the theme, such as primary-foreground on primary or success on success-soft",
          sure: "likely",
        });
    }
  }
  // Style sheets: colours that are not the value of a name, and outlines taken away.
  for (const s of sheets.filter((x) => counts(x.file))) {
    const own = valuesOf(s.text);
    if (s.text.startsWith("/* Paradise UI: ") || isOurs(s.text)) continue;
    const text = s.text.replaceAll(/\/\*[\s\S]*?\*\//g, (m) => m.replaceAll(/[^\n]/g, " "));
    const lineOf = (i: number) => text.slice(0, i).split("\n").length;
    for (const m of text.matchAll(
      /([\w-]+)\s*:\s*([^;{}]*?(?:#[0-9a-fA-F]{3,8}\b|(?:rgb|hsl|oklch|oklab)a?\([^)]*\))[^;{}]*)/g,
    )) {
      const i = m.index;
      if (
        m[1]?.startsWith("--") ||
        own.some((v) => i >= v.start - 2 && i < v.end) ||
        /\bvar\(/.test(m[2] ?? "") ||
        /^(src|content)$/.test(m[1] ?? "")
      )
        continue;
      bad({
        area: "colours",
        rule: "style sheet",
        file: s.file,
        line: lineOf(i),
        now: cut(m[0].replaceAll(/\s+/g, " ")),
        use: m[1]?.includes("shadow")
          ? "var(--sh-box) or var(--sh-pop)"
          : "var(--primary), var(--muted) and so on",
        sure: "likely",
      });
    }
    count.colours.good += [...text.matchAll(/:\s*var\(--(\w[\w-]*)\)/g)].filter(
      (m) => `color-${m[1]}` in data.theme,
    ).length;
    for (const m of text.matchAll(/(?<![-\w])(font-size|border-radius)\s*:\s*(\d[^;}]*)/g))
      if (!/^(0|50%|100%|9999?px)/.test(m[2] ?? ""))
        bad({
          area: "shape",
          rule: "style sheet",
          file: s.file,
          line: lineOf(m.index),
          now: cut(m[0]),
          use: m[1] === "font-size" ? "the sizes of Tailwind" : "var(--r-control) or var(--r-box)",
          sure: "look",
        });
    for (const m of text.matchAll(/outline\s*:\s*(none|0)\b/g))
      if (!/:focus-visible[^{]*\{[^}]*(outline|box-shadow|border)/.test(text))
        bad({
          area: "focus",
          rule: "focus not shown",
          file: s.file,
          line: lineOf(m.index),
          now: m[0],
          use: "outline: 2px solid var(--ring) in :focus-visible",
          sure: "likely",
        });
  }
  for (const c of copies.values())
    if (!c.uses && !c.users.length) c.note = "Nobody imports it. It can go.";

  const areas = {} as Report["areas"];
  let sum = 0;
  let weight = 0;
  for (const a of Object.keys(AREAS) as Area[]) {
    const { good, bad: b } = count[a];
    const score = good + b ? Math.floor((good / (good + b)) * 100) : null;
    areas[a] = { good, bad: b, score };
    if (score !== null) {
      sum += score * AREAS[a][2];
      weight += AREAS[a][2];
    }
  }
  const seen = new Set<string>();
  return {
    tool: data.version,
    score: weight ? Math.round(sum / weight) : 0,
    areas,
    uses: Object.fromEntries(Object.entries(uses).sort()),
    copies: [...copies.values()].sort((a, b) => b.uses - a.uses || (a.file < b.file ? -1 : 1)),
    findings: findings
      .filter((f) => {
        const k = `${f.area}|${f.rule}|${f.file}|${f.line}|${f.now}`;
        return !seen.has(k) && seen.add(k);
      })
      .sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : a.line - b.line)),
    unread,
    files: names.filter(counts).length,
  };
}

const SURE = { sure: "sure", likely: "likely", look: "have a look" } as const;
/** The report to read: the scores, then every place with what takes its place. */
export function markdown(r: Report, before?: Report, title = "Paradise UI audit") {
  const out: string[] = [`# ${title}`, ""];
  const score = (n: number | null | undefined) =>
    n === null || n === undefined ? "none" : String(n);
  out.push(
    `${before ? `**${before.score} before, ${r.score} now**` : `**${r.score}** of 100`}, from ${r.files} files. Read from the code only: what a page does when it runs is not in it.`,
    "",
    before
      ? "| Area | Before | Now | Left to do | What it counts |"
      : "| Area | Score | Left to do | What it counts |",
    before ? "| --- | ---: | ---: | ---: | --- |" : "| --- | ---: | ---: | --- |",
  );
  for (const a of Object.keys(AREAS) as Area[]) {
    const x = r.areas[a];
    out.push(
      `| ${AREAS[a][0]} | ${before ? `${score(before.areas[a]?.score)} | ` : ""}${score(x.score)} | ${x.bad} | ${AREAS[a][1]} |`,
    );
  }
  out.push("");
  const copies = r.copies.filter((c) => c.file);
  if (copies.length) {
    out.push(
      "## Copies of shadcn parts",
      "",
      "Each is one swap that reaches every place that uses it. Start here.",
      "",
      "| File | Uses | Ours | What to know |",
      "| --- | ---: | --- | --- |",
    );
    for (const c of copies)
      out.push(`| \`${c.file}\` | ${c.uses} | ${c.part ?? "none"} | ${c.note || "Same names"} |`);
    out.push("");
  }
  for (const a of Object.keys(AREAS) as Area[]) {
    const list = r.findings.filter((f) => f.area === a);
    if (!list.length) continue;
    out.push(`## ${AREAS[a][0]}`, "");
    // The same thing in many places is one line.
    const groups = new Map<string, Finding[]>();
    for (const f of list) {
      const k = `${f.now}|${f.use}|${f.sure}`;
      groups.set(k, [...(groups.get(k) ?? []), f]);
    }
    for (const g of [...groups.values()].sort((x, y) => y.length - x.length)) {
      const [f] = g as [Finding];
      const places = new Map<string, number[]>();
      for (const x of g) places.set(x.file, [...(places.get(x.file) ?? []), x.line]);
      const where = [...places]
        .map(([file, lines]) => (lines[0] ? `${file}:${lines.join(",")}` : file))
        .join(" · ");
      out.push(
        `- \`${f.now.replaceAll("`", "'")}\` -> ${f.use}${f.part ? ` (part \`${f.part}\`)` : ""}, ${SURE[f.sure]}${g.length > 1 ? `, ${g.length} times` : ""}`,
        `  ${where}`,
      );
    }
    out.push("");
  }
  if (Object.keys(r.uses).length)
    out.push(
      "## Already from Paradise UI",
      "",
      Object.entries(r.uses)
        .map(([k, n]) => `${k} (${n})`)
        .join(", "),
      "",
    );
  if (r.unread.length) out.push("## Could not be read", "", ...r.unread.map((u) => `- ${u}`), "");
  return `${out.join("\n").trimEnd()}\n`;
}
/** For the screen of a person: the scores and the largest pieces of work. */
export function summary(r: Report, before?: Report) {
  const bar = (n: number | null) =>
    n === null
      ? "  nothing to count"
      : `${"#".repeat(Math.round(n / 5)).padEnd(20, ".")} ${String(n).padStart(3)}`;
  const lines = [`${before ? `${before.score} before, ${r.score} now` : r.score}, of 100`, ""];
  for (const a of Object.keys(AREAS) as Area[]) {
    const old = before?.areas[a]?.score;
    lines.push(
      `  ${AREAS[a][0].padEnd(15)} ${bar(r.areas[a].score)}${before && old !== null && old !== undefined ? `  (was ${old})` : ""}${r.areas[a].bad ? `  ${r.areas[a].bad} left` : ""}`,
    );
  }
  return lines.join("\n");
}
