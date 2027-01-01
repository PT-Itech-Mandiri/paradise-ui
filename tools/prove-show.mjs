// prove-show.mjs: someone wants only the showpieces. Once in a new app made by our command, once in an app of their own that
// gets `init` first. Each part is added by name, the examples of the site are put on its page, and it has to check its types,
// build, open without a word in the console and work. Pictures in out/show. PROVE_WORK as in prove.mjs.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { framework, official } from "../cli/create.ts";
import { SHOWPIECES } from "../docs/showpieces.ts";
import { launch } from "./browser.mjs";

const UI = resolve(import.meta.dirname, "..");
const WORK = resolve(process.env.PROVE_WORK ?? join(UI, ".build/prove-show"));
const OUT = join(UI, "../out/show");
const PORT = 5600 + (process.pid % 300);
const address = `http://127.0.0.1:${PORT}`;
const PARTS = Object.entries(SHOWPIECES)
  .filter(([, d]) => d.group === "play")
  .map(([id]) => id);
const run = (cmd, cwd, env = {}) => {
  const r = spawnSync(cmd[0], cmd.slice(1), {
    cwd,
    encoding: "utf8",
    env: { ...process.env, ...env },
    maxBuffer: 2 ** 26,
    stdio: ["ignore", "pipe", "pipe"],
  });
  return { ok: r.status === 0, text: `${r.stdout ?? ""}${r.stderr ?? ""}${r.error ?? ""}` };
};
let bad = 0;
const said = (id, what, ok, text = "") => {
  if (!ok) bad++;
  console.log(
    `${ok ? "ok  " : "BAD "} ${id}: ${what}${ok || !text ? "" : `\n      ${text.trim().split("\n").slice(-16).join("\n      ")}`}`,
  );
  return ok;
};
const edit = (f, change) => writeFileSync(f, change(readFileSync(f, "utf8")));
mkdirSync(WORK, { recursive: true });
mkdirSync(OUT, { recursive: true });
const env = {
  PARADISE_UI: address,
  PARADISE_DIST: join(WORK, "dist"),
  PARADISE_OUT: join(WORK, "dist/r"),
};
for (const t of ["registry", "cli"]) {
  const r = run(["node", `tools/${t}.ts`], UI, env);
  if (!r.ok) throw new Error(r.text);
}
const site = spawn("node", ["tools/serve.mjs", String(PORT)], {
  cwd: UI,
  env: { ...process.env, ...env },
  stdio: "ignore",
});
const wait = (ms) => new Promise((go) => setTimeout(go, ms));
await wait(800);
const TGZ = `${address}/r/paradise-ui.tgz`;
const b = await launch();
const MAKE = {
  new: (app) => run(["pnpm", "dlx", TGZ, "new", app, "--framework", "vite", "--yes"], WORK),
  own: (app, dir) => {
    const fw = framework("vite");
    const made = run(official(fw, app, "pnpm"), WORK, { CI: "1", ...fw.made.env });
    if (!made.ok) return made;
    run(["pnpm", "install"], dir);
    run(["pnpm", "add", "-D", "tailwindcss", "@tailwindcss/vite"], dir);
    edit(
      join(dir, "vite.config.ts"),
      (t) =>
        `import tailwindcss from "@tailwindcss/vite";\n${t.replace("react()", "react(), tailwindcss()")}`,
    );
    edit(join(dir, "src/index.css"), (t) => `@import "tailwindcss";\n${t}`);
    return run(["pnpm", "dlx", TGZ, "init", "--style", "steel"], dir);
  },
};
// The parts and what their examples stand on: a button, a switch, the sample cards.
const ADD = [
  ...new Set([
    ...PARTS,
    ...PARTS.flatMap((p) =>
      Array.from(
        readFileSync(join(UI, `docs/demos/${p}.tsx`), "utf8").matchAll(
          /"@\/registry\/paradise\/\w+\/([\w-]+)"/g,
        ),
        (m) => m[1],
      ),
    ),
  ]),
];
for (const [n, [id, make]] of Object.entries(MAKE).entries()) {
  const app = `show-${id}`;
  const dir = join(WORK, app);
  rmSync(dir, { recursive: true, force: true });
  const made = make(app, dir);
  if (!said(id, "the app is made", made.ok, made.text)) continue;
  const added = run(["pnpm", "dlx", TGZ, "add", ...ADD], dir);
  if (!said(id, `add ${ADD.join(" ")}`, added.ok, added.text)) continue;
  run(["pnpm", "install", "--no-frozen-lockfile"], dir);
  // The examples as the site shows them for copying.
  mkdirSync(join(dir, "src/show"), { recursive: true });
  for (const part of PARTS)
    writeFileSync(
      join(dir, `src/show/${part}.tsx`),
      readFileSync(join(UI, `docs/demos/${part}.tsx`), "utf8")
        .replaceAll("@/registry/paradise/ui/", "@/components/ui/")
        .replaceAll("@/registry/paradise/", "@/"),
    );
  const names = PARTS.map((_, i) => `Show${i}`);
  // A new app has a loading screen that its first page sends away.
  const loads = existsSync(join(dir, "src/lib/loading.ts"));
  const page = `${loads ? 'import { useEffect } from "react";\nimport { loadingDone } from "@/lib/loading";\n' : ""}${PARTS.map((p, i) => `import ${names[i]} from "./show/${p}";`).join("\n")}
export function App() {
${loads ? "  useEffect(() => void loadingDone(), []);" : ""}
  return (
    <main className="flex flex-col gap-10 p-4">
      <h1>Showpieces</h1>
${names.map((c, i) => `      <section data-part="${PARTS[i]}"><${c} /></section>`).join("\n")}
    </main>
  );
}
export default App;
`;
  const root = readdirSync(join(dir, "src")).find((f) => /^app\.tsx$/i.test(f)) ?? "App.tsx";
  writeFileSync(join(dir, "src", root), page);
  const types = run(["pnpm", "exec", "tsc", "--noEmit", "-p", "tsconfig.app.json"], dir);
  const plain = types.ok ? types : run(["pnpm", "exec", "tsc", "-b"], dir);
  said(id, "types", plain.ok, plain.text);
  const built = run(["pnpm", "exec", "vite", "build"], dir);
  if (!said(id, "build", built.ok, built.text)) continue;
  console.log(
    `      ${built.text
      .split("\n")
      .filter((l) => /\.(js|css)\s/.test(l))
      .map((l) => l.trim().replace(/\s+/g, " "))
      .join("; ")}`,
  );
  const port = String(PORT + 301 + n);
  const s = spawn("pnpm", ["exec", "vite", "preview", "--port", port, "--strictPort"], {
    cwd: dir,
    detached: true,
    stdio: "ignore",
  });
  const url = `http://localhost:${port}/`;
  for (let i = 0; i < 60 && !(await fetch(url).catch(() => null))?.ok; i++) await wait(250);
  for (const [w, h] of [
    [1180, 900],
    [360, 740],
  ]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 500 });
    const p = await c.newPage();
    const errors = new Set();
    p.on("pageerror", (e) => errors.add(e.message.slice(0, 300)));
    p.on(
      "console",
      (m) => ["error", "warning"].includes(m.type()) && errors.add(m.text().slice(0, 300)),
    );
    await p.goto(url, { waitUntil: "networkidle" });
    await wait(1500);
    const empty = [];
    for (const part of PARTS) {
      const box = await p.locator(`[data-part="${part}"] > *`).first().boundingBox();
      // A button that opens the part counts too; an empty box does not.
      if (!box || box.height < 30) empty.push(part);
    }
    said(id, `all ${PARTS.length} are on the page, ${w}`, !empty.length, empty.join(", "));
    const wide = await p.evaluate(() => document.documentElement.scrollWidth);
    said(id, `nothing stands over the side, ${w}`, wide <= w, String(wide));
    const button = (part, name) =>
      p.locator(`[data-part="${part}"]`).getByRole("button", { name, exact: true });
    await button("flip-book", "Page on").click();
    await wait(1500);
    const pages = await p
      .locator('[data-part="flip-book"]')
      .getByText(/^Page 1/)
      .count();
    said(id, `the book turns, ${w}`, pages > 0);
    await button("pack-opening", "Tear it open").click();
    const turn = button("pack-opening", "Turn it over");
    said(
      id,
      `the pack opens, ${w}`,
      await turn.waitFor({ timeout: 5000 }).then(
        () => true,
        () => false,
      ),
    );
    await p.screenshot({ path: join(OUT, `install-${id}-${w}.png`), fullPage: true });
    said(id, `nothing in the console, ${w}`, !errors.size, [...errors].join(" | "));
    await c.close();
  }
  try {
    process.kill(-s.pid);
  } catch {
    // It ended by itself.
  }
}
await b.close();
site.kill();
console.log(bad ? `${bad} bad` : "all good");
process.exit(bad ? 1 : 0);
