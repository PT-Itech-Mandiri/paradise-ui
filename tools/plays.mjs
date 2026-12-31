// plays.mjs: what the hand does with each showpiece, for play.mjs
const button = (p, name) => p.getByRole("button", { name, exact: true });
/** The book in the window: its spine, the width of a page, its middle. */
const book = async (p) => {
  const b = await p
    .locator('[data-slot="flip-book"] [data-side-no]')
    .first()
    .locator("..")
    .boundingBox();
  const two = b.width > 500;
  return {
    spine: two ? b.x + b.width / 2 : b.x,
    w: two ? b.width / 2 : b.width,
    top: b.y,
    h: b.height,
  };
};
export const PLAYS = {
  "book-open": {
    path: "components/flip-book",
    async play({ p, run, click }) {
      await run(200);
      await click(button(p, "Page on"));
      await run(1100, "the cover opens", 5);
      await click(button(p, "Page on"), 60);
      await run(1100, "a page turns by itself", 4, 16);
      await click(button(p, "Page back"), 300);
      await run(1000, "and back", 4, 12);
    },
  },
  "book-pull": {
    path: "components/flip-book",
    async play({ p, run, click, to, down, up, mark }) {
      await click(button(p, "Page on"));
      await run(1000);
      const { spine, w, top, h } = await book(p);
      await to(spine + w - 20, top + h - 40, 400);
      await run(400, "the corner comes up", 4, 6);
      await down();
      mark("pulled by the lower corner", 6, 16);
      await to(spine + w * 0.2, top + h * 0.8, 700);
      await to(spine - w * 0.5, top + h * 0.75, 500);
      await to(spine + w * 0.5, top + h * 0.7, 500);
      await up();
      await run(700, "let go too early: it falls back", 4, 8);
      await to(spine + w * 0.6, top + h * 0.3, 300);
      await down();
      mark("thrown over from the middle of the page", 4, 14);
      await to(spine + w * 0.1, top + h * 0.32, 170);
      await up();
      await run(900);
    },
  },
  "book-fast": {
    path: "components/flip-book",
    async play({ p, run, click }) {
      const on = button(p, "Page on");
      await click(on);
      await run(1000);
      await click(on, 60);
      await run(60, "three times next, then back twice", 5, 20);
      await click(on, 40);
      await run(60);
      await click(on, 40);
      await run(160);
      await click(button(p, "Page back"), 100);
      await click(button(p, "Page back"), 40);
      await run(1300);
      const sky = p.getByRole("button", { name: "Garden", exact: true });
      if (await sky.count()) await click(sky);
      await run(1000);
      await p.keyboard.press("End");
      await run(1700, "End: through the book to its back", 6, 16);
    },
  },
  "tilt-move": {
    path: "components/tilt-card",
    async play({ p, run, to, down, up }) {
      const [a, b] = [
        await p.locator('[data-slot="tilt-card"]').first().boundingBox(),
        await p.locator('[data-slot="tilt-card"]').nth(1).boundingBox(),
      ];
      const at = (q, x, y) => [q.x + q.width * x, q.y + q.height * y];
      await to(...at(a, 0.1, 0.1), 300);
      await run(200, "to each corner", 7, 16);
      await to(...at(a, 0.92, 0.12), 380);
      await to(...at(a, 0.9, 0.92), 380);
      await to(...at(a, 0.08, 0.9), 380);
      await to(...at(a, 0.5, 0.5), 300);
      await down();
      await run(260, "pressed, then on to the plain one", 5, 12);
      await up();
      await to(...at(b, 0.85, 0.2), 420);
      await to(...at(b, 0.15, 0.8), 420);
      await to(b.x + b.width * 0.5, b.y - 60, 260);
      await run(900, "let go: it swings and lies still", 4, 8);
    },
  },
  "pack-pull": {
    path: "components/pack-opening",
    async play({ p, run, click, to, down, up, mark }) {
      const pack = await p.locator('[data-slot="pack"]').first().boundingBox();
      const y = pack.y + pack.height * 0.12;
      await to(pack.x + pack.width - 4, y, 500);
      await down();
      mark("the strip is torn off, let go half way, and torn on", 5, 24);
      await to(pack.x + pack.width * 0.55, y + 6, 520);
      await up();
      await run(220);
      await down();
      await to(pack.x - 30, y + 14, 420);
      await up();
      await run(1100, "the wrapper falls away", 4, 12);
      const stage = await p.locator('[data-slot="pack-opening"]').boundingBox();
      const [cx, cy] = [stage.x + stage.width / 2, stage.y + stage.height / 2 - 46];
      await to(cx - 90, cy + 60, 300);
      await down();
      mark("turned by hand", 4, 12);
      await to(cx + 70, cy + 40, 460);
      await up();
      await run(700);
      mark("thrown aside", 3, 12);
      await down();
      await to(cx - 130, cy + 30, 160);
      await up();
      await run(700);
      // On a slow machine the throw may have been a turn.
      if (await button(p, "Next card").count()) await click(button(p, "Next card"));
      for (let i = 0; i < 3; i++) {
        await click(button(p, "Turn it over"), i ? 30 : 380);
        if (i === 2) mark("a rare one", 5, 12);
        await run(700);
        if (i === 2) await run(500);
        await click(button(p, "Next card"), 30);
        await run(560);
      }
      await click(button(p, "Turn it over"), 30);
      await run(2300, "the best one", 7, 20);
      await click(button(p, "See them all"), 30);
      await run(1500, "all of them", 5, 12);
      const next = p.getByRole("button", { name: /^Next pack/ });
      await click(next, 30);
      await run(700, "the next pack comes forward", 5, 8);
    },
  },
  "pack-button": {
    path: "components/pack-opening",
    async play({ p, run, click }) {
      await click(button(p, "Tear it open"));
      await run(1700, "torn by the button", 5, 20);
      await click(button(p, "Turn it over"), 30);
      await run(120, "skipped in the middle of a turn", 4, 16);
      await click(button(p, "Skip to all"), 60);
      await run(1500);
    },
  },
};
