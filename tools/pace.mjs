// pace.mjs [style] [times] [thing|thing]: how long the frames are while something opens, with the processor four times slower. For each: the
// longest frame, how many of the frames in the first 700 ms took more than 20 ms, and the work of the first one.
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { site } from "./browser.mjs";

const [style = "lobby", times = "5", only = ""] = process.argv.slice(2);
const { go, end } = await site(Number(process.env.PORT ?? 4495));
const WHAT = {
  popover: ["components/popover", "button", /What is SCH/],
  menu: ["components/menu", "button", "Actions"],
  select: ["components/select", "combobox", "Size"],
  dialog: ["components/dialog", "button", "Ask for a price"],
  "alert-dialog": ["components/alert-dialog", "button", "Delete order"],
  "shutter-dialog": ["components/shutter-dialog", "button", "Open bay shutter"],
  drawer: ["components/drawer", "button", "From the right"],
  "date-picker": ["components/date-picker", "button", /Deliver on/],
  "navigation-menu": ["components/navigation-menu", "button", "Goods"],
  tabs: ["components/tabs", "tab", /Papers/],
  accordion: ["components/accordion", "button", /mill certificate/],
  "orders, open a row": ["screens/orders", "row", /SO-1050/],
  "orders, sort": ["screens/orders", "button", "Value"],
  "orders, fold the sidebar": ["screens/orders", "button", "Fold the menu"],
  "product, tabs": ["screens/product", "tab", "Facts"],
};
/** What the browser did since the start: milliseconds of layout, of styles and of scripts. */
const work = async (cdp) => {
  const { metrics } = await cdp.send("Performance.getMetrics");
  return ["LayoutDuration", "RecalcStyleDuration", "ScriptDuration"].map(
    (n) => 1000 * (metrics.find((m) => m.name === n)?.value ?? 0),
  );
};
const mid = (a) => a.toSorted((x, y) => x - y)[Math.floor(a.length / 2)] ?? 0;
const out = {};
for (const [id, [path, role, name]] of Object.entries(WHAT)) {
  if (only && !only.split("|").includes(id)) continue;
  const p = await go(path, { style }, { width: 1280, height: 800 }, { motion: true, wait: 900 });
  const cdp = await p.context().newCDPSession(p);
  await cdp.send("Performance.enable");
  const runs = [];
  for (let i = 0; i <= Number(times); i++) {
    const t = p
      .getByRole(role, { name, exact: typeof name === "string" })
      .and(p.locator("main *"))
      .first()
      .or(p.getByRole(role, { name, exact: typeof name === "string" }).first())
      .first();
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await p.evaluate(() => {
      globalThis.frames = [];
      let last = 0;
      const tick = (now) => {
        if (last) globalThis.frames.push(now - last);
        last = now;
        globalThis.watching = requestAnimationFrame(tick);
      };
      addEventListener(
        "pointerdown",
        () => {
          last = 0;
          globalThis.frames = [];
          tick(performance.now());
        },
        { once: true, capture: true },
      );
    });
    const before = await work(cdp);
    await t.click({ timeout: 4000 });
    await p.waitForTimeout(700);
    const f = await p.evaluate(
      () => (cancelAnimationFrame(globalThis.watching), globalThis.frames),
    );
    const after = await work(cdp);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    // The first time also loads and compiles, so it does not count.
    if (i) {
      let sum = 0;
      const near = f.filter((ms) => (sum += ms) < 700);
      runs.push({
        first: Math.max(...near.slice(0, 4)),
        rest: Math.max(...near.slice(4)),
        long: near.slice(4).filter((ms) => ms > 20).length,
        of: near.length,
        work: after.map((v, k) => v - before[k]),
      });
    }
    if (!/tabs|sort|fold|row/.test(id)) await p.keyboard.press("Escape");
    if (id.includes("tabs")) await p.getByRole("tab").first().click();
    if (id === "orders, open a row")
      await p.getByRole("button", { name: "Close the order" }).click();
    if (id.includes("fold")) await p.getByRole("button", { name: "Widen the menu" }).click();
    await p.waitForTimeout(450);
  }
  out[id] = {
    opening: Math.round(mid(runs.map((r) => r.first))),
    longest: Math.round(mid(runs.map((r) => r.rest))),
    long: mid(runs.map((r) => r.long)),
    frames: mid(runs.map((r) => r.of)),
    work: [0, 1, 2].map((k) => Math.round(mid(runs.map((r) => r.work[k])))),
  };
  console.log(
    `${style} ${id}: opening ${out[id].opening} ms, longest after ${out[id].longest} ms, ${out[id].long} of ${out[id].frames} over 20 ms; layout ${out[id].work[0]}, styles ${out[id].work[1]}, scripts ${out[id].work[2]} ms`,
  );
  await p.context().close();
}
writeFileSync(
  resolve(import.meta.dirname, `../../out/ui/pace-${process.env.NAME ?? "now"}-${style}.json`),
  JSON.stringify(out, null, 1),
);
await end();
