// @vitest-environment node
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, expect, test } from "vite-plus/test";
import { frameworkAt } from "../cli/create";
import { type Data, FIRST, type Look } from "../cli/data";
import { ALL_FRAMEWORKS, type Framework } from "../cli/frameworks";
import { intoHead, loadHtml, showHtml, wear } from "../cli/html";
import type { Changes } from "../cli/parts";
import { context, starterOf } from "../cli/starter";
import { PARTS } from "../html/docs";
import { HTML_GROUPS, HTML_PARTS, HTML_SCREENS } from "../html/items";
import { pack } from "../tools/html";

const UI = resolve(import.meta.dirname, "..");
const dir = mkdtempSync(join(tmpdir(), "html-"));
const DATA = {
  address: "https://ui.example.com",
  styles: [],
  accents: [],
  densities: [],
} as unknown as Data;
beforeAll(() => {
  pack(join(dir, "html"));
  process.env.PARADISE_HTML_PACK = join(dir, "html");
}, 120_000);
afterAll(() => rmSync(dir, { recursive: true, force: true }));
let count = 0;
function app(id: string, files: Record<string, string>, asked: Partial<Look> = {}) {
  const root = join(dir, `app-${(count += 1)}`);
  mkdirSync(root, { recursive: true });
  write(root, new Map(Object.entries(files)));
  return context({
    data: DATA,
    fw: ALL_FRAMEWORKS.find((f) => f.id === id) as Framework,
    look: { ...FIRST, ...asked },
    asked,
    pm: "pnpm",
    root,
    name: "yard",
    run: "paradise-ui",
  });
}
const write = (root: string, changes: Changes) => {
  for (const [f, text] of changes)
    if (text === null) rmSync(join(root, f), { force: true });
    else {
      mkdirSync(join(root, f, ".."), { recursive: true });
      writeFileSync(join(root, f), text);
    }
};
const text = (c: { changes: Changes }, f: string) => String(c.changes.get(f) ?? "");
const PAGE = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Yard</title>
    <link rel="stylesheet" href="own.css" />
  </head>
  <body></body>
</html>
`;
const VITE = PAGE.replace("<body></body>", '<body><div id="app"></div></body>');
const IDS = ["html", "php", "laravel-blade", "livewire", "vue", "svelte"];
const START: Record<string, Record<string, string>> = {
  "laravel-blade": { ".env": "APP_NAME=Laravel\n", "resources/views/welcome.blade.php": PAGE },
  livewire: { ".env": "APP_NAME=Laravel\n", "resources/views/welcome.blade.php": PAGE },
  vue: { "index.html": VITE, "tsconfig.json": "{}", "src/App.vue": "old" },
  svelte: { "index.html": VITE, "tsconfig.json": "{}", "src/App.svelte": "old" },
};

test("every part is there to copy in all three ways, and has words of its own", () => {
  expect(Object.keys(HTML_PARTS).sort()).toEqual(PARTS);
  for (const [id, p] of Object.entries(HTML_PARTS)) {
    for (const end of ["html", "php", "blade.php"])
      expect(existsSync(join(UI, `html/docs/${id}.${end}`)), `${id}.${end}`).toBe(true);
    expect(existsSync(join(UI, `registry/paradise/ui/${p.react}.tsx`)), id).toBe(true);
    expect(HTML_GROUPS, id).toContain(p.group);
    expect([p.about, ...p.notes].join(" "), id).not.toMatch(/[\u2013\u2014]/);
  }
  const d = loadHtml();
  for (const [id, p] of Object.entries(d.parts)) {
    // Parts without a Blade file of their own would be a line that Laravel does not know.
    expect(p.blade.length, id).toBeGreaterThan(0);
    for (const b of p.blade) expect(d.blade[b], `${id} takes ${b}`).toBeDefined();
  }
  for (const [name, b] of Object.entries(d.blade))
    for (const u of b.uses) expect(d.blade[u], `${name} takes ${u}`).toBeDefined();
});
test("a new app of every kind is whole, and a second init has nothing to do", async () => {
  for (const id of IDS) {
    const c = app(id, START[id] ?? {}, { style: "steel", accent: "navy", mode: "dark" });
    const s = await starterOf(id);
    await s.prepare?.(c);
    await s.setup?.(c);
    await s.example?.(c);
    for (const [f, t] of c.changes)
      if (typeof t === "string" && !f.includes("paradise/")) {
        expect(t, f).not.toMatch(/\{\{\w+\}\}/);
        expect(t, f).not.toMatch(/\.ts\.net|\/home\//);
      }
    const pages = [...c.changes.values()].filter((t) => typeof t === "string" && /<html /.test(t));
    expect(pages.length, id).toBeGreaterThan(0);
    for (const page of pages) {
      expect(page, id).toMatch(/<html[^\n]* class="dark"/);
      expect(page, id).toContain('data-style="steel"');
      expect(page, id).toContain('data-accent="navy"');
      expect(page, id).toMatch(/paradise\/paradise\.css|<x-pd\.head|pd\\head/);
    }
    expect(text(c, "README.md"), id).toContain("## Licence");
    expect(text(c, "AGENTS.md"), id).toContain("paradise-ui show");
    expect([...c.changes.keys()].filter((f) => f.endsWith("paradise.css")).length, id).toBe(1);
    write(c.root, c.changes);
    const again = context({ ...c, asked: {} });
    await s.setup?.(again);
    expect([...again.changes.keys()], id).toEqual([]);
    expect(again.lines, id).toEqual([]);
  }
});
test("a page that is there gets two lines before its own, and another style changes one word", async () => {
  const s = await starterOf("html");
  const c = app("html", { "index.html": PAGE }, { style: "pop" });
  await s.setup?.(c);
  const page = text(c, "index.html");
  expect(page).toContain(
    '    <title>Yard</title>\n    <link rel="stylesheet" href="paradise/paradise.css">\n    <script src="paradise/paradise.js"></script>\n    <link rel="stylesheet" href="own.css" />',
  );
  expect(page).toContain('<html lang="en" data-style="pop" data-accent="red">');
  write(c.root, c.changes);
  const other = context({ ...c, asked: { style: "linen" }, look: { ...FIRST, style: "linen" } });
  await s.setup?.(other);
  expect(text(other, "index.html")).toBe(page.replace('"pop"', '"linen"'));
  expect([...other.changes.keys()]).toEqual(["index.html"]);
  const none = app("html", { "index.html": "<p>half a page" });
  await s.setup?.(none);
  expect(none.lines.join()).toContain("<head>");
});
test("the look goes on <html> and leaves what a template works out alone", () => {
  const blade = `<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => $dark])>`;
  expect(wear(blade, { style: "steel" })).toBe(blade.replace(/>$/, ' data-style="steel">'));
  expect(wear('<html class="a dark b">', { mode: "light" })).toBe('<html class="a b">');
  expect(wear('<html data-density="roomy">', { density: null })).toBe("<html>");
  const own = '<html class="{{ $theme }}">';
  expect(wear(own, { mode: "dark" })).toBe(own);
  expect(intoHead("<p>", ["x"])).toBe("<p>");
});
test("in Laravel a part brings the components it writes, and one somebody changed stays", async () => {
  const s = await starterOf("laravel-blade");
  const at = "resources/views/components/pd/";
  const c = app("laravel-blade", {
    "composer.json": '{"require":{"laravel/framework":"^13.0"}}',
    "resources/views/layouts/app.blade.php": PAGE,
    "resources/views/mail/order.blade.php": PAGE,
    [`${at}icon.blade.php`]: "mine",
  });
  await s.add?.(c, ["menu", "pagination"]);
  const files = [...c.changes.keys()];
  for (const f of ["menu/index", "menu/item", "menu/line", "button", "head", "pagination"])
    expect(files).toContain(`${at}${f}.blade.php`);
  expect(files).not.toContain(`${at}icon.blade.php`);
  expect(files).not.toContain(`${at}dialog/index.blade.php`);
  expect(files).toContain("resources/views/vendor/pagination/tailwind.blade.php");
  expect(files).toContain("resources/views/vendor/livewire/tailwind.blade.php");
  expect(c.lines.join()).toMatch(/NOT replaced.*icon\.blade\.php/);
  expect(process.exitCode).toBe(2);
  process.exitCode = 0;
  expect(text(c, "resources/views/layouts/app.blade.php")).toContain("<x-pd.head />");
  expect(files).not.toContain("resources/views/mail/order.blade.php");
  await expect(async () => s.add?.(c, ["abacus"])).rejects.toThrow(/no part "abacus"/);
});
test("knows what a page without React is made with", () => {
  const at = (files: Record<string, string>) => frameworkAt(app("html", files).root)?.id;
  const deps = (o: object) => ({ "package.json": JSON.stringify({ dependencies: o }) });
  const php = (o: object) => ({ "composer.json": JSON.stringify({ require: o }) });
  expect(at({ "index.html": PAGE })).toBe("html");
  expect(at({ "index.php": "<?php" })).toBe("php");
  expect(at({ "index.html": PAGE, ...deps({ vite: "8", vue: "3" }) })).toBe("vue");
  expect(at({ "index.html": PAGE, ...deps({ vite: "8", svelte: "5" }) })).toBe("svelte");
  expect(at(php({ "laravel/framework": "13" }))).toBe("laravel-blade");
  expect(at({ ...php({ "laravel/framework": "13" }), ...deps({ vite: "8" }) })).toBe(
    "laravel-blade",
  );
  expect(at({ ...php({ "laravel/framework": "13" }), ...deps({ vue: "3" }) })).toBe(
    "laravel-blade",
  );
  expect(at(php({ "laravel/framework": "13", "livewire/livewire": "4" }))).toBe("livewire");
  expect(at({ "index.html": PAGE, ...deps({ react: "19" }) })).toBeUndefined();
});
test("show has the lines to copy in the words of the project", () => {
  expect(showHtml("dialog", "html")).toContain('command="show-modal"');
  expect(showHtml("dialog", "php")).toContain("pd\\dialog(");
  expect(showHtml("dialog", "blade")).toContain("<x-pd.dialog");
  expect(() => showHtml("dialogue", "html")).toThrow(/Do you mean dialog/);
  for (const id of PARTS) expect(showHtml(id, "html"), id).not.toMatch(/%[A-Z]+%/);
});
test("the licence of the letters goes along with them", () => {
  const at = join(dir, "html/paradise/fonts");
  for (const f of ["archivo", "geist-mono"])
    expect(readFileSync(join(at, `OFL-${f}.txt`), "utf8")).toContain("SIL OPEN FONT LICENSE");
});
test("every screen of React is there in all three ways", () => {
  const blocks = readdirSync(join(UI, "registry/paradise/blocks"));
  expect(Object.keys(HTML_SCREENS).sort()).toEqual(
    blocks.filter((b) => !b.startsWith("loading-")).sort(),
  );
  for (const [id, p] of Object.entries(HTML_SCREENS)) {
    for (const end of ["html", "php", "blade.php"])
      expect(existsSync(join(UI, `html/screens/${id}.${end}`)), `${id}.${end}`).toBe(true);
    // A script in the page itself would not run where a site lets none.
    for (const end of ["html", "php", "blade.php"])
      expect(readFileSync(join(UI, `html/screens/${id}.${end}`), "utf8"), id).not.toMatch(
        /<script>|\son[a-z]+="/,
      );
    expect([p.about, ...p.notes].join(" "), id).not.toMatch(/[\u2013\u2014]/);
  }
  const d = loadHtml();
  for (const [id, p] of Object.entries(d.screens))
    for (const b of p.blade) expect(d.blade[b], `${id} takes ${b}`).toBeDefined();
});
test("a screen comes into a project with the files it needs, and a changed one stays", async () => {
  const html = await starterOf("html");
  const c = app("html", { "index.html": PAGE });
  await html.add?.(c, ["orders"]);
  for (const f of [
    "screens/orders.html",
    "screens/orders.js",
    "screens/orders.css",
    "screens/app.css",
  ])
    expect([...c.changes.keys()]).toContain(f);
  expect([...c.changes.keys()].filter((f) => f.endsWith(".php"))).toEqual([]);
  const php = await starterOf("php");
  const p = app("php", { "index.php": "<?php", "screens/orders.php": "mine" });
  await php.add?.(p, ["orders"]);
  expect([...p.changes.keys()]).toContain("screens/_app.php");
  expect([...p.changes.keys()]).toContain("paradise.php");
  expect([...p.changes.keys()]).not.toContain("screens/orders.php");
  expect(p.lines.join()).toMatch(/NOT replaced.*orders\.php/);
  process.exitCode = 0;
  const blade = await starterOf("laravel-blade");
  const l = app("laravel-blade", { "composer.json": '{"require":{"laravel/framework":"^13.0"}}' });
  await blade.add?.(l, ["orders"]);
  const files = [...l.changes.keys()];
  for (const f of [
    "resources/views/screens/orders.blade.php",
    "resources/views/components/screen/frame.blade.php",
    "resources/views/components/pd/data-table/index.blade.php",
    "resources/views/components/pd/head.blade.php",
    "public/paradise/screens/orders.js",
  ])
    expect(files).toContain(f);
  expect(l.lines.join()).toContain("Route::view('/screens/orders', 'screens.orders');");
  expect(showHtml("orders", "php")).toContain("orders.php:");
});
test("every file a screen links to is in the app, and only the screens asked for", async () => {
  const s = await starterOf("html");
  const bare = app("html", { "index.html": PAGE });
  await s.setup?.(bare);
  expect([...bare.changes.keys()].filter((f) => f.includes("screens/"))).toEqual([]);
  const c = app("html", { "index.html": PAGE });
  await s.add?.(c, Object.keys(HTML_SCREENS));
  write(c.root, c.changes);
  for (const id of Object.keys(HTML_SCREENS)) {
    const page = readFileSync(join(c.root, `screens/${id}.html`), "utf8");
    // Links between screens and sources a script fills in are not files that must be there.
    for (const [, to] of page.matchAll(/<(?:link|script)[^>]*?\s(?:href|src)="([^"#?:]+)"/g))
      expect(existsSync(join(c.root, "screens", to ?? "")), `${id} links ${to}`).toBe(true);
  }
});
