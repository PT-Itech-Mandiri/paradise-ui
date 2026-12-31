// reverse.mjs [style] [id,id]: opens, closes and opens again at chosen moments, not at random ones: in the same breath, in a microtask,
// one, two or three frames later, half way, just before the last frame, as its movement ends (before and after everyone else hears of
// it) and as it leaves the page. In the menubar the second opening is of the neighbour as well. Then once more while the page gets no
// frame at all after the popup is there, as on a computer that is too busy, and once with the page left half way. HEAVY=80 blocks the page for so many
// milliseconds each frame. PART=0/3 does a third of it, and it stops after MOST=8 faults. However it went, what is open must rest: seen in full, in its place, with nothing left of the way there.
import { site } from "./browser.mjs";

const [style = "lobby", only = ""] = process.argv.slice(2);
const PART = (process.env.PART ?? "0/1").split("/").map(Number);
const MOST = Number(process.env.MOST ?? 8);
const { go, end } = await site(Number(process.env.PORT ?? 4493));
/** id: [what opens it, the next one beside it, what opens]. Seen from the page: a selector and the words in it. */
const OPEN = {
  menubar: ["[data-slot=menubar-trigger]", "File", "View", "[data-slot=menu-content]"],
  menu: ["button", "Actions", null, "[data-slot=menu-content]"],
  popover: ["button", "What is SCH", null, "[data-slot=popover-content]"],
  select: ["[role=combobox]", "", null, "[data-slot=select-content]"],
  "date-picker": ["button", "", null, "[data-slot=date-picker]"],
  "navigation-menu": ["nav button", "Goods", "", "[data-slot=navigation-menu-popup]"],
  dialog: ["button", "In three steps", null, "[data-slot=dialog-content]"],
  "alert-dialog": ["button", "Delete order", null, "[data-slot=alert-dialog-content]"],
  "shutter-dialog": ["button", "Open bay shutter", null, "[data-slot=shutter-dialog-content]"],
  drawer: ["button", "From the right", null, "[data-slot=drawer-content]"],
};
const inside = async ([find, name, beside, box], heavy, [part, parts], most) => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const frame = () => new Promise((r) => requestAnimationFrame(r));
  const stage = document.querySelector("[data-stage]") ?? document;
  const word = (t) => [...stage.querySelectorAll(find)].find((e) => e.textContent.includes(t));
  const first = word(name);
  const next =
    beside === null
      ? null
      : beside
        ? word(beside)
        : first.closest("li")?.nextElementSibling?.querySelector("button");
  const all = () => [...document.querySelectorAll(box)].filter((e) => e.getClientRects().length);
  const at = (e) => {
    const r = e.getBoundingClientRect();
    return {
      bubbles: true,
      cancelable: true,
      composed: true,
      button: 0,
      detail: 1,
      pointerType: "mouse",
      pointerId: 1,
      isPrimary: true,
      clientX: r.x + r.width / 2,
      clientY: r.y + r.height / 2,
      view: window,
    };
  };
  const press = (e) => {
    const o = at(e);
    for (const t of ["pointerover", "pointerenter", "pointermove"])
      e.dispatchEvent(new PointerEvent(t, o));
    for (const t of ["mouseover", "mousemove"]) e.dispatchEvent(new MouseEvent(t, o));
    e.dispatchEvent(new PointerEvent("pointerdown", { ...o, buttons: 1 }));
    if (e.dispatchEvent(new MouseEvent("mousedown", { ...o, buttons: 1 }))) e.focus();
    e.dispatchEvent(new PointerEvent("pointerup", o));
    e.dispatchEvent(new MouseEvent("mouseup", o));
    e.dispatchEvent(new PointerEvent("click", o));
  };
  const close = () =>
    (document.activeElement ?? document.body).dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        code: "Escape",
        bubbles: true,
        cancelable: true,
        composed: true,
      }),
    );
  const runs = () =>
    all()
      .flatMap((e) => e.getAnimations())
      .filter((a) => a.playState === "running" || a.pending);
  const share = async (k) => {
    for (let i = 0; i < 60; i++) {
      const a = runs()[0];
      if (!a) return;
      const t = a.effect.getComputedTiming();
      if (Number(a.currentTime) >= Number(t.endTime) * k) return;
      await frame();
    }
  };
  const over = (late) =>
    new Promise((done) => {
      const a = runs();
      if (!a.length) return done();
      const go = () =>
        late ? queueMicrotask(() => queueMicrotask(() => queueMicrotask(done))) : done();
      a.at(-1).finished.then(go, go);
      for (const x of a) x.finish();
    });
  const MOMENTS = {
    "same breath": async () => undefined,
    microtask: () => Promise.resolve(),
    "one frame": frame,
    "after one frame": async () => (await frame(), await wait(0)),
    "two frames": async () => (await frame(), await frame()),
    "three frames": async () => (await frame(), await frame(), await frame()),
    "half way": () => share(0.5),
    "last frame": () => share(0.88),
    "as it ends": () => over(false),
    "just after it ends": () => over(true),
    "as it leaves": async () => {
      for (let i = 0; i < 60 && all().length; i++)
        await Promise.race([
          frame(),
          new Promise((r) => {
            const o = new MutationObserver(() => (o.disconnect(), r()));
            o.observe(document.body, { childList: true, subtree: true });
          }),
        ]);
    },
  };
  const see = () =>
    all().map((e) => {
      const s = getComputedStyle(e);
      return {
        opacity: s.opacity,
        scale: s.scale,
        translate: s.translate,
        transform: s.transform,
        inline: e.style.transition || e.style.opacity || e.style.transform || e.style.scale || "",
        attrs: [...e.attributes]
          .map((a) => a.name)
          .filter((n) => /style|instant|open|closed|moving/.test(n))
          .join(" "),
        runs: e
          .getAnimations()
          .map((a) => `${a.playState} ${Math.round(a.currentTime)}`)
          .join(),
      };
    });
  const good = (s) =>
    s.length === 1 &&
    Number(s[0].opacity) === 1 &&
    ["none", "1"].includes(s[0].scale) &&
    s[0].transform === "none" &&
    !s[0].inline &&
    !/starting|ending|closed/.test(s[0].attrs) &&
    !s[0].runs;
  const still = async () => {
    for (let i = 0; i < 90; i++) {
      await frame();
      if (i > 3 && !runs().length) {
        await frame();
        return;
      }
    }
  };
  const clear = async () => {
    for (let i = 0; i < 6 && all().length; i++) {
      close();
      for (const a of runs()) a.finish();
      await wait(30);
    }
    await wait(20);
  };
  if (heavy) {
    const block = () => {
      const t = performance.now();
      while (performance.now() - t < heavy);
      requestAnimationFrame(block);
    };
    requestAnimationFrame(block);
  }
  const bad = [];
  let n = 0;
  if (part === 0) {
    // No script runs in a frame any more from the moment it is there. It has to come into full view all the same.
    const real = requestAnimationFrame;
    const held = [];
    globalThis.requestAnimationFrame = (f) =>
      real((t) => (document.querySelector(box) ? held.push(f) : f(t)));
    press(first);
    await wait(1100);
    n++;
    const [s] = see();
    const r = all()[0]?.getBoundingClientRect();
    if (
      !s ||
      r.left < -1 ||
      r.right > innerWidth + 1 ||
      r.bottom > innerHeight + 1 ||
      Number(s.opacity) !== 1 ||
      !["none", "1"].includes(s.scale)
    )
      bad.push(`without a frame: ${JSON.stringify(s)}`);
    globalThis.requestAnimationFrame = real;
    for (const f of held) real(f);
    await still();
    if (!good(see())) bad.push(`the frames are back: ${JSON.stringify(see())}`);
    await clear();
  }
  for (const [a, one] of Object.entries(MOMENTS).filter((_, i) => i % parts === part))
    for (const [b, two] of Object.entries(MOMENTS))
      for (const to of next ? [first, next] : [first])
        for (const how of ["close", ...(next && to === next ? ["over"] : [])]) {
          if (bad.length >= most) return { n, bad };
          press(first);
          await one();
          if (how === "close") {
            close();
            await two();
          }
          const was = to.getAttribute("aria-expanded") === "true";
          press(to);
          await still();
          n++;
          // A press on what is still open closes it, which is right.
          const open = to.getAttribute("aria-expanded") === "true";
          const s = see();
          const wrong = () => (open ? !good(see()) : all().length);
          // A list waits a moment before it goes, and a slow page is not a wrong one. Only what stays wrong counts.
          for (let i = 0; i < 40 && wrong(); i++) await wait(heavy ? 100 : 40);
          if (wrong()) {
            bad.push(
              `${a} / ${how === "over" ? "straight over" : b}${to === next ? " / neighbour" : ""}${was ? " (was open)" : ""}: ${open ? "open" : "closed"} ${JSON.stringify(s)}; later ${JSON.stringify(see())}`,
            );
          }
          await clear();
          if (how === "over") break;
        }
  return { n, bad };
};
let faults = 0;
for (const [id, o] of Object.entries(OPEN)) {
  if (only && !only.split(",").includes(id)) continue;
  const p = await go(
    `components/${id}`,
    { style },
    { width: 1100, height: 720 },
    { motion: true, wait: 300 },
  );
  await p.locator("[data-stage]").evaluate((e) => e.scrollIntoView({ block: "center" }));
  try {
    const { n, bad } = await p.evaluate(
      `(${String(inside)})(${JSON.stringify([o, Number(process.env.HEAVY ?? 0), PART, MOST]).slice(1, -1)})`,
    );
    faults += bad.length;
    console.log(
      `${bad.length ? "FAIL" : "ok  "} ${id}, ${style}: ${n} ways, ${bad.length} do not rest`,
    );
    for (const b of bad) console.log("     ", b);
    if (PART[0] === 0) {
      // Taken out of the page on its way in: nothing of it may stay over the next page.
      await p.evaluate(([find, name]) => {
        const e = [...document.querySelectorAll(`[data-stage] ${find}`)].find((x) =>
          x.textContent.includes(name),
        );
        for (const [T, t] of [
          [PointerEvent, "pointerdown"],
          [MouseEvent, "mousedown"],
          [PointerEvent, "pointerup"],
          [MouseEvent, "mouseup"],
          [PointerEvent, "click"],
        ])
          e.dispatchEvent(
            new T(t, {
              bubbles: true,
              cancelable: true,
              composed: true,
              button: 0,
              detail: 1,
              pointerType: "mouse",
            }),
          );
        return new Promise((r) =>
          setTimeout(() => ((location.hash = "#/components/badge"), r()), 60),
        );
      }, o);
      await p.waitForTimeout(700);
      const left = await p.evaluate(
        (box) => ({
          box: document.querySelectorAll(box).length,
          lock:
            getComputedStyle(document.documentElement).overflowY === "hidden" ||
            getComputedStyle(document.body).overflow === "hidden",
          inert: document.querySelectorAll("#root[inert], #root[aria-hidden=true]").length,
        }),
        o[3],
      );
      if (left.box || left.lock || left.inert) {
        faults++;
        console.log(
          `FAIL ${id}, ${style}: the page was left half way and ${JSON.stringify(left)} stays`,
        );
      }
    }
  } catch (e) {
    faults++;
    console.log(`FAIL ${id}, ${style}: ${String(e).slice(0, 300)}`);
  }
  await p.context().close();
}
await end();
process.exit(faults ? 1 : 0);
