// prove-html.mjs [framework ...]: makes the apps without React with the real command, builds and starts them and works in them with
// a browser: 1440 and 360 pixels, light and dark, axe, console, errors under the fields, pages, and words that try to be HTML.
// PHP and Composer come from PD_TOOLS (html/tools.sh). Pictures in out/starters. PROVE_WORK is the folder for the apps.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { launch } from "./browser.mjs";

const UI = resolve(import.meta.dirname, "..");
const WORK = resolve(process.env.PROVE_WORK ?? join(UI, ".build/prove-html"));
const OUT = join(UI, "../out/starters");
const PORT = 5200 + (process.pid % 300);
const T = process.env.PD_TOOLS ?? join(homedir(), "code/pb-ui-html-tools");
const BIN = join(WORK, "bin");
const LARAVEL = (p) => ["php", "artisan", "serve", "--host=127.0.0.1", `--port=${p}`];
const VITE = (p) => [
  "pnpm",
  "exec",
  "vite",
  "preview",
  "--port",
  p,
  "--strictPort",
  "--host",
  "127.0.0.1",
];
const HOW = {
  html: { look: ["lobby", "red", "regular", "light"] },
  php: { look: ["pop", "teal", "roomy", "dark"], start: (p) => ["php", "-S", `127.0.0.1:${p}`] },
  "laravel-blade": { look: ["steel", "navy", "compact", "light"], start: LARAVEL },
  livewire: { look: ["linen", "orange", "regular", "dark"], start: LARAVEL },
  vue: { look: ["outline", "teal", "regular", "light"], start: VITE, build: [["pnpm", "build"]] },
  svelte: {
    look: ["foundry", "navy", "compact", "dark"],
    start: VITE,
    build: [
      ["pnpm", "check"],
      ["pnpm", "build"],
    ],
  },
};
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(HOW);
const wait = (ms) => new Promise((go) => setTimeout(go, ms));
mkdirSync(BIN, { recursive: true });
mkdirSync(OUT, { recursive: true });
writeFileSync(join(BIN, "composer"), `#!/bin/sh\nexec php ${T}/composer.phar "$@"\n`, {
  mode: 0o755,
});
const address = `http://127.0.0.1:${PORT}`;
const env = {
  ...process.env,
  PATH: `${BIN}:${T}/php85:${process.env.PATH}`,
  COMPOSER_HOME: `${T}/composer`,
  PARADISE_UI: address,
  PARADISE_DIST: join(WORK, "dist"),
  PARADISE_OUT: join(WORK, "dist/r"),
};
const run = (cmd, cwd) =>
  new Promise((done) => {
    const c = spawn(cmd[0], cmd.slice(1), { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
    let text = "";
    for (const s of [c.stdout, c.stderr]) s.on("data", (d) => (text += d));
    c.on("error", (e) => done({ ok: false, text: String(e) }));
    c.on("close", (code) => done({ ok: code === 0, text }));
  });
const tail = (t, n = 14) => t.trim().split("\n").slice(-n).join("\n      ");
let bad = 0;
const said = (id, what, ok, more = "") => {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "BAD "} ${id} ${what}${more ? `: ${more}` : ""}`);
};
if (!process.env.NOPACK)
  for (const t of ["registry", "cli"]) {
    const r = await run(["node", `tools/${t}.ts`], UI);
    if (!r.ok) throw new Error(r.text);
  }
const site = spawn("node", ["tools/serve.mjs", String(PORT)], { cwd: UI, env, stdio: "ignore" });
const stops = new Set([() => site.kill()]);
const end = () => {
  for (const s of stops) s();
  stops.clear();
};
process.on("exit", end);
for (const s of ["SIGTERM", "SIGINT", "SIGHUP"]) process.on(s, () => process.exit(1));
const b = await launch();
const axe = readFileSync(join(UI, "node_modules/axe-core/axe.min.js"), "utf8");
await wait(600);
const TGZ = `${address}/r/paradise-ui.tgz`;
const ours = ["pnpm", "dlx", TGZ];

async function make(id, n) {
  const how = HOW[id];
  const [style, accent, density, mode] = how.look;
  const t = Date.now();
  const flags = [
    "--style",
    style,
    "--accent",
    accent,
    "--density",
    density,
    "--mode",
    mode,
    "--yes",
  ];
  const app = `app-${id}`;
  const dir = join(WORK, app);
  rmSync(dir, { recursive: true, force: true });
  const made = await run([...ours, "new", app, "--framework", id, ...flags], WORK);
  said(
    id,
    `new, ${how.look.join(" ")}`,
    made.ok,
    made.ok ? `${Math.round((Date.now() - t) / 1000)} s` : tail(made.text, 30),
  );
  if (!made.ok) return;
  const [again, list, show, added] = [
    await run([...ours, "init"], dir),
    await run([...ours, "list"], dir),
    await run([...ours, "show", "button"], dir),
    await run([...ours, "add", "pagination", "drawer"], dir),
  ];
  said(
    id,
    "init again changes nothing",
    /Nothing to do/.test(again.text),
    /Nothing to do/.test(again.text) ? "" : tail(again.text),
  );
  said(
    id,
    "list has the parts",
    /pagination/.test(list.text) && /file-upload/.test(list.text),
    list.ok ? "" : tail(list.text),
  );
  const lang =
    { php: "```php", "laravel-blade": "```blade", livewire: "```blade" }[id] ?? "```html";
  said(
    id,
    `show writes ${lang.slice(3)}`,
    show.text.includes(lang),
    show.text.includes(lang) ? "" : tail(show.text),
  );
  said(id, "add says that it is there", added.ok, added.ok ? "" : tail(added.text));
  for (const cmd of how.build ?? []) {
    const r = await run(cmd, dir);
    said(
      id,
      cmd.join(" "),
      r.ok && !/ warning/i.test(r.text),
      r.ok && !/ warning/i.test(r.text) ? "" : tail(r.text, 30),
    );
    if (!r.ok) return;
  }
  const port = String(PORT + 301 + n);
  const url = how.start ? `http://127.0.0.1:${port}/` : pathToFileURL(join(dir, "index.html")).href;
  if (how.start) {
    const [cmd, ...args] = how.start(port);
    const s = spawn(cmd, args, { cwd: dir, detached: true, env, stdio: "ignore" });
    stops.add(() => {
      try {
        process.kill(-Number(s.pid));
      } catch {
        // It ended by itself.
      }
    });
    for (let i = 0; i < 80 && !(await fetch(url).catch(() => null))?.ok; i++) await wait(250);
    if (!["vue", "svelte"].includes(id))
      said(
        id,
        "the server sends the page",
        /SO-1042/.test(await fetch(url).then((r) => r.text(), String)),
      );
  }
  await Promise.all([1440, 360].map((w) => see(id, url, w, how.look)));
}
async function see(id, url, w, [style, , , mode]) {
  const c = await b.newContext({
    viewport: { width: w, height: w > 500 ? 900 : 740 },
    reducedMotion: "reduce",
    hasTouch: w < 500,
    isMobile: w < 500,
  });
  const p = await c.newPage();
  p.setDefaultTimeout(15000);
  const errors = new Set();
  p.on("pageerror", (e) => errors.add(e.message.slice(0, 300)));
  p.on("dialog", (d) => (errors.add(`a script of somebody ran: ${d.message()}`), d.dismiss()));
  p.on(
    "console",
    (m) =>
      ["error", "warning"].includes(m.type()) &&
      !/422/.test(m.text()) &&
      errors.add(m.text().slice(0, 300)),
  );
  p.on(
    "requestfailed",
    (r) =>
      !/ERR_ABORTED/.test(r.failure()?.errorText ?? "") &&
      errors.add(`${r.failure()?.errorText} ${r.url()}`),
  );
  const look = async (what) => {
    const now = await p.evaluate(() =>
      document.documentElement.classList.contains("dark") ? "dark" : "light",
    );
    await p.screenshot({ path: join(OUT, `${id}-${what}-${w}-${now}.png`) });
    const wide = await p.evaluate(() => document.documentElement.scrollWidth);
    await p.evaluate(axe);
    const r = await p.evaluate(() =>
      globalThis.axe.run(document, { resultTypes: ["violations"], preload: false }),
    );
    const found = r.violations
      .map(
        (x) =>
          `${x.id} ${x.impact} ${x.nodes.length} (${x.nodes[0].target.join(" ").slice(0, 90)})`,
      )
      .join("; ");
    said(
      id,
      `${what} ${w} ${now}`,
      !found && wide <= w,
      `${wide > w ? `scrolls sideways, ${wide}; ` : ""}${found}`,
    );
  };
  const open = () => p.goto(url, { waitUntil: "networkidle" });
  const rows = () => p.locator("table tbody tr:visible").count();
  const count = () => p.locator(".pd-pagination-count:visible").first().textContent();
  const until = async (test) => {
    for (let i = 0; i < 40; i++) {
      if (await test().catch(() => false)) return true;
      await wait(100);
    }
    return false;
  };
  try {
    await open();
    const worn = await p.evaluate(async () => {
      const fonts = [...(await document.fonts.ready)].filter((x) => x.status === "loaded").length;
      const r = document.documentElement;
      return [r.dataset.style, r.classList.contains("dark") ? "dark" : "light", fonts];
    });
    said(
      id,
      `opens in ${style} ${mode} with its font, ${w}`,
      worn[0] === style && worn[1] === mode && worn[2] > 0,
      `${worn.join(" ")} "${await p.title()}"`,
    );
    await look("orders");
    // A phone has only the arrows.
    const pages = p.locator(".pd-pagination:visible").first();
    if (w > 500) await pages.getByLabel("Page 3", { exact: true }).click();
    else
      for (const from of [1, 7]) {
        await until(async () => (await count()).trim().startsWith(String(from)));
        await pages.getByLabel("Next page").click();
      }
    said(
      id,
      `page 3 has the last two, ${w}`,
      await until(async () => (await rows()) === 2 && /13.14 of 14/.test(await count())),
      `${await rows()} rows`,
    );
    await p.getByRole("tab", { name: "Late" }).click();
    said(
      id,
      `the tab Late has two, ${w}`,
      await until(
        async () =>
          (await rows()) === 2 &&
          (await p.locator("tbody tr:visible .pd-badge").allTextContents()).every(
            (x) => x.trim() === "Late",
          ),
      ),
    );
    await p.getByRole("tab", { name: "All" }).click();
    const add = p.getByRole("button", { name: "New order" });
    await add.click();
    await wait(300);
    const box = p.getByRole("dialog");
    await box.getByRole("button", { name: "Save order" }).click();
    said(
      id,
      `an empty order says what is missing, ${w}`,
      (await box.isVisible()) &&
        (await until(() => box.getByText("Write who it is for").isVisible())),
    );
    await look("dialog");
    await p.keyboard.press("Escape");
    await wait(250);
    said(
      id,
      `Escape closes it and the focus goes back, ${w}`,
      !(await box.isVisible()) && (await add.evaluate((e) => e === document.activeElement)),
    );
    await add.click();
    const nasty = `<img src=x onerror=alert(1)> {{ 7*7 }} "'&`;
    await box.getByLabel("Customer").fill(nasty);
    await box.getByLabel("Weight in tons").fill("4.5");
    await box.getByRole("button", { name: "Save order" }).click();
    said(
      id,
      `an order is saved, ${w}`,
      await until(async () => !(await box.isVisible()) && /of 15/.test(await count())),
      await count(),
    );
    said(
      id,
      `and says so, ${w}`,
      await until(() => p.locator(".pd-toast", { hasText: "Order saved" }).isVisible()),
    );
    const cell = await p.locator("tbody tr:visible td:nth-child(2)").first().textContent();
    said(id, `words that try to be HTML stay words, ${w}`, cell.trim() === nasty, cell);
    await look("saved");
    await p.getByRole("button", { name: "Save customer" }).click();
    said(
      id,
      `an empty customer shows its errors, ${w}`,
      await until(async () => (await p.locator("form .pd-error:visible").count()) >= 3),
      String(await p.locator("form .pd-error:visible").count()),
    );
    await wait(500);
    await look("errors");
    await p.getByLabel("Company").fill("Contoso");
    await p.getByLabel("Mail").fill("ana@example.com");
    await p.getByLabel("Payment").selectOption("45");
    await p.getByRole("button", { name: "Save customer" }).click();
    said(
      id,
      `a customer is saved, ${w}`,
      await until(() => p.locator(".pd-toast", { hasText: "Customer saved" }).isVisible()),
    );
    said(
      id,
      `and the form is empty again, ${w}`,
      await until(async () => (await p.getByLabel("Company").inputValue()) === ""),
    );
    await p.getByRole("button", { name: "Actions" }).click();
    await p.getByRole("menuitem", { name: "Remove sent orders" }).click();
    said(
      id,
      `the menu removes the sent orders, ${w}`,
      await until(
        async () =>
          !(await p.locator("tbody tr:visible .pd-badge").allTextContents()).some(
            (x) => x.trim() === "Sent",
          ),
      ),
    );
    await p.getByRole("button", { name: "Dark" }).click();
    await p.reload({ waitUntil: "networkidle" });
    said(
      id,
      `the choice stays after a reload, ${w}`,
      await p.evaluate(
        (m) => document.documentElement.classList.contains("dark") === (m === "light"),
        mode,
      ),
    );
    await look("orders");
  } catch (e) {
    said(id, `browser ${w}`, false, e.message.split("\n").slice(0, 4).join(" "));
    await p.screenshot({ path: join(OUT, `${id}-fail-${w}.png`) });
  }
  said(id, `console ${w}`, !errors.size, [...errors].join(" | "));
  await c.close();
}
// Three at a time: each of them fetches and unpacks a few thousand files.
const left = [...ids.entries()];
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (let next = left.shift(); next; next = left.shift()) await make(next[1], next[0]);
  }),
);
await b.close();
console.log(bad ? `${bad} bad` : "all good");
process.exit(bad ? 1 : 0);
