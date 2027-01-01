// feel.mjs: how the parts move and what they show on the way. Times and ways are read from the tokens, as React's are.
import { readFileSync } from "node:fs";
import { go, launch, serve, UI } from "./lib.mjs";

const FILE = JSON.parse(readFileSync(`${UI}/tokens/paradise.tokens.json`, "utf8"));
const TOKENS = Object.fromEntries(
  Object.entries(FILE.style).map(([id, s]) => [
    id,
    s.$extensions["com.paradiseperkasa.ui"].css.light,
  ]),
);
const b = await launch();
const FIREFOX = process.env.ENGINE?.includes("firefox");
const stop = await serve("html");
let bad = 0;
const ok = (yes, what, more = "") => {
  if (!yes) bad++;
  console.log(
    `${yes ? "ok  " : "FAIL"} ${what}${yes ? "" : ` ${typeof more === "string" ? more : JSON.stringify(more)}`}`,
  );
};
/** Every movement that runs now on what fits `sel`, with its time. */
const runs = (p, sel, press = "") =>
  p.evaluate(
    ([s, name]) => {
      // In one go, so a slow machine can't miss a movement of 60 ms
      if (name.startsWith("#")) document.querySelector(name).hidePopover();
      else if (name)
        [...document.querySelectorAll("button")].find((x) => x.textContent.trim() === name).click();
      return document
        .getAnimations({ subtree: true })
        .filter((a) => a.effect.target?.matches(s))
        .map((a) => ({
          on: a.effect.target.id || a.effect.target.classList[0],
          what: `${a.effect.pseudoElement ?? ""} ${a.transitionProperty ?? a.animationName ?? Object.keys(a.effect.getKeyframes()[0]).filter((k) => !/offset|easing|composite/i.test(k))}`.trim(),
          time: Math.round(a.effect.getTiming().duration),
          delay: Math.round(a.effect.getTiming().delay),
          from: a.effect.getKeyframes()[0],
        }));
    },
    [sel, press],
  );
const time = (all, what) => all.find((a) => a.what === what)?.time ?? null;
const ms = (t) => Math.round(Number.parseFloat(t));

// Each style in its own time
await Promise.all(
  Object.entries(TOKENS).map(async ([style, t]) => {
    const p = await go(b, "html", { style }, { motion: true });
    await p.mouse.click(2, 300);
    const menu = await runs(p, "#actions", "Actions");
    ok(time(menu, "opacity") === ms(t["t-pop"]), `${style}: a menu opens in ${t["t-pop"]}`, menu);
    const grows = menu.find((a) => a.what === "scale")?.from.scale ?? "1";
    ok(
      Number(grows) === Number(t["pop-scale"] ?? 0.96),
      `${style}: it grows from ${t["pop-scale"]}`,
      menu,
    );
    await p.waitForTimeout(ms(t["t-pop"]) + 60);
    const closing = await runs(p, "#actions", "#actions");
    // Firefox can't hold back `display: none`, so there everything closes at once.
    if (!FIREFOX)
      ok(
        time(closing, "opacity") === ms(t["t-out"]),
        `${style}: and closes in ${t["t-out"]}`,
        closing,
      );
    const all = await runs(p, "#new-order, .pd-dialog-header, .pd-dialog-footer", "New order");
    const [box, head, foot] = ["new-order", "pd-dialog-header", "pd-dialog-footer"].map((n) =>
      all.filter((a) => a.on === n),
    );
    ok(
      time(box, "translate") === ms(t["t-box"]) && time(head, "opacity") === ms(t["t-box"]),
      `${style}: a dialog opens in ${t["t-box"]}`,
      { box, head },
    );
    ok(
      head[0]?.delay === ms(t.beat) && foot[0]?.delay === ms(t.beat) * 2,
      `${style}: what is in it waits ${t.beat}`,
      { head, foot },
    );
    await p.context().close();
  }),
);
// The app can turn it down
for (const [motion, want] of [
  ["0.5", ms(TOKENS.lobby["t-pop"]) / 2],
  ["0", null],
]) {
  const p = await go(b, "html", {}, { motion: true });
  await p.evaluate((m) => document.documentElement.style.setProperty("--motion", m), motion);
  await p.mouse.click(2, 300);
  const menu = await runs(p, "#actions", "Actions");
  ok(time(menu, "opacity") === want, `--motion: ${motion} is heard by the menu`, menu);
  const mark = (await runs(p, ".pd-tab", "Late")).filter((a) => a.what.startsWith("::before"));
  ok(
    want === null ? !mark.length : mark[0]?.time === ms(TOKENS.lobby["t-glide"]) / 2,
    `--motion: ${motion} is heard by the script`,
    mark,
  );
  await p.context().close();
}
{
  // Stripes, hover and a chosen row
  const p = await go(b, "html", { style: "steel" });
  const row = p.locator("tbody tr").nth(1);
  const ground = () => row.evaluate((e) => getComputedStyle(e).backgroundColor);
  const stripe = await ground();
  const is = (name) =>
    p.evaluate((n) => {
      const e = document.createElement("i");
      e.style.background = `var(${n})`;
      document.body.append(e);
      const c = getComputedStyle(e).backgroundColor;
      e.remove();
      return c;
    }, name);
  await row.hover();
  await p.waitForTimeout(150);
  ok(
    (await ground()) === (await is("--accent")) && (await ground()) !== stripe,
    "a striped row lights up under the pointer",
    { stripe, now: await ground() },
  );
  await p.mouse.move(2, 2);
  await row.evaluate((e) => (e.dataset.selected = ""));
  await p.waitForTimeout(150);
  ok(
    ![stripe, await is("--accent")].includes(await ground()),
    "a striped row shows that it is chosen",
    await ground(),
  );
  await p.context().close();
}
{
  // Card corners with a table, in every style
  const p = await go(b, "html");
  const seen = {};
  for (const style of Object.keys(TOKENS)) {
    await p.evaluate((s) => Paradise.look({ style: s }), style);
    seen[style] = await p.evaluate(
      () => getComputedStyle(document.querySelector(".pd-card:has(.pd-table-box)")).overflowX,
    );
  }
  ok(
    Object.entries(seen).every(([s, v]) => v === (s === "outline" ? "visible" : "clip")),
    "a card with a table cuts at its corners, not in Outline",
    seen,
  );
  await p.context().close();
}
{
  // One ground goes from line to line after the mouse, and is there at once with the keys
  const p = await go(b, "html", {}, { motion: true });
  await p.getByRole("button", { name: "Actions" }).click();
  await p.waitForTimeout(260);
  const line = (n) => p.locator(".pd-menu-item").nth(n);
  await line(0).hover();
  const ground = () =>
    p.evaluate(() => {
      const s = getComputedStyle(document.querySelector("#actions"), "::before");
      return {
        y: Number.parseFloat(s.translate.split(" ")[1] ?? 0),
        h: s.height,
        colour: s.backgroundColor,
      };
    });
  const first = await ground();
  await line(1).hover();
  const on = await runs(p, "#actions");
  await p.waitForTimeout(200);
  const second = await ground();
  ok(
    on.some((a) => a.what === "::before translate") && second.y > first.y + 20,
    "the lit ground glides after the mouse",
    { on, first, second },
  );
  await p.keyboard.press("ArrowDown");
  const still = await runs(p, "#actions");
  const third = await ground();
  ok(
    !still.some((a) => a.what.includes("translate")) &&
      third.y > second.y + 20 &&
      third.colour !== second.colour,
    "with the keys it is there at once, red on what removes",
    { still, third },
  );
  await p.context().close();
}
{
  // Errors make room, and the wrong fields shake
  const p = await go(b, "html", {}, { motion: true });
  const field = p.locator(".pd-field:has(#company)");
  const high = () => field.evaluate((e) => e.offsetHeight);
  const small = await high();
  await p.evaluate(() => {
    globalThis.seen = [];
    const f = document.querySelector(".pd-field:has(#company)");
    const look = () => {
      seen.push(f.offsetHeight);
      if (seen.length < 60) requestAnimationFrame(look);
    };
    look();
  });
  await p.getByRole("button", { name: "Save customer" }).click();
  const shaken = (await runs(p, ".pd-field")).filter((a) => a.what === "transform").length;
  await p.waitForTimeout(1100);
  const large = await high();
  const between = (await p.evaluate(() => seen)).filter(
    (h) => h > small + 1 && h < large - 1,
  ).length;
  ok(shaken === 3, "the three wrong fields shake", String(shaken));
  ok(large > small + 15 && between > 2, "an error makes room for itself step by step", {
    small,
    large,
    between,
  });
  ok(!(await p.locator("[data-moving]").count()), "and nothing of that stays behind");
  await p.evaluate(() => {
    const c = document.querySelector("#order [name=customer]");
    globalThis.server = c;
    Paradise.open("new-order");
  });
  await p.waitForTimeout(400);
  await p.evaluate(() => server.setAttribute("aria-invalid", "true"));
  await p.waitForTimeout(30);
  ok(
    (await runs(p, ".pd-field")).some((a) => a.what === "transform"),
    "a field that the server finds wrong shakes as well",
    await runs(p, ".pd-field"),
  );
  await p.context().close();
}
{
  // One dialog over the other, one that grows, and a panel from its side
  const p = await go(b, "html", {}, { motion: true });
  await p.evaluate(() => {
    document.body.insertAdjacentHTML(
      "beforeend",
      '<dialog class="pd-dialog" id="sure" data-size="sm"><div class="pd-dialog-header"><h2 class="pd-dialog-title">Sure?</h2></div><div class="pd-dialog-body"><p id="more">One</p></div></dialog>',
    );
    Paradise.open("new-order");
  });
  await p.waitForTimeout(300);
  await p.evaluate(() => Paradise.open("sure"));
  const behind = () =>
    p.evaluate(() => {
      const s = getComputedStyle(document.querySelector("#new-order"));
      return `${s.scale} ${s.filter}`;
    });
  const until = async (want) => {
    for (let i = 0; i < 40 && (await behind()) !== want; i++) await p.waitForTimeout(50);
    return (await behind()) === want;
  };
  ok(await until("0.95 brightness(0.9)"), "the dialog behind steps back", await behind());
  await p.waitForTimeout(300);
  await p.evaluate(
    () => (document.querySelector("#more").innerHTML = "One<br>Two<br>Three<br>Four"),
  );
  await p.waitForTimeout(40);
  ok(
    (await runs(p, "#sure")).some((a) => a.what === "height"),
    "a dialog glides to its new height",
    await runs(p, "#sure"),
  );
  await p.waitForTimeout(400);
  await p.keyboard.press("Escape");
  ok(await until("1 none"), "and it comes forward again", await behind());
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  await p.getByRole("tab", { name: "Late" }).click();
  const slide = await runs(p, ".pd-tab-panel");
  ok(
    slide.some((a) => a.what === "translate" && !a.from.translate.startsWith("-")),
    "a panel comes from the side of its tab",
    slide,
  );
  await p.waitForTimeout(300);
  await p.getByRole("tab", { name: "All" }).click();
  const back = await runs(p, ".pd-tab-panel");
  ok(
    back.some((a) => a.what === "translate" && a.from.translate.startsWith("-")),
    "and from the other side on the way back",
    back,
  );
  await p.context().close();
}
{
  // A list of tabs that is too long fades where it goes on
  const p = await go(b, "html", {}, { width: 360 });
  await p.evaluate(() =>
    document
      .querySelectorAll(".pd-tab")
      .forEach((t) => (t.textContent = `A rather long ${t.textContent}`)),
  );
  await p.waitForTimeout(80);
  const list = p.locator(".pd-tabs-list");
  const sides = () =>
    list.evaluate(
      (e) =>
        `${e.hasAttribute("data-before")} ${e.hasAttribute("data-after")} ${getComputedStyle(e).maskImage !== "none"}`,
    );
  const start = await sides();
  await list.evaluate((e) => (e.scrollLeft = 9999));
  await p.waitForTimeout(80);
  ok(
    start === "false true true" && (await sides()) === "true false true",
    "a long list of tabs fades on the side where it goes on",
    [start, await sides()],
  );
  await p.context().close();
}
{
  // How work ended, and words that are too long
  const p = await go(b, "html", {}, { motion: true });
  await p.evaluate(
    () =>
      (document.body.innerHTML =
        '<div style="width:140px"><button class="pd-button" id="a"><span>Send everything to everybody at once</span></button></div><button class="pd-button" id="b">Save</button>'),
  );
  const width = (id) => p.locator(id).evaluate((e) => e.offsetWidth);
  ok(
    (await width("#a")) <= 140 &&
      (await p.locator("#a span").evaluate((e) => e.scrollWidth > e.clientWidth)),
    "long words end in dots",
    String(await width("#a")),
  );
  const wide = await width("#b");
  const sign = async (state) => {
    await p
      .locator("#b")
      .evaluate(
        (e, s) =>
          s === "busy"
            ? e.setAttribute("aria-busy", "true")
            : (e.removeAttribute("aria-busy"), (e.dataset.state = s)),
        state,
      );
    await p.waitForTimeout(20);
    return p
      .locator("#b")
      .evaluate(
        (e) =>
          `${getComputedStyle(e, "::before").maskImage.length} ${getComputedStyle(e).animationName} ${getComputedStyle(e).webkitTextFillColor}`,
      );
  };
  const [busy, done, error] = [await sign("busy"), await sign("done"), await sign("error")];
  ok(
    new Set([busy, done, error].map((s) => s.split(" ")[0])).size === 3 &&
      error.includes("pd-shake") &&
      (await width("#b")) === wide,
    "a button shows that it works, is done, or failed, in the same width",
    { busy, done, error },
  );
  await p.context().close();
}
await b.close();
stop();
console.log(bad ? `${bad} FAILED` : "all of it moves as it should");
process.exit(bad ? 1 : 0);
