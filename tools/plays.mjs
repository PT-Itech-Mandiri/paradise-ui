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
  "look-turn": {
    path: "components/card-inspector",
    full: true,
    async play({ p, run, click, to, down, up, mark }) {
      const place = p.locator('[data-slot="card-inspector"]').nth(1);
      await run(200);
      await click(place, 300);
      await run(900, "picked up from its place", 6, 12);
      const size = p.viewportSize();
      const [cx, cy] = [size.width / 2, size.height / 2 - 60];
      const r = Math.min(170, size.width * 0.36);
      await to(cx + r * 0.8, cy, 300);
      await down();
      mark("turned by hand to its back", 7, 14);
      await to(cx - r, cy + 20, 900);
      await up();
      await run(800);
      await to(cx - r * 0.6, cy, 200);
      await down();
      mark("thrown round", 5, 14);
      await to(cx + r * 0.7, cy - 10, 130);
      await up();
      await run(1300);
      await click(button(p, "Put it back"), 380);
      await run(1000, "back to its place", 5, 10);
    },
  },
  "fan-move": {
    path: "components/card-fan",
    async play({ p, run, click, to }) {
      const b = await p.locator('[data-slot="card-fan"]').boundingBox();
      const y = b.y + b.height * 0.6;
      await run(300);
      await click(button(p, "Gather them"), 300);
      await run(900, "gathered", 4, 9);
      await click(button(p, "Spread them out"), 30);
      await run(1000, "spread out", 6, 10);
      const [l, w] = [b.x + b.width / 2 - Math.min(b.width / 2, 330), Math.min(b.width, 660)];
      await to(l + w * 0.2, y, 380);
      await run(300, "along the hand", 6, 16);
      await to(l + w * 0.8, y, 1000);
      await to(l + w * 0.45, y - 30, 420);
      await run(260);
      await p.mouse.down();
      await run(60, "chosen, and the hand closes round it", 5, 12);
      await p.mouse.up();
      await run(200);
      await to(b.x + b.width / 2, b.y - 40, 400);
      await run(700);
    },
  },
  "stack-leaf": {
    path: "components/card-stack",
    async play({ p, run, click, to, down, up, mark }) {
      const b = await p.locator('[data-slot="card-stack"] [data-deep="0"]').boundingBox();
      const [cx, cy] = [b.x + b.width / 2, b.y + b.height / 2];
      await to(cx + 30, cy + 40, 300);
      await down();
      mark("pulled aside: round and under the pile", 7, 12);
      await to(cx + 30 + b.width * 0.62, cy + 20, 420);
      await up();
      await run(900);
      await to(cx, cy, 200);
      await down();
      mark("let go too early: it lies down again", 3, 10);
      await to(cx - 50, cy + 10, 220);
      await up();
      await run(500);
      await click(button(p, "Card before"), 380);
      await run(900, "back: the last one comes out on top", 6, 9);
      const on = button(p, "Next card");
      await click(on, 200);
      await run(40, "four times next, quickly", 6, 14);
      for (let i = 0; i < 3; i++) {
        await click(on, 30);
        await run(60);
      }
      await run(1200);
    },
  },
  "deck-throw": {
    path: "components/swipe-deck",
    async play({ p, run, click, to, down, up, mark }) {
      const b = await p.locator('[data-slot="swipe-deck"] [data-deep="0"]').boundingBox();
      const [cx, cy] = [b.x + b.width / 2, b.y + b.height / 2];
      await to(cx + 20, cy + 50, 300);
      await down();
      mark("thrown to the right", 6, 12);
      await to(cx + 20 + b.width * 0.5, cy + 30, 360);
      await up();
      await run(700);
      await to(cx - 10, cy - 60, 200);
      await down();
      mark("taken at its head, and laid back", 4, 10);
      await to(cx - 70, cy - 50, 260);
      await up();
      await run(500);
      await click(button(p, "Pass"), 380);
      await run(60, "passed twice by the button, then both taken back", 7, 12);
      await click(button(p, "Pass"), 30);
      await run(500);
      const back = button(p, "Take the last one back");
      await click(back, 250);
      await run(140);
      await click(back, 30);
      await run(1000);
    },
  },
  "medal-drop": {
    path: "components/medal-reveal",
    full: true,
    async play({ p, run, click, to, down, up, mark }) {
      await run(2200);
      await click(button(p, "Give the next medal"), 300);
      await run(1900, "it drops, swings and hangs", 12, 9);
      const b = await p.locator('[data-slot="medal-reveal"] .cursor-grab').boundingBox();
      await to(b.x + b.width / 2, b.y + b.height * 0.7, 300);
      await down();
      mark("pushed by hand", 6, 14);
      await to(b.x + b.width * 1.2, b.y + b.height * 0.6, 420);
      await up();
      await run(1500);
    },
  },
  "count-roll": {
    path: "components/count-up",
    async play({ p, run, click }) {
      await run(1700, "from nought", 6, 10);
      await click(button(p, "Another day"), 300);
      await run(700, "down", 5, 8);
      await click(button(p, "Another day"), 30);
      await run(1700, "and up again on the way", 5, 9);
    },
  },
  "celebrate-fly": {
    path: "components/use-celebrate",
    full: true,
    async play({ p, run, click }) {
      await run(200);
      await click(button(p, "Finish the list"), 300);
      await run(2600, "fittings", 12, 11);
      await click(button(p, "Finish it with paper"), 200);
      await run(2800, "paper", 8, 16);
    },
  },
  "story-play": {
    path: "components/story-player",
    full: true,
    async play({ p, run, click, to, down, up, mark }) {
      await click(button(p, "Look back at the year"));
      await run(1700, "it opens, and the number rolls", 5, 14);
      const b = await p.locator('[data-slot="story-pages"]').boundingBox();
      await to(b.x + b.width * 0.7, b.y + b.height * 0.5, 300);
      await down();
      await run(50, "pressed on the right: the next page", 6, 6);
      await up();
      await run(900);
      await to(b.x + b.width * 0.1, b.y + b.height * 0.5, 300);
      await down();
      await run(50, "and on the left: the one before", 5, 6);
      await up();
      await run(900);
      await to(b.x + b.width * 0.5, b.y + b.height * 0.3, 300);
      await down();
      mark("pulled down to close", 6, 10);
      await to(b.x + b.width * 0.5, b.y + b.height * 0.3 + 240, 500);
      await up();
      await run(700);
    },
  },
  "heat-walk": {
    path: "components/heatmap",
    async play({ p, run, to }) {
      await run(1500, "it fills", 6, 12);
      const b = await p.getByRole("grid").boundingBox();
      await to(b.x + b.width * 0.4, b.y + 30, 300);
      await to(b.x + b.width * 0.8, b.y + 80, 700);
      await run(300, "a day under the mouse", 2, 8);
    },
  },
  "bin-throw": {
    path: "components/drag-to-bin",
    async play({ p, run, click, to, down, up, mark }) {
      const list = p.locator('[data-slot="drag-to-bin"]');
      const a = await list.locator("li").nth(1).boundingBox();
      const box = await list.locator("svg").first().boundingBox();
      const rim = [box.x + box.width / 2, box.y + 42];
      await to(a.x + a.width / 2, a.y + a.height / 2, 300);
      await down();
      mark("the lid opens, it falls in, the others close up", 12, 9);
      await to(rim[0] + 40, rim[1] - 90, 620);
      await up();
      await run(1300);
      await click(button(p, "Take it back"), 300);
      await run(1300, "and out again", 8, 9);
      const c = await list.locator("li").nth(4).boundingBox();
      await to(c.x + c.width / 2, c.y + c.height / 2, 300);
      await down();
      mark("let go too far away: it goes home", 4, 12);
      await to(c.x + 20, c.y + c.height + 20, 260);
      await up();
      await run(700);
    },
  },
  "dock-along": {
    path: "components/dock",
    async play({ p, run, to }) {
      const b = await p.locator('[data-slot="dock"]').boundingBox();
      const y = b.y + b.height / 2;
      await to(b.x + b.width * 0.2, y - 120, 200);
      await to(b.x + b.width * 0.2, y, 260);
      await run(300, "along the bar", 8, 12);
      await to(b.x + b.width * 0.85, y, 900);
      await to(b.x + b.width * 0.5, y, 400);
      await to(b.x + b.width * 0.5, y - 130, 200);
      await run(500, "and away", 3, 8);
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
