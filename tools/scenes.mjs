// scenes.mjs: what a person does with each part, for motion.mjs (pictures) and pace.mjs (frame times)
const b = (p, name) => p.getByRole("button", { name, exact: true });
const over = async (l) => {
  const r = await l.boundingBox();
  await l.page().mouse.move(r.x + r.width / 2, r.y + r.height / 2);
};
const down = async (p, l) => {
  await over(l);
  await p.mouse.down();
};
const click = async (p, l) => {
  await down(p, l);
  await p.mouse.up();
};
export const SCENES = {
  button: {
    path: "components/button",
    size: { width: 560, height: 260 },
    async play(p, run) {
      const send = b(p, "Send order");
      await over(send);
      await run(100);
      await p.mouse.down();
      await run(130, "pressed");
      await p.mouse.up();
      await run(240, "let go");
      await click(p, b(p, "Book a truck"));
      await run(1200, "starts to work");
      await run(500, "done");
      await run(900);
      await run(260, "words come back");
      await click(p, b(p, "Ask the scale"));
      await run(890);
      await run(420, "did not work");
    },
  },
  popover: {
    path: "components/popover",
    async play(p, run) {
      const t = b(p, "What is SCH 40?");
      await click(p, t);
      await run(300, "opens");
      await click(p, t);
      await run(240, "closes");
      await click(p, t);
      await run(80);
      await click(p, t);
      await run(60, "closed half way");
      await click(p, t);
      await run(260, "opened again half way");
    },
  },
  menu: {
    path: "components/menu",
    async play(p, run) {
      await click(p, b(p, "Actions"));
      await run(300, "opens");
      await over(p.getByRole("menuitem", { name: "Change" }));
      await run(120);
      await over(p.getByRole("menuitem", { name: "Order again" }));
      await run(200, "mouse goes a line down");
      await over(p.getByRole("menuitem", { name: "Move to" }));
      await run(480, "menu in the menu");
      // A press while that one is open only closes it.
      await over(p.getByRole("menuitem", { name: "Change" }));
      await run(500, "and closes");
      await click(p, p.getByRole("menuitemcheckbox"));
      await run(260, "tick goes");
      await click(p, p.getByRole("menuitemcheckbox"));
      await run(260, "tick comes");
      await p.keyboard.press("Escape");
      await run(240, "Esc");
    },
  },
  select: {
    path: "components/select",
    async play(p, run) {
      const s = p.getByRole("combobox", { name: "Size" });
      await click(p, s);
      await run(300, "opens");
      await over(p.getByRole("option", { name: /^2 in/ }));
      await run(200, "mouse");
      await over(p.getByRole("option", { name: /^6 in/ }));
      await run(200, "two lines down");
      await p.mouse.down();
      await run(60);
      await p.mouse.up();
      await run(260, "chosen");
    },
  },
  dialog: {
    path: "components/dialog",
    size: { width: 700, height: 560 },
    at: { x: 150, y: 40 },
    async play(p, run) {
      await click(p, b(p, "In three steps"));
      await run(420, "opens");
      await click(p, b(p, "Next"));
      await run(420, "next step, taller");
      await click(p, b(p, "Next"));
      await run(420, "next step, lower");
      await click(p, b(p, "Back"));
      await run(120);
      await click(p, b(p, "Back"));
      await run(420, "back twice, half way");
      await p.keyboard.press("Escape");
      await run(100, "Esc");
      await run(300);
    },
  },
  tabs: {
    path: "components/tabs",
    size: { width: 560, height: 230 },
    async play(p, run) {
      const t = (name) => p.getByRole("tab", { name });
      await run(60);
      await click(p, t("Papers"));
      await run(380, "to the right, taller");
      await click(p, t("Remarks"));
      await run(120);
      await click(p, t("Goods"));
      await run(420, "back to the first, half way");
    },
  },
  toast: {
    path: "components/toast",
    size: { width: 460, height: 330 },
    at: { x: 540, y: 310 },
    async play(p, run) {
      await b(p, "That waits").evaluate((e) => e.click());
      await run(420, "comes");
      await run(1050);
      await run(260, "the wait ends");
      await b(p, "Bad news").evaluate((e) => e.click());
      await run(420, "a second one");
      await over(p.locator("[data-slot=toast]").first());
      await run(400, "mouse on the stack");
    },
  },
  nested: {
    path: "components/dialog",
    size: { width: 700, height: 560 },
    at: { x: 150, y: 40 },
    async play(p, run, wait) {
      await click(p, b(p, "Ask for a price"));
      await wait(500);
      await click(p, b(p, "Throw away"));
      await run(420, "one over the other");
      await p.mouse.click(310, 90);
      await run(260, "a click beside it: it nods and stays");
      await p.keyboard.press("Escape");
      await run(360, "Esc, the one behind comes back");
    },
  },
  shutter: {
    path: "components/shutter-dialog",
    size: { width: 700, height: 560 },
    at: { x: 150, y: 40 },
    async play(p, run) {
      await click(p, b(p, "Open bay shutter"));
      await run(480, "rolls down");
      await p.keyboard.press("Escape");
      await run(300, "rolls up");
    },
  },
  drawer: {
    path: "components/drawer",
    size: { width: 1000, height: 640 },
    at: { x: 0, y: 0 },
    async play(p, run, wait) {
      await click(p, b(p, "From the right"));
      await run(400, "opens");
      await p.keyboard.press("Escape");
      await run(300, "closes");
      await click(p, b(p, "From below"));
      await wait(500);
      const r = await p.getByRole("dialog").boundingBox();
      const cdp = await p.context().newCDPSession(p);
      const finger = (type, y) =>
        cdp.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: y ? [{ x: 500, y: r.y + 20 + y }] : [],
        });
      await finger("touchStart", 1);
      for (let i = 1; i < 12; i++) {
        await finger("touchMove", i * 14);
        await run(17, i === 1 ? "follows the finger" : "");
      }
      await finger("touchEnd");
      await run(300, "let go");
    },
  },
  accordion: {
    path: "components/accordion",
    async play(p, run, wait) {
      const t = p.locator("[data-slot=accordion-trigger]");
      await click(p, t.nth(1));
      await run(360, "one opens");
      await click(p, t.nth(1));
      await wait(70);
      await click(p, t.nth(1));
      await run(300, "closed and opened again half way");
    },
  },
  "nav-menu": {
    path: "components/navigation-menu",
    async play(p, run, wait) {
      await click(p, p.getByRole("button", { name: "Goods" }));
      await run(300, "opens");
      const next = p.getByRole("button", { name: "Service" });
      await over(next);
      await wait(34);
      await p.mouse.move((await next.boundingBox()).x + 12, (await next.boundingBox()).y + 9);
      await run(420, "the one beside it");
      await p.keyboard.press("Escape");
      await run(240, "Esc");
    },
  },
  tooltip: {
    path: "components/tooltip",
    size: { width: 420, height: 230 },
    async play(p, run, wait) {
      await over(b(p, "Print"));
      await wait(330);
      await run(260, "rest on it");
      await over(b(p, "Copy"));
      await run(260, "the one beside it");
      await p.mouse.move(20, 600);
      await run(200, "leaves");
    },
  },
  controls: {
    path: "components/checkbox",
    size: { width: 420, height: 230 },
    async play(p, run) {
      const c = p.getByRole("checkbox").first();
      await click(p, c);
      await run(260, "one press");
      await click(p, c);
      await run(260, "and another");
    },
  },
  toggles: {
    path: "components/toggle-group",
    size: { width: 420, height: 230 },
    async play(p, run) {
      await click(p, b(p, "Right"));
      await run(320, "to the far end");
      await click(p, b(p, "Middle"));
      await run(90);
      await click(p, b(p, "Left"));
      await run(320, "turns half way");
    },
  },
  stepper: {
    path: "components/stepper",
    size: { width: 660, height: 260 },
    async play(p, run) {
      await click(p, b(p, "Next"));
      await run(360, "a step on");
      await click(p, b(p, "Back"));
      await run(300, "and back");
    },
  },
  table: {
    path: "components/data-table",
    size: { width: 760, height: 520 },
    async play(p, run, wait) {
      await click(p, b(p, "Tons"));
      await run(360, "sorts");
      await click(p, b(p, "Tons"));
      await run(360, "the other way");
      await click(p, b(p, "Tons"));
      await wait(400);
      await click(p, p.getByRole("button", { name: /^More of/ }).first());
      await run(320, "a row shows more");
    },
  },
  tags: {
    path: "components/tag",
    size: { width: 560, height: 200 },
    async play(p, run) {
      await click(p, b(p, "Remove Late"));
      await run(320, "one is taken away");
    },
  },
  tree: {
    path: "components/tree",
    size: { width: 460, height: 400 },
    async play(p, run) {
      await click(p, p.getByRole("treeitem", { name: /Warehouse 2/ }));
      await run(320, "a place opens");
      await click(p, p.getByRole("treeitem", { name: /Warehouse 1/ }));
      await run(320, "another closes");
    },
  },
  form: {
    path: "components/form",
    size: { width: 560, height: 420 },
    async play(p, run) {
      await p.getByRole("textbox").first().fill("");
      await click(p, p.locator("[data-stage] button[type=submit]").first());
      await run(460, "cannot be sent");
    },
  },
  sidebar: {
    path: "screens/orders",
    size: { width: 1000, height: 640 },
    at: { x: 0, y: 0 },
    async play(p, run) {
      await click(p, b(p, "Fold the menu"));
      await run(340, "folds");
      await click(p, b(p, "Widen the menu"));
      await run(100);
      await click(p, b(p, "Fold the menu"));
      await run(300, "turns half way");
    },
  },
  orders: {
    path: "screens/orders",
    size: { width: 1000, height: 640 },
    at: { x: 0, y: 0 },
    async play(p, run, wait) {
      await wait(700);
      await click(p, p.getByRole("row", { name: /SO-1057/ }));
      await run(420, "an order opens");
    },
  },
  quotation: {
    path: "screens/quotation",
    size: { width: 1000, height: 640 },
    at: { x: 0, y: 0 },
    async play(p, run, wait) {
      const add = b(p, "Add a line");
      await add.scrollIntoViewIfNeeded();
      await wait(100);
      await click(p, add);
      await run(360, "a line comes");
      await click(p, p.getByRole("button", { name: /^Remove / }).first());
      await run(320, "and goes");
    },
  },
};
