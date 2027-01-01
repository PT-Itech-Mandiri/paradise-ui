// prove.mjs <framework>... : makes an app of each with the real command from a served build, installs, checks types, builds,
// starts it and looks at it in a browser: 1440 and 360 pixels, light and dark, axe, console, keyboard. Pictures in out/starters.
// Run it when a framework has a new version. PROVE_WORK is the folder for the apps, PROVE_STYLE the first style.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { launch } from "./browser.mjs";

const UI = resolve(import.meta.dirname, "..");
const WORK = resolve(process.env.PROVE_WORK ?? join(UI, ".build/prove"));
const OUT = join(UI, "../out/starters");
const PORT = 4600 + (process.pid % 300);
const LOOKS = [
  ["lobby", "red", "regular", "light"],
  ["steel", "navy", "compact", "dark"],
  ["pop", "teal", "roomy", "light"],
  ["linen", "orange", "regular", "dark"],
  ["foundry", "navy", "compact", "light"],
  ["outline", "teal", "regular", "light"],
  ["brand", "red", "roomy", "light"],
  ["console", "teal", "regular", "light"],
];
/** How the built app is served, and what checks its types when the build does not. */
const SERVE = {
  vite: {
    start: (p) => ["pnpm", "exec", "vite", "preview", "--port", p, "--strictPort"],
    look: "#/look",
  },
  tauri: {
    start: (p) => ["pnpm", "exec", "vite", "preview", "--port", p, "--strictPort"],
    look: "#/look",
  },
  viteplus: {
    start: (p) => ["pnpm", "exec", "vp", "preview", "--port", p, "--strictPort"],
    look: "#/look",
  },
  next: { start: (p) => ["pnpm", "exec", "next", "start", "-p", p] },
  tanstack: { start: (p) => ["pnpm", "exec", "vite", "preview", "--port", p, "--strictPort"] },
  "react-router": { start: () => ["pnpm", "start"], types: ["pnpm", "typecheck"] },
  astro: { start: (p) => ["pnpm", "exec", "astro", "preview", "--port", p] },
  "laravel-react": {
    start: (p) => ["php", "artisan", "serve", `--port=${p}`],
    types: ["pnpm", "types:check"],
    more: ["login"],
  },
};
/** How a person runs the command: with vp where it is, else with pnpm. */
const OURS = spawnSync("vp", ["--version"]).status === 0 ? ["vp", "dlx"] : ["pnpm", "dlx"];
const wait = (ms) => new Promise((go) => setTimeout(go, ms));
const run = (cmd, cwd, env = {}) => {
  const r = spawnSync(cmd[0], cmd.slice(1), {
    cwd,
    encoding: "utf8",
    env: { ...process.env, ...env },
    maxBuffer: 2 ** 26,
  });
  return { ok: r.status === 0, text: `${r.stdout ?? ""}${r.stderr ?? ""}${r.error ?? ""}` };
};
const tail = (t, n = 12) => t.trim().split("\n").slice(-n).join("\n      ");
let bad = 0;
const said = (id, what, ok, more = "") => {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "BAD "} ${id} ${what}${more ? `: ${more}` : ""}`);
};

mkdirSync(WORK, { recursive: true });
mkdirSync(OUT, { recursive: true });
const address = `http://127.0.0.1:${PORT}`;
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
const b = await launch();
const axe = readFileSync(join(UI, "node_modules/axe-core/axe.min.js"), "utf8");
await wait(800);
const ids = process.argv.slice(2);
const TGZ = `${address}/r/paradise-ui.tgz`;
for (const [n, id] of ids.entries()) {
  const how = SERVE[id];
  if (!how) throw new Error(`prove.mjs does not know how ${id} is served: add it to SERVE`);
  const at = LOOKS.findIndex((l) => l[0] === (process.env.PROVE_STYLE ?? "lobby"));
  const [style, accent, density, mode] = LOOKS[(Math.max(at, 0) + n) % LOOKS.length];
  const app = `app-${id}`;
  const dir = join(WORK, app);
  rmSync(dir, { recursive: true, force: true });
  let t = Date.now();
  const took = () => {
    const s = `${Math.round((Date.now() - t) / 1000)} s`;
    t = Date.now();
    return s;
  };
  const made = run(
    [
      ...OURS,
      TGZ,
      "new",
      app,
      "--framework",
      id,
      "--style",
      style,
      "--accent",
      accent,
      "--density",
      density,
      "--mode",
      mode,
      "--yes",
    ],
    WORK,
  );
  said(
    id,
    `new, ${style} ${accent} ${density} ${mode}`,
    made.ok,
    made.ok ? took() : tail(made.text),
  );
  if (!made.ok) continue;
  const added = run([...OURS, TGZ, "add", "tabs", "drawer"], dir);
  said(
    id,
    "add tabs drawer",
    added.ok && /tabs\.tsx/.test(added.text),
    added.ok ? "" : tail(added.text),
  );
  const again = run([...OURS, TGZ, "init"], dir);
  said(
    id,
    "init again changes nothing",
    /Nothing to do/.test(again.text),
    /Nothing to do/.test(again.text) ? "" : tail(again.text),
  );
  const built = run(["pnpm", "build"], dir);
  said(id, "build", built.ok, built.ok ? took() : tail(built.text, 30));
  const types = run(how.types ?? ["pnpm", "exec", "tsc", "--noEmit"], dir);
  said(id, "types", types.ok, types.ok ? took() : tail(types.text, 20));
  if (!built.ok) continue;
  const port = String(PORT + 301 + n);
  const url = `http://localhost:${port}/`;
  const s = spawn(how.start(port)[0], how.start(port).slice(1), {
    cwd: dir,
    detached: true,
    stdio: "ignore",
    env: { ...process.env, PORT: port, NODE_ENV: "production" },
  });
  for (let i = 0; i < 60 && !(await fetch(url).catch(() => null))?.ok; i++) await wait(250);
  const html = await fetch(url).then((r) => r.text(), String);
  if (how.look === undefined && id !== "laravel-react")
    said(id, "the server sends the page", /SO-1042/.test(html));
  for (const [w, h] of [
    [1440, 900],
    [360, 740],
  ]) {
    const c = await b.newContext({
      viewport: { width: w, height: h },
      reducedMotion: "reduce",
      hasTouch: w < 500,
      isMobile: w < 500,
    });
    const p = await c.newPage();
    const errors = new Set();
    p.on("pageerror", (e) => errors.add(e.message.slice(0, 300)));
    p.on(
      "console",
      (m) => ["error", "warning"].includes(m.type()) && errors.add(m.text().slice(0, 300)),
    );
    p.on(
      "requestfailed",
      (r) =>
        !/ERR_ABORTED/.test(r.failure()?.errorText ?? "") &&
        errors.add(`${r.failure()?.errorText} ${r.url()}`),
    );
    const look = async (what, ours = true) => {
      const now = await p.evaluate(() =>
        document.documentElement.classList.contains("dark") ? "dark" : "light",
      );
      // A new app may begin with a loading screen: the page is looked at when that has gone.
      await p.locator("#pd-loading").waitFor({ state: "hidden", timeout: 10000 });
      await p.screenshot({ path: join(OUT, `${id}-${what}-${w}-${now}.png`) });
      const wide = await p.evaluate(() => document.documentElement.scrollWidth);
      await p.evaluate(axe);
      const r = await p.evaluate(() => axe.run(document, { resultTypes: ["violations"] }));
      const found = r.violations
        .map(
          (x) =>
            `${x.id} ${x.impact} ${x.nodes.length} (${x.nodes[0].target.join(" ").slice(0, 90)})`,
        )
        .join("; ");
      said(
        id,
        `${what} ${w} ${now}${ours ? "" : ", a page of the framework, only told"}`,
        !ours || (!found && wide <= w),
        `${wide > w ? `scrolls sideways, ${wide}; ` : ""}${found}`,
      );
    };
    try {
      await p.goto(url, { waitUntil: "networkidle" });
      const font = await p.evaluate(() =>
        document.fonts.ready.then((f) => [...f].filter((x) => x.status === "loaded").length),
      );
      said(
        id,
        `opens in ${mode} with its font, ${w}`,
        font > 0 &&
          (await p.evaluate(
            (m) => document.documentElement.classList.contains("dark") === (m === "dark"),
            mode,
          )),
        `${font} font files, "${await p.title()}"`,
      );
      for (let turn = 0; turn < 2; turn++) {
        const add = p.getByRole("button", { name: "New order" });
        await look("orders");
        await add.click();
        await wait(500);
        await look("dialog");
        await p.keyboard.press("Escape");
        await wait(400);
        said(id, `focus goes back, ${w}`, await add.evaluate((e) => e === document.activeElement));
        await p.goto(url + (how.look ?? "look"), { waitUntil: "networkidle" });
        await p.getByRole("heading", { name: "Look", exact: true }).waitFor({ timeout: 5000 });
        await look("look");
        await p
          .getByRole("button", { name: /^(Light|Dark)$/ })
          .first()
          .click();
        await wait(400);
        if (turn) break;
        await p.reload({ waitUntil: "networkidle" });
        said(
          id,
          `the choice stays after a reload, ${w}`,
          await p.evaluate(
            (m) => document.documentElement.classList.contains("dark") !== (m === "dark"),
            mode,
          ),
        );
        await p.goto(url, { waitUntil: "networkidle" });
      }
      await p.goto(url, { waitUntil: "networkidle" });
      if (w > 500) {
        await p.getByRole("link", { name: "Look" }).click();
        await p.getByRole("heading", { name: "Look", exact: true }).waitFor({ timeout: 5000 });
        said(id, "the menu goes to the other page", true);
        await p.getByRole("link", { name: "Orders" }).click();
      }
      await p.getByRole("button", { name: "New order" }).click();
      await p.getByRole("button", { name: "Save order" }).click();
      await wait(300);
      said(
        id,
        `an empty name keeps the dialog open, ${w}`,
        await p.getByRole("dialog").isVisible(),
      );
      await p.getByLabel("Customer").fill("Acme");
      await p.getByRole("button", { name: "Save order" }).click();
      await p.getByText("Acme", { exact: true }).first().waitFor({ timeout: 5000 });
      for (const m of how.more ?? []) {
        await p.goto(url + m, { waitUntil: "networkidle" });
        await look(m, false);
      }
    } catch (e) {
      said(id, `browser ${w}`, false, e.message.split("\n").slice(0, 4).join(" "));
      await p.screenshot({ path: join(OUT, `${id}-fail-${w}.png`) });
    }
    said(id, `console ${w}`, !errors.size, [...errors].join(" | "));
    await c.close();
  }
  try {
    process.kill(-s.pid);
  } catch {
    // It ended by itself.
  }
  console.log(`     ${id} browser ${took()}`);
}
await b.close();
site.kill();
console.log(bad ? `${bad} bad` : "all good");
process.exit(bad ? 1 : 0);
