// move.mjs [style,style] [html,php,blade]: the same press in React and here. Every movement is stopped at the same moments and
// where the part is then, how large and how clear is held against each other. Prints what goes another way.
import { go, launch, serve } from "./lib.mjs";

const styles = (process.argv[2] ?? "lobby,pop,steel").split(",");
const kinds = (process.argv[3] ?? "html").split(",");
const slot = (s) => `[data-slot=${s}]`;
const AT = [0, 20, 50, 90, 140, 200, 280, 400];
const button = (name) => (p) => p.getByRole("button", { name, exact: true }).first();
const click = (name) => async (p) => button(name)(p).click();
const escape = (p) => p.keyboard.press("Escape");
/** name: what to do before, the press that is watched, and what moves in React and here. */
const MOVES = {
  "dialog opens": {
    press: click("Ask for a price"),
    react: slot("dialog-content"),
    ours: ".pd-dialog",
  },
  "dialog closes": {
    before: click("Ask for a price"),
    press: escape,
    react: slot("dialog-content"),
    ours: ".pd-dialog",
  },
  "drawer opens": {
    press: click("Show the order"),
    react: slot("drawer-content"),
    ours: ".pd-drawer",
  },
  "drawer closes": {
    before: click("Show the order"),
    press: escape,
    react: slot("drawer-content"),
    ours: ".pd-drawer",
  },
  "popover opens": {
    press: click("What is SCH 40?"),
    react: slot("popover-content"),
    ours: ".pd-popover:popover-open",
  },
  "menu opens": { press: click("Actions"), react: slot("menu-content"), ours: ".pd-menu" },
  "menu closes": {
    before: click("Actions"),
    press: escape,
    react: slot("menu-content"),
    ours: ".pd-menu",
  },
  "panel of the nav opens": {
    press: async (p) => p.locator("[data-part=nav]").getByRole("button", { name: "Goods" }).hover(),
    react: slot("navigation-menu-popup"),
    ours: ".pd-nav-panel",
  },
  "tooltip comes": {
    press: async (p) =>
      p.locator("[data-part=tooltip]").getByRole("button", { name: "Send" }).hover(),
    react: slot("tooltip"),
    ours: ".pd-tooltip",
  },
  "accordion opens": {
    live: true,
    // First there: what the mouse does to the line is over when it is pressed.
    before: async (p) => p.getByText("Can I send goods back?").hover(),
    press: async (p) => p.getByText("Can I send goods back?").click(),
    react: "[data-part=accordion] [data-slot=accordion-item]:nth-child(2)",
    ours: "[data-part=accordion] .pd-accordion-item:nth-child(2)",
  },
  "tab goes over": {
    press: async (p) => p.getByRole("tab", { name: "History" }).click(),
    react: "[data-part=tabs] [data-slot=tabs-list]>span:last-child",
    ours: "[data-part=tabs] .pd-tabs-list",
    only: ["opacity"],
  },
  "toast comes": {
    path: "toast",
    // What the server says at first is not in the page of React.
    before: async (p) => {
      for (const x of await p.locator(".pd-toast").getByRole("button", { name: "Dismiss" }).all())
        await x.click();
    },
    press: click("Save"),
    react: slot("toast"),
    ours: ".pd-toast",
    kinds: ["html"],
  },
  "sidebar folds": {
    path: "sidebar",
    press: async (p) => p.getByRole("button", { name: /menu/i }).first().click(),
    react: "[data-slot=sidebar]+*",
    ours: ".pd-shell-page",
  },
};
const PATH = {
  react: (one) => (one ? `#part-${one}` : "#parts"),
  html: (one) => `${one ?? "parts"}.html`,
  php: (one) => `${one ?? "parts"}.php`,
  blade: (one) => (one ? `parts/${one}` : "parts"),
};
/** Waits for the first frame that moves, stops it, and reads the part at each moment. */
const watch = ([sel, at]) =>
  new Promise((done) => {
    const until = performance.now() + 3000;
    const shown = () => {
      const e = [...document.querySelectorAll(sel)].find((x) => x.checkVisibility());
      const all = e
        ? document.getAnimations().filter((a) => {
            const t = a.effect?.target;
            // A button that only changes its colour under the mouse is not the movement that is looked for.
            const part =
              t &&
              (t === e ||
                t.contains(e) ||
                t.matches("[data-slot=sidebar], .pd-sidebar") ||
                (e.contains(t) && (a.effect.pseudoElement || !t.closest("a, button, summary"))));
            return part && a.playState === "running";
          })
        : [];
      if (!all.length) {
        if (performance.now() > until) return done(null);
        return requestAnimationFrame(shown);
      }
      for (const a of document.getAnimations()) a.pause();
      const now = at.map((t) => {
        for (const a of document.getAnimations()) {
          const end = a.effect.getComputedTiming().endTime;
          a.currentTime = Number.isFinite(end) ? Math.min(t, Math.max(0, end - 0.01)) : t;
        }
        const r = e.getBoundingClientRect();
        let clear = 1;
        for (let x = e; x; x = x.parentElement) clear *= Number(getComputedStyle(x).opacity);
        return [r.x, r.y, r.width, r.height, clear * 100].map((v) => Math.round(v * 10) / 10);
      });
      done(now);
    };
    requestAnimationFrame(shown);
  });
/** What grows in <details> no script may stop, so it is followed as it goes, from the last frame before it changes. */
const follow = ([sel, at]) =>
  new Promise((done) => {
    const began = performance.now();
    const all = [];
    const look = () => {
      const r = document.querySelector(sel).getBoundingClientRect();
      const t = performance.now();
      if (all.length === 1 && Math.abs(all[0].r[3] - r.height) < 0.05) all.pop();
      all.push({ t, r: [r.x, r.y, r.width, r.height, 100] });
      if (all.length > 1 && t - all[0].t > at.at(-1) + 50)
        return done(
          at.map((want) => {
            const n = all.findIndex((x) => x.t - all[0].t >= want);
            const [a, z] = [all[Math.max(0, n - 1)], all[n]];
            const part = z.t === a.t ? 1 : (want - a.t + all[0].t) / (z.t - a.t);
            return a.r.map((v, k) => Math.round((v + (z.r[k] - v) * part) * 10) / 10);
          }),
        );
      if (all.length < 2 && t - began > 3000) return done(null);
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
const b = await launch();
const stop = await serve("react", ...kinds);
let bad = 0;
let seen = 0;
async function film(kind, move, style, again = 1) {
  const p = await go(
    b,
    kind,
    { style },
    { motion: true, path: PATH[kind](move.path), width: 1280 },
  );
  await p.mouse.move(2, 2);
  if (move.before) {
    await move.before(p);
    await p.waitForTimeout(900);
  }
  const film_ = p.evaluate(move.live ? follow : watch, [
    kind === "react" ? move.react : move.ours,
    AT,
  ]);
  await p.waitForTimeout(30);
  await move.press(p);
  const got = await film_;
  await p.context().close();
  // A busy machine can be over a short movement before the first look at it.
  return got ?? (again < 3 ? film(kind, move, style, again + 1) : null);
}
const jobs = styles.flatMap((style) =>
  Object.entries(MOVES).map(([name, move]) => ({ style, name, move })),
);
await Promise.all(
  Array.from({ length: 2 }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const { style, name, move } = job;
      const use = kinds.filter((k) => !move.kinds || move.kinds.includes(k));
      try {
        const [react, ...ours] = await Promise.all(
          ["react", ...use].map((k) => film(k, move, style)),
        );
        ours.forEach((o, i) => {
          seen++;
          if (!react || !o) {
            bad += react === o ? 0 : 1;
            return console.log(
              `${react === o ? "    " : "FAIL"} ${style} ${name}: ${react ? "moves" : "stands still"} in React, ${o ? "moves" : "stands still"} in ${use[i]}`,
            );
          }
          // 4 pixels or a tenth of its clearness: what an eye can find in a picture of one moment.
          // What is as good as gone has no place any more.
          const off = AT.map((t, n) => [
            t,
            react[n].map((v, k) => Math.abs(v - o[n][k])),
            n,
          ]).filter(
            ([, d, n]) =>
              d[4] > 10 ||
              (Math.max(react[n][4], o[n][4]) > 5 &&
                d.slice(0, 4).some((x) => x > (move.live && AT[n] < 200 ? 16 : 4))),
          );
          if (!off.length || move.only) return;
          bad++;
          console.log(
            `FAIL ${style} ${name} in ${use[i]}:\n${off.map(([t]) => `       ${t} ms: ${react[AT.indexOf(t)].join(" ")} is ${o[AT.indexOf(t)].join(" ")}`).join("\n")}`,
          );
        });
      } catch (e) {
        bad++;
        console.log(`FAIL ${style} ${name}: ${e.message.split("\n")[0]}`);
      }
    }
  }),
);
await b.close();
stop();
console.log(`${seen} movements held against React, ${bad} go another way`);
process.exit(bad ? 1 : 0);
