// first.mjs <build>[,<build>] [style] [times] [thing|thing]: what a press costs until its first picture, in milliseconds of the page's own
// processor time with the processor four times slower. The builds take turns in one browser, so a busy machine is as unkind to one as
// to the other. TOP=1 also says which lines ask for a layout or for styles on the way. A build is a folder that serve.mjs can show.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { launch } from "./browser.mjs";

const [builds = "dist", style = "lobby", times = "9", only = ""] = process.argv.slice(2);
const WHAT = {
  popover: ["components/popover", "button", /What is SCH/, "[data-slot=popover-content]"],
  menu: ["components/menu", "button", "Actions", "[role=menu]"],
  select: ["components/select", "combobox", "Size", "[role=listbox]"],
  dialog: ["components/dialog", "button", "Ask for a price", "[role=dialog]"],
  "date-picker": ["components/date-picker", "button", /Deliver on/, "[data-slot=date-picker]"],
  "navigation-menu": [
    "components/navigation-menu",
    "button",
    "Goods",
    "[data-slot=navigation-menu-popup]",
  ],
  tabs: ["components/tabs", "tab", /Papers/],
  sort: ["screens/orders", "button", "Value"],
  row: ["screens/orders", "row", /SO-1050/],
};
const PORT = Number(process.env.PORT ?? 4640);
const servers = builds.split(",").map((dist, i) =>
  spawn(process.execPath, [resolve(import.meta.dirname, "serve.mjs"), String(PORT + i)], {
    env: { ...process.env, PARADISE_DIST: dist },
    stdio: "ignore",
  }),
);
// Also when it breaks off half way.
process.on("exit", () => servers.forEach((s) => s.kill()));
await new Promise((r) => setTimeout(r, 700));
const b = await launch();
const mid = (a) => a.toSorted((x, y) => x - y)[Math.floor(a.length / 2)] ?? 0;
const open = async (port, path) => {
  const c = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await c.newPage();
  await p.addInitScript((l) => localStorage.setItem("paradise-ui", JSON.stringify(l)), {
    style,
    accent: "red",
    density: null,
    mode: "light",
  });
  await p.goto(`http://127.0.0.1:${port}/ui/#/${path}`, { waitUntil: "networkidle" });
  await p.waitForTimeout(700);
  return { p, cdp: await c.newCDPSession(p) };
};
/** Everything the main thread did from the press until the first picture with something in it. */
const once = async ({ p, cdp }, target, id, box) => {
  const events = [];
  const take = (e) => events.push(...e.value);
  cdp.on("Tracing.dataCollected", take);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await cdp.send("Tracing.start", {
    transferMode: "ReportEvents",
    categories:
      "devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.stack,blink.user_timing" +
      (process.env.RULES ? ",disabled-by-default-blink.debug" : ""),
  });
  await p.evaluate(
    (box) =>
      addEventListener(
        "pointerdown",
        () => {
          performance.mark("press");
          // Until the picture after the one in which it is there, so its first styles, layout and paint count.
          let n = 0;
          const tick = () => {
            if (!box || document.querySelector(box)) n += 1;
            if (n === 3) performance.mark("seen");
            else requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        },
        { once: true, capture: true },
      ),
    box,
  );
  await target.click();
  await p.waitForTimeout(350);
  const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
  await cdp.send("Tracing.end");
  await done;
  cdp.off("Tracing.dataCollected", take);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  if (id === "tabs") await p.getByRole("tab").first().click();
  else if (id === "row") await p.getByRole("button", { name: "Close the order" }).click();
  else if (id !== "sort") await p.keyboard.press("Escape");
  await p.waitForTimeout(350);
  const press = events.find((e) => e.name === "press" && e.cat.includes("user_timing"));
  const seen = events.find((e) => e.name === "seen" && e.cat.includes("user_timing"));
  if (!press || !seen) return null;
  const main = events.filter(
    (e) =>
      e.pid === press.pid &&
      e.tid === press.tid &&
      e.ph === "X" &&
      e.ts + e.dur > press.ts &&
      e.ts < seen.ts,
  );
  const sum = (names) =>
    main.filter((e) => names.includes(e.name)).reduce((n, e) => n + (e.tdur ?? e.dur) / 1000, 0);
  // Asked for in the middle of a script: it has a line that did it.
  const asked = main.filter(
    (e) =>
      ["Layout", "UpdateLayoutTree"].includes(e.name) &&
      (e.args.beginData?.stackTrace ?? e.args.data?.stackTrace)?.length,
  );
  if (process.env.RULES && !globalThis.told) {
    const by = new Map();
    for (const e of events.filter(
      (x) => x.name === "SelectorStats" && x.ts > press.ts && x.ts < seen.ts,
    ))
      for (const t of e.args.selector_stats?.selector_timings ?? []) {
        const was = by.get(t.selector) ?? [0, 0, 0];
        by.set(t.selector, [
          was[0] + t["elapsed (us)"] / 1000,
          was[1] + t.match_attempts,
          was[2] + t.match_count,
        ]);
      }
    for (const [sel, [ms, tries, hits]] of [...by]
      .toSorted((x, y) => y[1][0] - x[1][0])
      .slice(0, 8))
      console.log(
        `   rule ${ms.toFixed(1)} ms, ${tries} tries, ${hits} hits: ${sel.slice(0, 150)}`,
      );
    console.log(
      "   elements restyled:",
      main
        .filter((e) => e.name === "UpdateLayoutTree")
        .map((e) => e.args.elementCount)
        .join(" "),
    );
  }
  const names = {};
  // What a thing did itself, without what it called.
  const stack = [];
  for (const e of main.toSorted((x, y) => x.ts - y.ts || y.dur - x.dur)) {
    while (stack.length && stack.at(-1).ts + stack.at(-1).dur <= e.ts) stack.pop();
    const ms = (e.tdur ?? e.dur) / 1000;
    if (stack.length) names[stack.at(-1).name] -= ms;
    names[e.name] = (names[e.name] ?? 0) + ms;
    stack.push(e);
  }
  return {
    names,
    all: sum(["RunTask", "ThreadControllerImpl::RunTask"]),
    styles: sum(["UpdateLayoutTree"]),
    layout: sum(["Layout"]),
    paint: sum(["Paint", "PrePaint", "Layerize", "Commit", "UpdateLayer"]),
    asked: asked.length,
    lines: asked.map((e) => {
      const f = (e.args.beginData?.stackTrace ?? e.args.data?.stackTrace)[0];
      return [
        `${e.name} ${f.url.split("/").pop()}:${f.lineNumber}:${f.columnNumber} ${f.functionName}`,
        (e.tdur ?? e.dur) / 1000,
        f,
      ];
    }),
  };
};
for (const [id, [path, role, name, box]] of Object.entries(WHAT)) {
  if (only && !only.split("|").includes(id)) continue;
  const pages = [];
  for (let i = 0; i < servers.length; i++) pages.push(await open(PORT + i, path));
  const runs = pages.map(() => []);
  for (let n = 0; n <= Number(times); n++)
    for (const [i, page] of pages.entries()) {
      const exact = typeof name === "string";
      const t = page.p
        .getByRole(role, { name, exact })
        .and(page.p.locator("main *"))
        .first()
        .or(page.p.getByRole(role, { name, exact }).first())
        .first();
      const r = await once(page, t, id, box).catch(
        (e) => (console.log(id, String(e).slice(0, 120)), null),
      );
      // The first time also compiles.
      if (n && r) runs[i].push(r);
    }
  for (const [i, r] of runs.entries()) {
    const m = (k) =>
      mid(r.map((x) => x[k]))
        .toFixed(1)
        .padStart(6);
    console.log(
      `${style} ${id.padEnd(15)} ${builds.split(",")[i].split("/").slice(-3).join("/").padEnd(24)} ${m("all")} ms: styles ${m("styles")}, layout ${m("layout")}, paint ${m("paint")}; asked for ${m("asked")} times`,
    );
    if (process.env.TOP) {
      const every = [...new Set(r.flatMap((x) => Object.keys(x.names)))].map((k) => [
        k,
        mid(r.map((x) => x.names[k] ?? 0)),
      ]);
      console.log(
        `   ${every
          .toSorted((x, y) => y[1] - x[1])
          .slice(0, 12)
          .map(([k, v]) => `${k} ${v.toFixed(1)}`)
          .join(", ")}`,
      );
      const by = new Map();
      for (const x of r)
        for (const [line, ms, f] of x.lines)
          by.set(line, [
            (by.get(line)?.[0] ?? 0) + ms / r.length,
            (by.get(line)?.[1] ?? 0) + 1 / r.length,
            f,
          ]);
      for (const [line, [ms, n, f]] of [...by].toSorted((x, y) => y[1][0] - x[1][0]).slice(0, 9)) {
        const text =
          readFileSync(
            resolve(builds.split(",")[i], "assets", f.url.split("/").pop()),
            "utf8",
          ).split("\n")[f.lineNumber - 1] ?? "";
        console.log(
          `   ${ms.toFixed(1)} ms ${n.toFixed(1)}x ${line.split(" ").slice(0, 1)} …${text.slice(Math.max(0, f.columnNumber - 70), f.columnNumber + 60)}…`,
        );
      }
    }
  }
  for (const { p } of pages) await p.context().close();
}
await b.close();
process.exit(0);
