// prove-init.mjs <framework>... : `init` and `add` in a project that is there already. Each is made with the framework's own
// command only, committed, then ours goes in, and it has to install, check its types and build as before. PROVE_WORK as in prove.mjs.
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { framework, official } from "../cli/create.ts";

const UI = resolve(import.meta.dirname, "..");
const WORK = resolve(process.env.PROVE_WORK ?? join(UI, ".build/prove-init"));
const PORT = 5200 + (process.pid % 300);
const address = `http://127.0.0.1:${PORT}`;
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
const edit = (dir, f, change) =>
  writeFileSync(join(dir, f), change(readFileSync(join(dir, f), "utf8")));
/** What a person did by hand before us, where the framework comes without Tailwind: the steps of its own guide. */
const viteTailwind = (dir) => {
  run(["pnpm", "add", "-D", "tailwindcss", "@tailwindcss/vite"], dir);
  edit(
    dir,
    "vite.config.ts",
    (t) =>
      `import tailwindcss from "@tailwindcss/vite";\n${t.replace("react()", "react(), tailwindcss()")}`,
  );
  edit(dir, "src/index.css", (t) => `@import "tailwindcss";\n${t}`);
};
const BEFORE = {
  vite: viteTailwind,
  viteplus: viteTailwind,
  astro: (dir) => run(["pnpm", "exec", "astro", "add", "react", "tailwind", "--yes"], dir),
};
const TYPES = {
  astro: ["pnpm", "--package=typescript", "dlx", "tsc", "--noEmit"],
  "react-router": ["pnpm", "typecheck"],
  "laravel-react": ["pnpm", "types:check"],
};
let bad = 0;
const said = (id, what, r, text = "") => {
  if (!r) bad++;
  console.log(
    `${r ? "ok  " : "BAD "} ${id} ${what}${text && `: ${text.trim().split("\n").slice(-14).join("\n      ")}`}`,
  );
  return r;
};
mkdirSync(WORK, { recursive: true });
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
await new Promise((go) => setTimeout(go, 800));
const TGZ = `${address}/r/paradise-ui.tgz`;
for (const id of process.argv.slice(2)) {
  const app = `old-${id}`;
  const dir = join(WORK, app);
  const fw = framework(id);
  rmSync(dir, { recursive: true, force: true });
  const made = run(official(fw, app, "pnpm"), WORK, { CI: "1", ...fw.made.env });
  if (!said(id, "its own command", made.ok, made.ok ? "" : made.text)) continue;
  run(["pnpm", "install"], dir);
  BEFORE[id]?.(dir);
  const was = run(["pnpm", "build"], dir);
  if (!said(id, "builds before", was.ok, was.ok ? "" : was.text)) continue;
  const git = (...a) =>
    run(["git", "-c", "user.name=t", "-c", "user.email=t@example.com", ...a], dir);
  rmSync(join(dir, ".git"), { recursive: true, force: true });
  git("init", "-q");
  git("add", "-A");
  git("commit", "-qm", "before");
  const init = run(["pnpm", "dlx", TGZ, "init", "--style", "steel", "--accent", "navy"], dir);
  said(id, "init", init.ok, init.ok ? "" : init.text);
  console.log(
    `      changed: ${git("status", "--porcelain", "-uall")
      .text.trim()
      .split("\n")
      .map((l) => l.trim())
      .join(", ")}`,
  );
  let add = run(["pnpm", "dlx", TGZ, "add", "dialog", "data-table", "tabs"], dir);
  // A framework that brings parts of shadcn along: ours says that it left them, and how to go on.
  if (/NOT replaced/.test(add.text)) {
    console.log(
      `      its own parts were left: ${/NOT replaced[^:]*: ([^\n]+)/.exec(add.text)?.[1]}`,
    );
    add = run(["pnpm", "dlx", TGZ, "add", "dialog", "data-table", "tabs", "--aside"], dir);
  }
  said(id, "add dialog data-table tabs", add.ok, add.ok ? "" : add.text);
  run(["pnpm", "install", "--no-frozen-lockfile"], dir);
  const now = run(["pnpm", "build"], dir);
  said(id, "builds after", now.ok, now.ok ? "" : now.text);
  const types = run(TYPES[id] ?? ["pnpm", "exec", "tsc", "--noEmit"], dir);
  said(id, "types after", types.ok, types.ok ? "" : types.text);
  const again = run(["pnpm", "dlx", TGZ, "init"], dir);
  said(
    id,
    "init again changes nothing",
    /Nothing to do/.test(again.text),
    /Nothing to do/.test(again.text) ? "" : again.text,
  );
}
site.kill();
console.log(bad ? `${bad} bad` : "all good");
process.exit(bad ? 1 : 0);
