// check-show.mjs [style,style]: the showpieces by keyboard alone, with calm motion, against axe while they are in use, and
// 360 pixels wide
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { site } from "./browser.mjs";

const styles = (process.argv[2] ?? "lobby,steel,outline,pop,console").split(",");
const axe = readFileSync(
  resolve(import.meta.dirname, "../node_modules/axe-core/axe.min.js"),
  "utf8",
);
const { go, end } = await site(Number(process.env.PORT ?? 4490));
let bad = 0;
const check = (ok, what) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
  if (!ok) bad++;
};
const look = async (p, what, where = "main") => {
  await p.evaluate(axe);
  const r = await p.evaluate(
    (at) => axe.run(document.querySelector(at), { resultTypes: ["violations"] }),
    where,
  );
  // Which heading a page of the book has is the choice of the page round it (`level`).
  const v = r.violations.filter(
    (x) => ["serious", "critical", "moderate"].includes(x.impact) && x.id !== "heading-order",
  );
  check(!v.length, `axe ${what}`);
  for (const x of v)
    for (const n of x.nodes.slice(0, 3))
      console.log(
        `     ${x.id}: ${n.target.join(" ").slice(0, 120)} ${(n.any[0]?.message ?? "").slice(0, 160)}`,
      );
};
const button = (p, name) => p.locator("[data-stage]").getByRole("button", { name, exact: true });
/** What a pack says at the moment. */
const says = (p) => p.locator("[data-stage] p [aria-live]").innerText();
const press = async (p, key, wait = 120) => {
  await p.keyboard.press(key);
  await p.waitForTimeout(wait);
};

for (const motion of [false, true]) {
  const how = motion ? "with motion" : "calm";
  const wait = motion ? 1500 : 150;
  const book = await go("components/flip-book", {}, { width: 1180, height: 900 }, { motion });
  const stage = book.locator("[data-stage] [role=group][tabindex='0']").first();
  const name = () => stage.getAttribute("aria-label");
  await stage.focus();
  const seen = [await name()];
  for (const k of ["ArrowRight", "ArrowRight", "End", "Home", "PageDown", "ArrowLeft"]) {
    await press(book, k, wait);
    seen.push(await name());
  }
  check(
    seen[1] !== seen[0] &&
      seen[2] !== seen[1] &&
      seen[4] === seen[0] &&
      seen[5] === seen[1] &&
      seen[6] === seen[0],
    `book ${how}: arrows, Page Down, Home and End (${seen.map((s) => s.split(", ")[1]).join(" > ")})`,
  );
  // By Tab alone: every stop is something one can see.
  const stops = [];
  for (let i = 0; i < 8; i++) {
    await press(book, "Tab", 60);
    stops.push(
      await book.evaluate(() => {
        const e = document.activeElement;
        const r = e.getBoundingClientRect();
        const name = e.getAttribute("aria-label") ?? e.textContent.trim().slice(0, 24);
        return !e.closest("[data-stage]")
          ? ""
          : r.width > 0 && !e.closest("[aria-hidden=true]")
            ? name
            : `HIDDEN ${name}`;
      }),
    );
  }
  check(
    !stops.some((s) => s.startsWith("HIDDEN")),
    `book ${how}: Tab goes to ${stops.filter(Boolean).join(" | ")}`,
  );
  await book.context().close();

  const pack = await go("components/pack-opening", {}, { width: 1180, height: 900 }, { motion });
  const told = [await says(pack)];
  await button(pack, "Tear it open").focus();
  let lost = false;
  for (let i = 0; i < 24 && !(await button(pack, "Next pack, 2 left").count()); i++) {
    await press(pack, "Enter", motion ? 900 : 120);
    told.push(await says(pack));
    lost ||= await pack.evaluate(() => document.activeElement === document.body);
  }
  check(
    (await button(pack, "Next pack, 2 left").count()) === 1,
    `pack ${how}: Enter alone opens it: ${[...new Set(told)].join(" > ")}`,
  );
  check(!lost, `pack ${how}: the focus is never lost`);
  check(
    (await pack.locator("[data-stage] ul li").count()) === 5,
    `pack ${how}: five cards at the end`,
  );
  await press(pack, "Enter", wait);
  check(
    /Low tide/.test(await says(pack)),
    `pack ${how}: on to the next pack (${await says(pack)})`,
  );
  await press(pack, "Enter", motion ? 2500 : 200);
  await button(pack, "Skip to all").click();
  await pack.waitForTimeout(wait);
  check(
    (await pack.locator("[data-stage] ul li").count()) === 4,
    `pack ${how}: skip lays all four out`,
  );
  await pack.context().close();

  const tilt = await go("components/tilt-card", {}, { width: 1180, height: 900 }, { motion });
  const card = tilt.locator("[data-stage] .aspect-5\\/7").first();
  const box = await card.boundingBox();
  const drawn = () =>
    card.evaluate((e) => [e, ...e.querySelectorAll("*")].map((x) => x.style.transform).join("|"));
  const flat = await drawn();
  await tilt.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.1);
  await tilt.waitForTimeout(600);
  check(
    motion ? (await drawn()) !== flat : (await drawn()) === flat,
    `tilt ${how}: ${motion ? "leans" : "stays flat"}`,
  );
  await tilt.context().close();

  const ins = await go("components/card-inspector", {}, { width: 1180, height: 900 }, { motion });
  const place = ins.getByRole("button", { name: "Look at Comet" });
  await place.focus();
  const rect = await place.boundingBox();
  await press(ins, "Enter", motion ? 1500 : 250);
  const inHand = ins.locator('[data-slot="card-inspector-stage"]');
  const side = () => inHand.locator("[aria-live]").innerText();
  const turned = [await side()];
  for (const k of ["Enter", "ArrowRight"]) {
    await press(ins, k, wait);
    turned.push(await side());
  }
  check(
    turned.join(" > ") === "Its front > Its back > Its front",
    `inspector ${how}: picked up and turned with the keys (${turned.join(" > ")})`,
  );
  await look(ins, `inspector ${how}`, "[data-slot=card-inspector-stage]");
  await press(ins, "Escape", motion ? 1600 : 300);
  check(
    (await inHand.count()) === 0 &&
      (await ins.evaluate(() => document.activeElement?.getAttribute("aria-label"))) ===
        "Look at Comet" &&
      (await place.boundingBox()).y === rect.y,
    `inspector ${how}: Escape puts it back, and the focus is on its place`,
  );
  await ins.context().close();

  const hand = await go("components/card-fan", {}, { width: 1180, height: 900 }, { motion });
  const list = hand.locator("[data-stage]").getByRole("listbox");
  await hand.locator("[data-stage]").evaluate((e) => {
    e.tabIndex = -1;
    e.focus();
  });
  await press(hand, "Tab", wait);
  for (const k of ["ArrowRight", "ArrowRight", "Enter"]) await press(hand, k, motion ? 500 : 60);
  check(
    (await list.locator('[aria-selected="true"]').getAttribute("aria-label")) === "Moon",
    `fan ${how}: Tab, arrows and Enter choose the third card`,
  );
  await hand.context().close();

  const pile = await go("components/card-stack", {}, { width: 1180, height: 900 }, { motion });
  const stack = pile.locator("[data-stage] [role=group][tabindex='0']").first();
  await stack.focus();
  const names = [];
  for (const k of ["ArrowRight", "ArrowRight", "ArrowLeft", "ArrowLeft", "ArrowLeft"]) {
    await press(pile, k, motion ? 250 : 60);
    names.push((await stack.getAttribute("aria-label")).split(", ")[1]);
  }
  check(
    names.join(" ") === "card 2 of 8 card 3 of 8 card 2 of 8 card 1 of 8 card 8 of 8",
    `stack ${how}: the arrows go through it (${names.join(", ")})`,
  );
  await pile.waitForTimeout(motion ? 1500 : 100);
  // Of the cards in the pile each lies lower than the one before it.
  const lies = await stack.evaluate((e) =>
    [...e.querySelectorAll("[data-deep]")]
      .toSorted((a, b) => a.dataset.deep - b.dataset.deep)
      .map((x) => Number(x.style.zIndex)),
  );
  check(
    lies.every((z, i) => !i || z < lies[i - 1]),
    `stack ${how}: the pile is in order`,
  );
  await pile.context().close();

  const deck = await go("components/swipe-deck", {}, { width: 1180, height: 900 }, { motion });
  const top = deck.locator("[data-stage] [role=group][tabindex='0']").first();
  await top.focus();
  const decided = [];
  for (const k of ["ArrowRight", "ArrowLeft", "Backspace", ...Array(7).fill("ArrowRight")]) {
    await press(deck, k, motion ? 150 : 50);
    decided.push((await top.getAttribute("aria-label")).split(". ")[0].split(", ")[1]);
  }
  check(
    decided.slice(0, 3).join() === "2 of 8,3 of 8,2 of 8" &&
      /kept 8 of 8/.test(await top.innerText()),
    `deck ${how}: decided, taken back and decided to the end by keys`,
  );
  await deck.context().close();

  const medal = await go("components/medal-reveal", {}, { width: 1180, height: 900 }, { motion });
  await medal.waitForTimeout(motion ? 2500 : 100);
  check(
    (await medal
      .locator("[data-stage] figcaption")
      .evaluate((e) => getComputedStyle(e).opacity)) === "1",
    `medal ${how}: its name is there`,
  );
  await medal.context().close();

  const many = await go("components/count-up", {}, { width: 1180, height: 900 }, { motion });
  await button(many, "Another day").click();
  await many.waitForTimeout(motion ? 1800 : 50);
  // What one sees: the digit of every wheel that is in its window.
  const seenNumber = await many
    .locator('[data-stage] [data-slot="count-up"]')
    .first()
    .evaluate((e) => {
      const box = e.getBoundingClientRect();
      const mid = box.top + box.height / 2;
      return [...e.querySelectorAll(".will-change-transform")]
        .map(
          (w) =>
            [...w.children].find((d) => {
              const r = d.getBoundingClientRect();
              return r.top <= mid && r.bottom > mid;
            })?.textContent,
        )
        .join("");
    });
  check(seenNumber === "8215", `count ${how}: the wheels show ${seenNumber}`);
  await many.context().close();

  const story = await go("components/story-player", {}, { width: 1180, height: 900 }, { motion });
  const opener = button(story, "Look back at the year");
  await opener.focus();
  await press(story, "Enter", motion ? 900 : 150);
  const box2 = story.locator('[data-slot="story-player"]');
  const at = async () => (await box2.locator("[aria-live]").innerText()).replace(/\s+/g, " ");
  const went = [await at()];
  if (motion) {
    await press(story, " ", 5600);
    check((await at()) === went[0], "story with motion: Space keeps the page");
    await press(story, " ", 5200);
    check((await at()) !== went[0], "story with motion: it goes on by itself");
    await press(story, "ArrowLeft", 500);
  }
  for (const k of ["ArrowRight", "ArrowLeft"]) {
    await press(story, k, motion ? 700 : 80);
    went.push(await at());
  }
  check(
    went[1] !== went[0] && went[2] === went[0],
    `story ${how}: the arrows turn its pages (${went.join(" > ")})`,
  );
  await look(story, `story ${how}`, "[data-slot=story-player]");
  await press(story, "Escape", motion ? 700 : 150);
  check(
    (await box2.count()) === 0 && (await opener.evaluate((e) => e === document.activeElement)),
    `story ${how}: Escape closes it, and the focus is back`,
  );
  await story.context().close();

  const year = await go("components/heatmap", {}, { width: 1180, height: 900 }, { motion });
  await year.locator('[data-stage] [role=gridcell][tabindex="0"]').focus();
  const day = () => year.evaluate(() => document.activeElement?.dataset.day);
  const days = [await day()];
  for (const k of ["ArrowUp", "ArrowLeft", "PageUp", "End"]) {
    await press(year, k, 80);
    days.push(await day());
  }
  check(
    days[1] === "2026-11-17" && days[2] === "2026-11-10" && days[3] < days[2] && !!days[4],
    `heatmap ${how}: day by day, a week and a page (${days.join(" > ")})`,
  );
  await year.context().close();

  const bin = await go("components/drag-to-bin", {}, { width: 1180, height: 900 }, { motion });
  await button(bin, "Throw Lighthouse away").focus();
  await press(bin, "Delete", motion ? 1500 : 80);
  const active = () => bin.evaluate(() => document.activeElement?.getAttribute("aria-label"));
  check(
    (await active()) === "Throw Whale away",
    `bin ${how}: Delete throws it, and the next has the focus`,
  );
  await press(bin, "Control+z", motion ? 1800 : 80);
  check(
    (await bin.locator("[data-stage] li:not([data-gone])").count()) === 7,
    `bin ${how}: Ctrl+Z takes it out again`,
  );
  const thing = await bin.locator("[data-stage] li").nth(2).boundingBox();
  const barrel = await bin.locator('[data-slot="drag-to-bin"] svg').first().boundingBox();
  await bin.mouse.move(thing.x + 40, thing.y + 50);
  await bin.mouse.down();
  await bin.mouse.move(barrel.x + barrel.width / 2, barrel.y - 20, { steps: 12 });
  await bin.mouse.up();
  await bin.waitForTimeout(motion ? 1500 : 80);
  check(
    (await bin.locator("[data-stage] li[data-gone]").count()) === 1,
    `bin ${how}: dropped over it, it is gone`,
  );
  await bin.context().close();

  const dock = await go("components/dock", {}, { width: 1180, height: 900 }, { motion });
  await button(dock, "Home").focus();
  await press(dock, "ArrowLeft", motion ? 700 : 80);
  const big = await dock.evaluate(() => {
    const e = document.activeElement;
    return [e?.textContent?.trim(), (e?.getBoundingClientRect().width ?? 0) / 46];
  });
  check(
    big[0] === "Camera" && (motion ? big[1] > 1.45 : big[1] < 1.02),
    `dock ${how}: the arrow goes round its end to ${big[0]}, ${big[1].toFixed(2)} times as large`,
  );
  await dock.context().close();
}
for (const style of styles)
  for (const mode of ["light", "dark"]) {
    const page = await go(
      "showpieces",
      { style, mode },
      { width: 1180, height: 5200 },
      { wait: 900 },
    );
    await look(page, `${style} ${mode} showpieces`);
    await page.context().close();
    const book = await go("components/flip-book", { style, mode }, { width: 1180, height: 900 });
    await button(book, "Page on").click();
    await book.waitForTimeout(200);
    await look(book, `${style} ${mode} open book`);
    await book.context().close();
    const pack = await go("components/pack-opening", { style, mode }, { width: 1180, height: 900 });
    await button(pack, "Tear it open").click();
    await pack.waitForTimeout(200);
    await look(pack, `${style} ${mode} pack, a card`);
    await button(pack, "Skip to all").click();
    await pack.waitForTimeout(250);
    await look(pack, `${style} ${mode} pack, all cards`);
    await pack.context().close();
  }
for (const style of styles)
  for (const path of [
    "showpieces",
    "components/flip-book",
    "components/pack-opening",
    "components/tilt-card",
    "components/card-inspector",
    "components/card-fan",
    "components/card-stack",
    "components/swipe-deck",
    "components/medal-reveal",
    "components/count-up",
    "components/heatmap",
    "components/drag-to-bin",
    "components/dock",
  ]) {
    const p = await go(path, { style }, { width: 360, height: 740 }, { touch: true, wait: 600 });
    const wide = await p.evaluate(() => document.documentElement.scrollWidth);
    check(wide <= 360, `360 pixels ${style} ${path} (${wide})`);
    await p.context().close();
  }
await end();
console.log(bad ? `${bad} wrong` : "all right");
process.exit(bad ? 1 : 0);
