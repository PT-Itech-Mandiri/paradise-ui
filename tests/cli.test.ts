// @vitest-environment node
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, beforeEach, expect, test, vi } from "vite-plus/test";
import { audit } from "../cli/audit";
import { create, dress, framework, frameworkAt, official } from "../cli/create";
import { themeCss, valuesOf } from "../cli/css";
import { FIRST, type Look } from "../cli/data";
import { ALL_FRAMEWORKS, FRAMEWORK_GROUPS, FRAMEWORKS, startWords } from "../cli/frameworks";
import { TOOLS } from "../cli/tools";
import { llms, llmsFull } from "../cli/llms";
import { diff, init, migrate, plan, write } from "../cli/migrate";
import { add, type Changes } from "../cli/parts";
import { setupReact } from "../cli/react";
import { context, filesOf, starterOf } from "../cli/starter";
import { project } from "../cli/project";
import { PROMPTS, promptFor, promptForPart, wordsFor } from "../cli/prompts";
import { ITEMS } from "../docs/items";
import { OTHER_LETTERS, PART_IDS, WORDS } from "../docs/words";
import { CORE_CSS } from "../themes/css";
import { data } from "../tools/cli";

const DATA = data();
const LOOK: Look = { style: "steel", accent: "navy", density: null, mode: "light" };
const made: string[] = [];
afterAll(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })));

const BUTTON = `import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva("inline-flex rounded-md", {
  variants: {
    variant: { default: "bg-primary", outline: "border", ghost: "", secondary: "", destructive: "", link: "" },
    size: { default: "h-9", sm: "h-8", lg: "h-10", icon: "size-9" },
  },
  defaultVariants: { variant: "default", size: "default" },
})
function Button({ className, variant, size, asChild = false, ...props }: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button"
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />
}
export { Button, buttonVariants }
`;
const DIALOG = `import * as Primitive from "@radix-ui/react-dialog"
export const Dialog = Primitive.Root
export const DialogContent = Primitive.Content
export const DialogTitle = Primitive.Title
`;
const FILES: Record<string, string> = {
  "package.json": JSON.stringify({
    name: "shop",
    dependencies: { react: "^19.2.0", "react-dom": "^19.2.0", "@radix-ui/react-slot": "^1.2.0" },
    devDependencies: { tailwindcss: "^4.1.0", typescript: "^5.9.0" },
  }),
  "tsconfig.json": `{
  // A remark, as they stand in real ones.
  "compilerOptions": { "jsx": "react-jsx", "strict": true, "paths": { "@/*": ["./src/*"] } },
}`,
  "src/index.css": `@import "tailwindcss";
@custom-variant dark (&:is(.dark *));
:root { --primary: #123456; --paper: #fff; }
.dark { --primary: #abcdef; }
@theme inline { --color-primary: var(--primary); --color-paper: var(--paper); }
`,
  "src/lib/utils.ts": "export const cn = (...a: unknown[]) => a.filter(Boolean).join(' ')\n",
  "src/components/ui/button.tsx": BUTTON,
  "src/components/ui/dialog.tsx": DIALOG,
  "src/app.tsx": `import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"

export function App() {
  return (
    <main className="bg-[#123456] text-white">
      <form onSubmit={(e) => e.preventDefault()}>
        <input placeholder="Name" />
        <Button variant="outline">Save</Button>
        <Button type="button" onClick={() => alert("no")}>Cancel</Button>
      </form>
      <Button asChild variant="ghost"><a href="/list">All orders</a></Button>
      <Dialog><DialogContent><DialogTitle>Sure?</DialogTitle></DialogContent></Dialog>
    </main>
  )
}
`,
};
const git = (root: string, ...a: string[]) =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...a], {
    cwd: root,
    encoding: "utf8",
  }).trim();
function shop(over: Record<string, string | null> = {}, commit = true) {
  const root = mkdtempSync(join(tmpdir(), "paradise-shop-"));
  made.push(root);
  for (const [f, text] of Object.entries({ ...FILES, ...over })) {
    if (text === null) continue;
    mkdirSync(dirname(join(root, f)), { recursive: true });
    writeFileSync(join(root, f), text);
  }
  git(root, "init", "-q", "-b", "main");
  if (commit) {
    git(root, "add", "-A");
    git(root, "commit", "-qm", "start");
  }
  return root;
}
const read = (root: string, f: string) => readFileSync(join(root, f), "utf8");
const go = (root: string, take: string[] = [], branch = "paradise-ui") =>
  migrate(project(root), DATA, LOOK, {
    take: new Set(take),
    branch,
    install: false,
    say: () => undefined,
  });
beforeEach(() => {
  for (const [k, v] of Object.entries({
    GIT_AUTHOR_NAME: "t",
    GIT_AUTHOR_EMAIL: "t@example.com",
    GIT_COMMITTER_NAME: "t",
    GIT_COMMITTER_EMAIL: "t@example.com",
  }))
    process.env[k] = v;
});

test("moves only from a clean tree, and from one that has a commit", () => {
  const root = shop();
  writeFileSync(join(root, "src/new.ts"), "export {}\n");
  expect(() => go(root)).toThrow(/not committed[\s\S]*Nothing was changed/);
  expect(git(root, "branch", "--show-current")).toBe("main");
  expect(git(root, "branch", "--list", "paradise-ui")).toBe("");
  expect(() => go(shop({}, false))).toThrow(/no commit yet/);
});
test("looking first changes nothing", () => {
  const root = shop();
  const r = plan(project(root), DATA, LOOK, { take: new Set(), types: false });
  expect(diff(project(root), r.changes)).toContain("src/paradise.css");
  audit(project(root), DATA);
  expect(git(root, "status", "--porcelain")).toBe("");
  expect(git(root, "branch", "--list")).toBe("* main");
});
test("does the safe part on a branch, and a second run finds nothing more", () => {
  const root = shop();
  const r = go(root);
  expect(r.committed).toBe(true);
  expect(r.swapped).toContain("button");
  expect(git(root, "branch", "--show-current")).toBe("paradise-ui");
  expect(git(root, "status", "--porcelain")).toBe("");
  const code = read(root, "src/app.tsx");
  // A plain button in a form sends it, ours only when told.
  expect(code).toContain('<Button type="submit" variant="outline">Save');
  expect(code).toMatch(/<Button type="button" onClick/);
  expect(code).toMatch(
    /<a href="\/list" className=\{buttonVariants\(\{ variant: "ghost" \}\)\}>|<a className=\{buttonVariants\(\{ variant: "ghost" \}\)\} href="\/list">/,
  );
  expect(code).not.toContain("asChild");
  // The names differ, so this one is left, with the reason.
  expect(read(root, "src/components/ui/dialog.tsx")).toBe(DIALOG);
  const css = read(root, "src/index.css");
  expect(css).toContain("--paper: #fff");
  expect(css).not.toContain("--primary: #123456");
  const head = git(root, "rev-parse", "HEAD");
  const again = go(root);
  expect(again.changes.size).toBe(0);
  expect(git(root, "rev-parse", "HEAD")).toBe(head);
  git(root, "switch", "-q", "main");
  expect(read(root, "src/components/ui/button.tsx")).toBe(BUTTON);
  expect(() => go(root)).toThrow(/paradise-ui is there already/);
});
test("keeps a part that was changed here, and says so; takes it when asked", () => {
  const root = shop();
  const mine = BUTTON.replace('link: "" }', 'link: "", calendar: "size-11" }');
  writeFileSync(join(root, "src/components/ui/button.tsx"), mine);
  git(root, "commit", "-qam", "a button for the calendar");
  const r = go(root);
  expect(r.swapped).not.toContain("button");
  expect(read(root, "src/components/ui/button.tsx")).toBe(mine);
  expect(r.left.find((l) => l.what.startsWith("Button"))?.why).toMatch(/calendar/);
  const taken = go(root, ["button"]);
  expect(taken.swapped).toContain("button");
  expect(read(root, "src/components/ui/button.tsx")).not.toBe(mine);
});
test("a button in use with a word ours does not have is never swapped", () => {
  const root = shop({
    "src/other.tsx": `import { Button } from "@/components/ui/button"\nexport const B = () => <Button variant="calendar">3</Button>\n`,
    "src/components/ui/button.tsx": BUTTON.replace('link: "" }', 'link: "", calendar: "" }'),
  });
  const r = go(root, ["button"]);
  expect(r.swapped).not.toContain("button");
  expect(r.left.map((l) => l.why).join()).toContain('variant="calendar"');
});
test("a link in a button keeps what the button gave it", () => {
  const root = shop({
    "src/links.tsx": `import { Button } from "@/components/ui/button"
export const L = ({ busy }: { busy: boolean }) => (
  <>
    <Button asChild size="icon" aria-label="Back"><a href="/">x</a></Button>
    <Button asChild disabled={busy}><button type="submit" data-test="go">Go</button></Button>
  </>
)
`,
  });
  expect(go(root).swapped).toContain("button");
  const code = read(root, "src/links.tsx");
  expect(code).toMatch(
    /<a aria-label="Back" className=\{buttonVariants\(\{ size: "icon" \}\)\} href="\/">/,
  );
  expect(code).toMatch(
    /<button disabled=\{busy\} className=\{buttonVariants\(\)\} type="submit" data-test="go">/,
  );
});
test("puts a part in, and moves the old one aside with everybody who uses it", () => {
  const root = shop();
  go(root);
  const kept: Changes = new Map();
  expect(add(project(root), DATA, ["dialog"], kept).kept).toEqual(["src/components/ui/dialog.tsx"]);
  expect(kept.has("src/components/ui/dialog.tsx")).toBe(false);
  const c: Changes = new Map();
  add(project(root), DATA, ["alert-dialog", "dialog"], c, { aside: true });
  write(project(root), c);
  expect(read(root, "src/components/ui/old/dialog.tsx")).toBe(DIALOG);
  expect(read(root, "src/app.tsx")).toContain('from "@/components/ui/old/dialog"');
  expect(read(root, "src/components/ui/dialog.tsx")).toContain("DialogBody");
  // Ours do not follow the old one, though it is they who import it.
  expect(read(root, "src/components/ui/alert-dialog.tsx")).toContain('"@/components/ui/dialog"');
});
test("a panel in the colour of a light sidebar stays readable when the new sidebar is dark", () => {
  const panel = `export const Panel = () => (
  <aside className="border-l border-sidebar-border bg-sidebar p-4">
    <p className="text-muted-foreground">Size</p>
  </aside>
)
`;
  const menu = `export const Menu = () => <nav className="bg-sidebar text-sidebar-foreground">Home</nav>\n`;
  const css = (FILES["src/index.css"] ?? "")
    .replace(
      ":root {",
      ":root { --background: #faf9f5; --card: #ffffff; --muted: #eeeeee; --sidebar: #fdfdfc;",
    )
    .replace("--color-paper", "--color-sidebar: var(--sidebar); --color-paper");
  const files = { "src/index.css": css, "src/panel.tsx": panel, "src/menu.tsx": menu };
  const dark = (root: string) =>
    audit(project(root), DATA).findings.filter(
      (f) => f.area === "contrast" && f.file === "src/panel.tsx",
    );
  const root = shop(files);
  expect(dark(root)).toEqual([]);
  const r = go(root);
  expect(read(root, "src/panel.tsx")).toContain("border-l border-border bg-card p-4");
  expect(read(root, "src/menu.tsx")).toBe(menu);
  expect(r.done.join()).toContain("src/panel.tsx");
  expect(dark(root)).toEqual([]);
  // Without that step the audit would have said so, for the words inside and for those that only inherit.
  writeFileSync(join(root, "src/panel.tsx"), panel);
  expect(dark(root).length).toBe(2);
});
test("the contrast of a thin colour is measured as thin", () => {
  const root = shop({
    "src/thin.tsx": `export const A = () => (
  <><p className="bg-black/[0.07] text-black">a</p><p className="bg-black/[7%] text-black">b</p><p className="bg-black/7 text-black">c</p><p className="bg-black/90 text-black">d</p></>
)
`,
  });
  const low = audit(project(root), DATA).findings.filter(
    (f) => f.area === "contrast" && f.file === "src/thin.tsx",
  );
  expect(low.map((f) => f.now.split(",")[0])).toEqual(["text-black on bg-black/90"]);
});
test("stops with a reason where it cannot help", () => {
  const none = mkdtempSync(join(tmpdir(), "paradise-none-"));
  made.push(none);
  expect(() => project(none)).toThrow(/no package.json/);
  const pkg = (o: object) => ({ "package.json": JSON.stringify({ name: "x", ...o }) });
  const stops = (root: string) => {
    expect(() => init(project(root), DATA, LOOK)).toThrow(/./);
    try {
      go(root);
    } catch (e) {
      expect(git(root, "status", "--porcelain")).toBe("");
      expect(git(root, "branch", "--list")).toBe("* main");
      return (e as Error).message;
    }
    return "";
  };
  expect(stops(shop(pkg({ dependencies: { vue: "^3" } })))).toMatch(/no React/);
  const v = (react: string, tailwindcss?: string) =>
    pkg({
      dependencies: { react },
      devDependencies: { typescript: "^5", ...(tailwindcss && { tailwindcss }) },
    });
  expect(stops(shop(v("^18.3.0", "^4.1.0")))).toMatch(/React 18/);
  expect(stops(shop(v("^19.0.0", "^3.4.0")))).toMatch(/Tailwind( CSS)? 3/);
  expect(stops(shop({ ...v("^19.0.0"), "src/index.css": "body{}" }))).toMatch(/Tailwind/);
});
test("the audit names what is there, where, and what takes its place", () => {
  const root = shop();
  const before = audit(project(root), DATA);
  const has = (rule: RegExp, now: RegExp) =>
    before.findings.find((f) => rule.test(f.rule) && now.test(f.now) && f.line > 0);
  expect(before.copies.map((c) => c.part)).toEqual(expect.arrayContaining(["button", "dialog"]));
  expect(has(/colour/, /bg-\[#123456\]/)?.file).toBe("src/app.tsx");
  expect(has(/pop-up/, /alert\(\)/)?.part).toBe("toast");
  expect(before.findings.some((f) => f.area === "labels")).toBe(true);
  const one = audit(project(root), DATA, new Map(), "src/app.tsx");
  expect(one.files).toBe(1);
  expect(new Set(one.findings.map((f) => f.file))).toEqual(new Set(["src/app.tsx"]));
  go(root);
  const after = audit(project(root), DATA);
  expect(after.score).toBeGreaterThan(before.score);
  expect(after.areas.parts.score).toBeGreaterThan(before.areas.parts.score ?? 0);
});
/** What `create-vite --template react-ts` makes, as far as the starter touches it. */
const VITE: Record<string, string> = {
  "package.json": JSON.stringify({
    name: "app",
    private: true,
    type: "module",
    scripts: { dev: "vite", build: "tsc -b && vite build" },
    dependencies: { react: "^19.2.0", "react-dom": "^19.2.0" },
    devDependencies: { "@vitejs/plugin-react": "^6.0.0", typescript: "~6.0.0", vite: "^8.0.0" },
  }),
  "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>app</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
  "tsconfig.json": `{
  "files": [],
  "references": [{ "path": "./tsconfig.app.json" }]
}
`,
  "tsconfig.app.json": `{
  "compilerOptions": {
    /* Bundler mode */
    "jsx": "react-jsx"
  },
  "include": ["src"]
}
`,
  "vite.config.ts": `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})
`,
  "src/main.tsx": `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
`,
  "src/index.css": ":root { --accent: #aa3bff; }\n",
  "src/App.css": ".counter { color: #aa3bff; }\n",
  "src/App.tsx": "export default function App() { return <button>0</button> }\n",
};
function folder(files: Record<string, string>) {
  const root = join(mkdtempSync(join(tmpdir(), "paradise-new-")), "app");
  made.push(dirname(root));
  for (const [f, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, f)), { recursive: true });
    writeFileSync(join(root, f), text);
  }
  return root;
}
test("a new app is one that the audit has nothing to say about", { timeout: 120_000 }, async () => {
  for (const style of DATA.styles.map((s) => s.id)) {
    const root = folder(VITE);
    const mode = style === "pop" ? "dark" : "light";
    const c = await dress(DATA, root, framework("vite"), { ...LOOK, style, mode }, "pnpm");
    const r = audit(project(root), DATA);
    expect(
      r.findings.filter((f) => f.sure !== "look").map((f) => `${f.file}:${f.line} ${f.now}`),
      style,
    ).toEqual([]);
    expect(r.score).toBe(100);
    const texts = [...c.changes].filter((e): e is [string, string] => e[1] !== null);
    expect(texts.filter(([, t]) => /\{\{\w+\}\}/.test(t)).map(([f]) => f)).toEqual([]);
    expect(read(root, "README.md")).toContain("## Licence");
    // What was made is there to `init` as well, and it finds nothing left to do.
    expect(init(project(root), DATA, {}).changes.size).toBe(0);
  }
});
test("makes nothing in a folder that has something in it, or with a name npm refuses", async () => {
  const vite = framework("vite");
  const none = () => undefined;
  await expect(create(DATA, shop(), vite, LOOK, "pnpm", none)).rejects.toThrow(
    /not empty|cannot be the name/,
  );
  await expect(create(DATA, "/tmp/My App", vite, LOOK, "pnpm", none)).rejects.toThrow(
    /small letters/,
  );
  expect(() => framework("angular")).toThrow(/no starter "angular"[\s\S]*vite/);
});
test("every framework in the list has what the command and the site need", async () => {
  const ids = ALL_FRAMEWORKS.map((f) => f.id);
  expect(new Set(ids).size).toBe(ids.length);
  for (const f of ALL_FRAMEWORKS) {
    expect(Object.keys(FRAMEWORK_GROUPS), f.id).toContain(f.group);
    expect([f.about, f.added, ...f.works, ...f.not].join(" "), f.id).not.toMatch(/[\u2013\u2014]/);
    expect(f.docs).toMatch(/^https:/);
    if (f.made.by !== "own") expect(f.made.args.join(" "), f.id).toContain("{name}");
    for (const pm of TOOLS) {
      expect(official(f, "shop", pm).join(" ")).not.toMatch(/[{}]/);
      expect(startWords(f, pm)).not.toMatch(/[{}]/);
    }
    if (!f.ready) continue;
    const text = promptFor("new", wordsFor(DATA), FIRST, { tool: "npm", fw: f });
    expect(text, f.id).toContain(`--framework ${f.id}`);
    expect(text).toContain(startWords(f, "npm"));
  }
  expect(FRAMEWORKS[0]?.id).toBe("viteplus");
});
test("the tool is the project's own, and vp where nothing says", () => {
  const pm = (files: Record<string, string>) => project(folder({ ...VITE, ...files })).pm;
  const plus = { "package.json": '{"devDependencies":{"vite-plus":"1"}}' };
  const bin = mkdtempSync(join(tmpdir(), "paradise-vp-"));
  made.push(bin);
  vi.stubEnv("npm_config_user_agent", "pnpm/10 node/24");
  vi.stubEnv("PATH", bin);
  try {
    expect(pm({})).toBe("pnpm");
    expect(pm({ ...plus, "package-lock.json": "{}" })).toBe("npm");
    writeFileSync(join(bin, process.platform === "win32" ? "vp.cmd" : "vp"), "");
    expect(pm({})).toBe("vp");
    expect(pm({ "yarn.lock": "" })).toBe("yarn");
    expect(pm({ ...plus, "package-lock.json": "{}" })).toBe("vp");
    vi.stubEnv("npm_config_user_agent", "bun/1.3");
    expect(pm({})).toBe("bun");
  } finally {
    vi.unstubAllEnvs();
  }
  expect(official(framework("next"), "shop", "vp").slice(0, 2)).toEqual(["vp", "dlx"]);
  expect(official(framework("next"), "shop", "vp")).toContain("--use-pnpm");
  expect(startWords(framework("vite"), "vp")).toBe("vp run dev");
  expect(startWords(framework("viteplus"), "vp")).toBe("vp dev");
});
test("init puts the path @/ into a Vite project that has none, and leaves one alone that has its own", () => {
  const tailwind = { ...VITE, "src/index.css": '@import "tailwindcss";\n' };
  const pkg = JSON.parse(VITE["package.json"] ?? "") as { devDependencies: Record<string, string> };
  const on = (files: Record<string, string>) => {
    const root = folder(files);
    const fw = framework("vite");
    const c = context({
      data: DATA,
      fw,
      look: LOOK,
      asked: {},
      pm: "pnpm",
      root,
      name: "app",
      run: "x",
    });
    return { c, run: () => setupReact(c) };
  };
  const with4 = (vite: string) => ({
    ...tailwind,
    "package.json": JSON.stringify({
      ...pkg,
      devDependencies: { ...pkg.devDependencies, vite, tailwindcss: "^4.1.0" },
    }),
  });
  const now = on(with4("^8.0.0"));
  now.run();
  expect(now.c.changes.get("vite.config.ts")).toContain("tsconfigPaths: true");
  expect(now.c.changes.get("tsconfig.app.json")).toContain('"@/*": ["./src/*"]');
  expect(now.c.changes.get("components.json")).toContain("@/components");
  // The commands themselves, which come without the notes of a starter.
  const root = folder(with4("^8.0.0"));
  const r = init(project(root), DATA, LOOK);
  expect(r.done.join()).toContain('the path "@/"');
  write(project(root), r.changes);
  expect(read(root, "vite.config.ts")).toContain("tsconfigPaths: true");
  expect(init(project(root), DATA, {}).changes.size).toBe(0);
  const moved = plan(project(folder(with4("^8.0.0"))), DATA, LOOK, {
    take: new Set(),
    types: false,
  });
  expect(moved.changes.get("tsconfig.json")).toContain('"@/*": ["./src/*"]');
  const seven = on(with4("^7.1.0"));
  seven.run();
  expect(seven.c.changes.get("vite.config.ts")).toContain('fileURLToPath(new URL("./src"');
  const own = on({
    ...with4("^8.0.0"),
    "tsconfig.app.json": '{ "compilerOptions": { "paths": { "app/*": ["./src/*"] } } }',
  });
  expect(own.run).toThrow(/Nothing was changed/);
  expect(own.c.changes.size).toBe(0);
});
test("no part needs a newer language than ES2022, which most frameworks set", () => {
  const newer =
    /\.(?:toSorted|toReversed|toSpliced|findLast|findLastIndex)\(|\b(?:Object|Map)\.groupBy\(|Promise\.withResolvers/;
  const at = Object.entries(DATA.parts).filter(([, p]) => p.files.some((f) => newer.test(f.text)));
  expect(at.map(([id]) => id)).toEqual([]);
});
test("knows what a project is made with", () => {
  const made = (deps: object, more: Record<string, string> = {}) =>
    frameworkAt(folder({ "package.json": JSON.stringify({ dependencies: deps }), ...more }))?.id;
  expect(made({ vite: "8" })).toBe("vite");
  expect(made({ vite: "8", next: "16" })).toBe("next");
  expect(made({ vite: "8", astro: "6" })).toBe("astro");
  expect(made({ vite: "8", "@react-router/dev": "7" })).toBe("react-router");
  expect(made({ vite: "8", "@tanstack/react-start": "1" })).toBe("tanstack");
  expect(made({ vite: "8", "@inertiajs/react": "2" })).toBe("laravel-react");
  expect(made({ express: "5" })).toBeUndefined();
  // A desktop app has Vite in it as well, and Next.js may stand inside one: then its own way of adding parts counts.
  const window = { "src-tauri/tauri.conf.json": "{}" };
  expect(made({ vite: "8", react: "19", "@tauri-apps/api": "2" }, window)).toBe("tauri");
  expect(made({ vite: "8", next: "16", react: "19" }, window)).toBe("next");
  expect(made({ vite: "8", react: "19" })).toBe("vite");
  expect(made({ "@tauri-apps/cli": "2" }, window)).toBe("tauri-html");
  // A Cargo project by itself. With a page beside it Rust is not what the app is made of.
  expect(frameworkAt(folder({ "Cargo.toml": CARGO }))?.id).toBe("gpui");
  expect(made({ vite: "8" }, { "Cargo.toml": CARGO })).toBe("vite");
});
const CARGO = `[package]
name = "my-app"
version = "0.1.0"
edition = "2024"

[dependencies]
`;
const cargo = async (toml: string, more: Record<string, string> = {}, look: Look = LOOK) => {
  const root = folder({ "Cargo.toml": toml, "src/main.rs": "fn main() {}\n", ...more });
  const fw = ALL_FRAMEWORKS.find((f) => f.id === "gpui");
  if (!fw) throw new Error("no gpui");
  const c = context({
    data: DATA,
    fw,
    look,
    asked: look,
    pm: "pnpm",
    root,
    name: "my-app",
    run: "paradise-ui",
  });
  const starter = await starterOf("gpui");
  return { c, root, starter };
};
test("GPUI comes into a Cargo project with its address, and a second time nothing changes", async () => {
  const { c, root, starter } = await cargo(
    `${CARGO}serde = "1"\n\n[profile.release]\nlto = true\n`,
    {
      ".cargo/config.toml": "[net]\nretry = 3\n",
    },
  );
  await starter.setup?.(c);
  const toml = c.read("Cargo.toml");
  expect(toml).toMatch(
    /\[dependencies\]\ngpui = .*"=0\.3\.0".*\ngpui_platform = .*\nparadise-gpui = .*registry = "paradise" \}\nserde = "1"\n/,
  );
  expect(c.read(".cargo/config.toml")).toBe(
    `[net]\nretry = 3\n\n# Where Cargo finds paradise-gpui. The other crates come from crates.io as always.\n[registries.paradise]\nindex = "sparse+${DATA.address}/cargo/"\n`,
  );
  expect(c.lines.join()).toContain("paradise_gpui::open");
  write({ root }, c.changes);
  const again = context({ ...c });
  await starter.setup?.(again);
  expect([...again.changes.keys()]).toEqual([]);
});
test("GPUI does not come into a project with another GPUI, or into one that only binds crates", async () => {
  for (const [toml, why] of [
    [`${CARGO}gpui = { git = "https://github.com/zed-industries/zed" }\n`, /cannot hold two GPUIs/],
    [`${CARGO}\n[dependencies.gpui]\nversion = "0.2"\n`, /cannot hold two GPUIs/],
    ['[workspace]\nmembers = ["app"]\n', /only binds other crates/],
  ] as const) {
    const { c, starter } = await cargo(toml);
    expect(() => starter.setup?.(c)).toThrow(why);
    expect(c.changes.size).toBe(0);
  }
});
test("the first look of a GPUI app is the one that was asked for", async () => {
  const { c, starter } = await cargo(
    CARGO,
    {},
    { style: "console", accent: "teal", density: "roomy", mode: "dark" },
  );
  await starter.setup?.(c);
  await starter.example?.(c);
  expect(c.read("src/first.rs")).toContain(
    "    style: StyleId::Console,\n    accent: AccentId::Teal,\n    density: Some(DensityId::Roomy),\n    mode: Mode::Dark,",
  );
  expect([...c.changes].filter(([, t]) => typeof t === "string" && t.includes("{{"))).toEqual([]);
  expect(c.read("Cargo.toml")).toContain('edition = "2024"\n# GPUI 0.3.0 does');
});
test("a Tauri app without React has its bar and no script or style inside the page", async () => {
  const conf = { identifier: "x", productName: "x", build: { frontendDist: "../src" }, app: {} };
  const root = folder({
    "package.json": '{ "scripts": { "tauri": "tauri" }, "devDependencies": {} }',
    "src-tauri/tauri.conf.json": JSON.stringify(conf),
    "src-tauri/Cargo.toml": '[dependencies]\ntauri = "2"\ntauri-plugin-opener = "2"\n',
    "src/main.js": "",
    "src/styles.css": "",
  });
  const fw = ALL_FRAMEWORKS.find((f) => f.id === "tauri-html");
  if (!fw) throw new Error("no tauri-html");
  const c = context({
    data: DATA,
    fw,
    look: LOOK,
    asked: LOOK,
    pm: "pnpm",
    root,
    name: "my-app",
    run: "paradise-ui",
  });
  await (await starterOf("tauri-html")).example?.(c);
  const page = c.read("src/index.html");
  expect(page.match(/data-window="\w+"/g)).toHaveLength(3);
  expect(page).toContain("data-tauri-drag-region hidden");
  expect(page).not.toMatch(/<style|\sstyle=|<script>|\son\w+=/);
  expect(page + c.read("src/app.js")).not.toMatch(/print|download/i);
  // Both scripts of the head run before the page shows, in this order.
  expect(page).toMatch(
    /paradise\.js"><\/script>[\s\S]*window\.js"><\/script>[\s\S]*app\.js" defer/,
  );
  expect(page.indexOf('class="window-body"')).toBeLessThan(page.indexOf('class="pd-top-bar"'));
  expect(c.read("src-tauri/Cargo.toml")).not.toContain("opener");
  expect([...c.changes].filter(([, t]) => typeof t === "string" && t.includes("{{"))).toEqual([]);
});
test("the theme gives every value the style has, once", () => {
  const root = shop();
  const r = init(project(root), DATA, LOOK);
  const css = String(r.changes.get("src/paradise.css") ?? "");
  const names = new Set(valuesOf(css).map((v) => v.name));
  const steel = DATA.styles.find((s) => s.id === "steel");
  expect(
    Object.keys(steel?.light ?? {}).filter((n) => !names.has(n) && !names.has(`--${n}`)),
  ).toEqual([]);
});
test("the prompts name only parts and commands that exist, in plain words", () => {
  const words = wordsFor(DATA);
  const known = new Set(Object.keys(DATA.parts));
  for (const k of PROMPTS) {
    const text = promptFor(k, words, FIRST);
    expect(text, k).not.toMatch(/[\u2013\u2014]|\p{Extended_Pictographic}/u);
    expect(text).not.toMatch(/undefined|\[object|\/home\//);
    for (const [, run = ""] of text.matchAll(/paradise-ui\.tgz (\S+)/g))
      expect(["new", "init", "add", "audit", "migrate", "list", "show", "prompt"]).toContain(run);
    const when = text.split("## Which part for what")[1]?.split("## All parts")[0] ?? "";
    const names = [...when.matchAll(/`([a-z][a-z-]*)`/g)].map((m) => m[1] ?? "");
    expect(names.length).toBeGreaterThan(20);
    expect(names.filter((n) => !known.has(n))).toEqual([]);
    // Every part of the library stands in the list, so a new one is there by itself.
    for (const [id, p] of Object.entries(DATA.parts))
      if (id !== "core" && p.group !== "code") expect(text, id).toContain(`- \`${id}\`: `);
  }
  for (const a of DATA.examples ? Object.keys(DATA.examples) : [])
    expect(llmsFull(DATA, DATA.examples)).toContain(`Part \`${a}\``);
  expect(llms(DATA)).toMatch(/^# Paradise UI\n\n> /);
});
test("fonts, sizes and colours can be asked for by name, and the licence of the fonts comes along", () => {
  const p = project(shop());
  const c = init(p, DATA, {}).changes;
  const r = add(p, DATA, ["foundations"], c);
  expect(c.get("public/licences/fonts.txt")).toContain("SIL OPEN FONT LICENSE");
  expect(r.npm.filter((n) => n.startsWith("@fontsource-variable/"))).toHaveLength(4);
  const css = c.get("src/paradise.css") ?? "";
  for (const one of ["--color-pd-red-600:", "--text-6xl:", "--spacing:", "@utility type-title"])
    expect(css).toContain(one);
});
test("the showcase gives the same prompts as the command", () => {
  for (const k of PROMPTS)
    expect(promptFor(k, WORDS, LOOK)).toBe(promptFor(k, wordsFor(DATA), LOOK));
  const p = DATA.parts.dialog;
  if (!p) throw new Error("no dialog");
  const one = promptForPart(WORDS, { id: "dialog", ...p, example: DATA.examples.dialog ?? "" });
  expect(one).toContain("add dialog");
  expect(one).toContain("`size`");
});
test("the showcase and the command read one list of parts, and letters in place of the usual ones are in neither", () => {
  expect(Object.keys(DATA.parts)).toEqual(PART_IDS);
  expect(WORDS.parts.map((p) => p.id)).toEqual(PART_IDS);
  expect([...PART_IDS, ...OTHER_LETTERS].sort()).toEqual(Object.keys(ITEMS).sort());
  expect(OTHER_LETTERS).toEqual(["font-geist", "font-bricolage"]);
  for (const id of ["fonts", "font", "font-heading", "font-mono", "font-serif"])
    expect(PART_IDS).toContain(id);
});
test("a theme file has every movement of the registry, and less of them for who asked for that", () => {
  const css = themeCss(DATA, LOOK);
  for (const rule of Object.keys(CORE_CSS)) expect(css).toContain(`${rule} {`);
  expect(css).toMatch(/prefers-reduced-motion: reduce\) \{\s+:root \{\s+--travel: 0;/);
});
test("every prompt offers all styles, by the name people read", () => {
  for (const id of PROMPTS) {
    const text = promptFor(id, wordsFor(DATA), { ...FIRST, style: "linen" });
    for (const s of DATA.styles)
      expect(text, `${id} ${s.id}`).toContain(`\`${s.name.toLowerCase()}\`: ${s.about}`);
    expect(text).toContain("--style linen");
  }
});
test("TanStack Router finds its root, which begins with two lines", () => {
  expect([...filesOf("tanstack/files", {}).keys()]).toContain("routes/__root.tsx");
});
