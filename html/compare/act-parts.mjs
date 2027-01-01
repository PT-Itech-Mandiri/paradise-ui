// act-parts.mjs [chromium|firefox] [old] [html|php|blade]: what the parts of html/docs do, each in its own section, by mouse, by
// keys and by finger. `old` uses browsers from before commandfor, anchor positions and field-sizing.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { go, launch, serve, url } from "./lib.mjs";

const engine = process.argv[2] ?? "chromium";
const old = process.argv.includes("old");
const only = ["html", "php", "blade"].filter((k) => process.argv.includes(k));
const kinds = only.length ? only : ["html", "php", "blade"];
const b = await launch(old ? `old-${engine}` : engine);
const stop = await serve(...kinds);
let bad = 0;
const ok = (yes, what, more = "") => {
  if (!yes) bad++;
  console.log(
    `${yes ? "ok  " : "FAIL"} ${what}${yes ? "" : ` ${typeof more === "string" ? more : JSON.stringify(more)}`}`,
  );
};
console.log(`${engine} ${b.version()}`);
const where = { html: ["parts.html", ""], php: ["parts.php", ""], blade: ["parts", "parts/"] };
const page = (kind, one) =>
  url(kind, one ? `${where[kind][1]}${one}${kind === "blade" ? "" : `.${kind}`}` : where[kind][0]);
const key = async (p, ...k) => {
  for (const x of k) {
    await p.keyboard.press(x);
    await p.waitForTimeout(40);
  }
};
const focus = (p) =>
  p.evaluate(
    () =>
      document.activeElement?.getAttribute("aria-label") ||
      document.activeElement?.textContent?.trim().split("\n")[0].trim() ||
      document.activeElement?.id ||
      document.activeElement?.tagName,
  );
const until = (p, test, arg) =>
  p.waitForFunction(test, arg, { timeout: 4000 }).then(
    () => true,
    () => false,
  );
const dir = mkdtempSync(join(tmpdir(), "pd-"));
const small = join(dir, "packing list.pdf");
const large = join(dir, "drawing.pdf");
writeFileSync(small, "x".repeat(2000));
writeFileSync(large, Buffer.alloc(11_000_000));

async function most(kind) {
  const p = await go(b, kind, {}, { motion: true, url: page(kind) });
  const s = (id) => p.locator(`section[data-part="${id}"]`);
  // Checkbox: one for all of them
  const papers = s("checkbox").locator("input[type=checkbox]");
  const state = () =>
    papers.evaluateAll((l) =>
      l
        .slice(0, 3)
        .map((x) => (x.indeterminate ? "-" : Number(x.checked)))
        .join(""),
    );
  ok(
    (await state()) === "-10",
    `${kind}: the checkbox over others shows that some are chosen`,
    await state(),
  );
  await papers.first().click();
  ok((await state()) === "111", `${kind}: it chooses all`, await state());
  await papers.nth(1).click();
  await papers.nth(2).click();
  ok((await state()) === "000", `${kind}: and it follows when none is left`, await state());
  const sent = await papers.first().evaluate((x) => x.name);
  ok(!sent, `${kind}: it does not go along with the form`, sent);
  // Radio
  await s("radio").getByRole("radio", { name: "Every week" }).focus();
  await key(p, "ArrowUp");
  ok(
    await s("radio").getByRole("radio", { name: "Every day" }).isChecked(),
    `${kind}: the arrows choose the radio before`,
  );
  await s("radio").getByText("You fetch it").click();
  ok(
    await s("radio").locator('input[value="fetch"]').isChecked(),
    `${kind}: a press anywhere on a card chooses it`,
  );
  // Switch
  const late = s("switch").getByRole("switch").first();
  const was = await late.isChecked();
  await late.focus();
  await key(p, "Space");
  ok((await late.isChecked()) !== was, `${kind}: Space turns a switch`);
  await s("switch").getByText("Tell me when an order is late").click();
  ok((await late.isChecked()) === was, `${kind}: and so does a press on its words`);
  ok(
    await s("switch").getByRole("switch").nth(2).isDisabled(),
    `${kind}: a switch that is off limits stays`,
  );
  // Text area
  const area = s("textarea").locator("textarea");
  const [h] = [(await area.boundingBox()).height];
  await area.fill("one\ntwo\nthree\nfour\nfive\nsix\nseven");
  await p.waitForTimeout(60);
  const grown = (await area.boundingBox()).height;
  ok(grown > h + 50, `${kind}: a text area grows with what is written`, [h, grown]);
  // File
  const file = s("file-upload").locator("input");
  const title = s("file-upload").locator(".pd-file-title");
  await file.setInputFiles(small);
  ok(
    (await title.textContent()) === "packing list.pdf",
    `${kind}: the name of the file stands there`,
    await title.textContent(),
  );
  await file.setInputFiles([small, large]);
  await p.waitForTimeout(100);
  ok(
    (await title.textContent()) === "2 files" &&
      /10 MB/.test(await s("file-upload").locator(".pd-error").textContent()) &&
      (await s("file-upload").locator(".pd-error").isVisible()),
    `${kind}: a file that is too large is named under the field`,
    await s("file-upload").textContent(),
  );
  await file.setInputFiles([]);
  ok(!(await file.evaluate((x) => x.validationMessage)), `${kind}: and the error goes with it`);
  // Accordion
  const first = s("accordion").locator("details").nth(0);
  const second = s("accordion").locator("details").nth(1);
  await second.locator("summary").focus();
  await key(p, "Enter");
  ok(
    (await until(
      p,
      () => document.querySelectorAll("section[data-part=accordion] details[open]").length === 1,
    )) &&
      (await second.evaluate((d) => d.open)) &&
      !(await first.evaluate((d) => d.open)),
    `${kind}: one question is open at a time`,
  );
  // Alert
  const close = s("alert").getByRole("button", { name: "Dismiss" });
  await close.focus();
  await key(p, "Enter");
  const gone = await until(
    p,
    () => !document.querySelector("section[data-part=alert] [data-pd-dismiss]"),
  );
  ok(
    gone && (await focus(p)) !== "BODY",
    `${kind}: an alert goes, and the focus goes on`,
    await focus(p),
  );
  // Popover
  const ask = s("popover").locator("button").first();
  const bubble = s("popover").locator(".pd-popover").first();
  await ask.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
  await ask.click();
  await p.waitForTimeout(260);
  const [a, c] = [await ask.boundingBox(), await bubble.boundingBox()];
  ok(
    c &&
      Math.abs(c.x + c.width / 2 - a.x - a.width / 2) < 1.5 &&
      // Over it where there is no room below.
      Math.min(Math.abs(c.y - a.y - a.height - 6), Math.abs(a.y - c.y - c.height - 6)) < 4,
    `${kind}: a popover stands under its button, in the middle`,
    [a, c],
  );
  ok(
    (await ask.getAttribute("aria-expanded")) === "true" || !old,
    `${kind}: its button says that it is open`,
  );
  await key(p, "Escape");
  await p.waitForTimeout(250);
  ok(
    !(await bubble.isVisible()) && (await focus(p)) === "What is SCH 40?",
    `${kind}: Escape closes it`,
    await focus(p),
  );
  await p.evaluate(() => Paradise.open("sch"));
  await p.waitForTimeout(260);
  const again = await bubble.boundingBox();
  ok(
    again && Math.abs(again.x - c.x) < 1.5 && Math.abs(again.y - c.y) < 1.5,
    `${kind}: a script opens it in the same place`,
    [c, again],
  );
  await p.evaluate(() => Paradise.close("sch"));
  // Drawer
  const show = s("drawer").getByRole("button", { name: "Show the order" });
  const drawer = s("drawer").locator("dialog");
  await show.click();
  await p.waitForTimeout(450);
  const box = await drawer.boundingBox();
  const view = p.viewportSize();
  ok(
    box && Math.abs(box.x + box.width - view.width) < 1 && box.height > view.height - 40,
    `${kind}: a drawer stands at the right side`,
    box,
  );
  for (let i = 0; i < 5; i++) await key(p, "Tab");
  ok(
    await drawer.evaluate((d) => d.contains(document.activeElement)),
    `${kind}: the focus stays in it`,
  );
  await key(p, "Escape");
  await p.waitForTimeout(450);
  ok(
    !(await drawer.isVisible()) && (await focus(p)) === "Show the order",
    `${kind}: Escape closes it and the focus goes back`,
    await focus(p),
  );
  // Navigation
  const nav = s("nav");
  const goods = nav.getByRole("button", { name: "Goods" });
  await nav.scrollIntoViewIfNeeded();
  await goods.hover();
  await p.waitForTimeout(500);
  const panel = nav.locator(".pd-nav-panel").first();
  const [w, n] = [await goods.boundingBox(), await panel.boundingBox()];
  ok(
    n && Math.abs(n.y - w.y - w.height - 8) < 4 && n.x < w.x + w.width && n.x + n.width > w.x,
    `${kind}: a panel opens under the mouse, below its word`,
    [w, n],
  );
  await panel.hover();
  await p.waitForTimeout(500);
  ok(await panel.isVisible(), `${kind}: and stays while the mouse is in it`);
  await p.mouse.move(4, 4);
  ok(
    await until(p, () => !document.querySelector(".pd-nav-panel:popover-open")),
    `${kind}: and goes with the mouse`,
  );
  await goods.focus();
  await key(p, "Enter");
  await p.waitForTimeout(250);
  ok(await panel.isVisible(), `${kind}: Enter opens it as well`);
  await p.evaluate(() =>
    document.body.dispatchEvent(
      new PointerEvent("pointerover", { pointerType: "mouse", bubbles: true }),
    ),
  );
  await p.waitForTimeout(350);
  ok(await panel.isVisible(), `${kind}: and a mouse that only lies there does not close it`);
  await key(p, "Tab");
  ok(
    await panel.evaluate((d) => d.contains(document.activeElement)),
    `${kind}: the next Tab goes into it`,
    await focus(p),
  );
  await key(p, "Escape");
  ok(
    (await until(p, () => !document.querySelector(".pd-nav-panel:popover-open"))) &&
      (await focus(p)) === "Goods",
    `${kind}: Escape goes back to its button`,
    await focus(p),
  );
  // Tooltip
  const tips = s("tooltip").locator("button");
  await tips.first().scrollIntoViewIfNeeded();
  await p.mouse.move(4, 4);
  await p.waitForTimeout(300);
  await tips.first().hover();
  await p.waitForTimeout(150);
  ok(!(await p.locator(".pd-tooltip:popover-open").count()), `${kind}: a tooltip waits a moment`);
  await p.waitForTimeout(450);
  const tip = p.locator(".pd-tooltip");
  const [t, u] = [await tip.boundingBox(), await tips.first().boundingBox()];
  ok(
    t && Math.abs(t.x + t.width / 2 - u.x - u.width / 2) < 1.5 && u.y - t.y - t.height > 2,
    `${kind}: it stands over the button`,
    [t, u],
  );
  ok(
    (await tips.first().getAttribute("aria-describedby"))?.includes("pd-tooltip"),
    `${kind}: a screen reader hears it`,
  );
  await tips.nth(1).hover();
  await p.waitForTimeout(80);
  ok(
    ((await tip.textContent()) ?? "").startsWith("Print"),
    `${kind}: the next one comes at once`,
    await tip.textContent(),
  );
  await key(p, "Escape");
  ok(!(await p.locator(".pd-tooltip:popover-open").count()), `${kind}: Escape takes it away`);
  ok(
    (await tips.nth(1).getAttribute("aria-label")) === "Print",
    `${kind}: a picture is called what its tooltip says`,
  );
  // Links of the pages
  const now = s("pagination").locator("[aria-current=page]");
  ok((await now.textContent())?.trim() === "4", `${kind}: page 4 is the one you are on`);
  await p.context().close();
}
async function select(kind) {
  // After the mouse the first line, as in React, whoever draws the list.
  const p = await go(b, kind, {}, { motion: true, url: page(kind) });
  const s = p.locator('section[data-part="select"] select').first();
  await s.scrollIntoViewIfNeeded();
  await s.click();
  await p.waitForTimeout(260);
  await key(p, "ArrowDown");
  const line = await p.evaluate(() => document.activeElement?.textContent?.trim());
  ok(line === "30 days", `${kind}: after the mouse the down arrow lands on the first line`, line);
  await key(p, "Enter");
  await p.waitForTimeout(200);
  ok((await s.inputValue()) === "30", `${kind}: and Enter takes it`, await s.inputValue());
  await p.context().close();
}
async function toast(kind) {
  const p = await go(b, kind, {}, { motion: true, url: page(kind, "toast") });
  const all = p.locator(".pd-toast:not([data-leaving])");
  ok(
    await until(p, () => document.querySelector(".pd-toast")),
    `${kind}: what the server says comes as a toast`,
  );
  await p.evaluate(
    () =>
      void Paradise.toast({ title: "Order saved", variant: "success", action: { label: "Undo" } }),
  );
  await p.waitForTimeout(100);
  ok((await all.count()) === 2, `${kind}: a second one comes on top`, String(await all.count()));
  await p.evaluate(() => {
    globalThis.job = Paradise.toast({ id: "job", title: "Sending", variant: "loading" });
  });
  await p.waitForTimeout(80);
  await p.evaluate(() => job.update({ title: "Sent", variant: "success" }));
  await p.waitForTimeout(60);
  ok(
    (await all.first().locator("p").first().textContent()) === "Sent",
    `${kind}: one that waits tells how it ended`,
  );
  await key(p, "F6");
  ok(
    await all.first().evaluate((e) => e === document.activeElement),
    `${kind}: F6 goes there`,
    await focus(p),
  );
  await key(p, "Escape");
  await p.waitForTimeout(100);
  ok((await all.count()) === 2, `${kind}: Escape takes that one away`, String(await all.count()));
  const front = await all.first().boundingBox();
  await p.mouse.move(front.x + 20, front.y + 12);
  await p.waitForTimeout(6000);
  ok(
    (await all.count()) === 2,
    `${kind}: they wait while the mouse is on them`,
    String(await all.count()),
  );
  await p.mouse.down();
  await p.mouse.move(front.x + 120, front.y + 12, { steps: 4 });
  await p.mouse.move(front.x + 330, front.y + 12, { steps: 4 });
  await p.mouse.up();
  await p.waitForTimeout(100);
  ok((await all.count()) === 1, `${kind}: a swipe takes one away`, String(await all.count()));
  await p.mouse.move(4, 4);
  ok(
    (await until(p, () => !document.querySelector(".pd-toast"))) ||
      (await until(p, () => !document.querySelector(".pd-toast"))),
    `${kind}: the last one leaves by itself`,
  );
  ok(
    !(await p.locator(".pd-toasts:popover-open").count()),
    `${kind}: and nothing of them is left over the page`,
  );
  await p.context().close();
}
async function sidebar(kind) {
  const p = await go(b, kind, {}, { motion: true, url: page(kind, "sidebar") });
  const side = p.locator(".pd-sidebar");
  const button = p.locator("[data-pd-sidebar]");
  const width = async () => Math.round((await side.boundingBox()).width);
  const wide = await width();
  ok(
    (await button.getAttribute("aria-expanded")) === "true",
    `${kind}: the button says the sidebar is open`,
  );
  await button.click();
  await p.waitForTimeout(500);
  const narrow = await width();
  ok(narrow < wide / 2 && narrow > 40, `${kind}: it folds to a row of pictures`, [wide, narrow]);
  await side.getByRole("link").first().hover();
  await p.waitForTimeout(500);
  ok(
    /Orders/.test(
      (await p
        .locator(".pd-tooltip")
        .textContent()
        .catch(() => "")) ?? "",
    ),
    `${kind}: folded, a tooltip has the name`,
  );
  await p.reload();
  await p.waitForSelector(".pd-sidebar");
  ok((await width()) === narrow, `${kind}: it stays folded on the next page`, [
    narrow,
    await width(),
  ]);
  await button.click();
  await p.waitForTimeout(500);
  ok((await width()) === wide, `${kind}: and opens again`);
  await p.context().close();
  const q = await go(
    b,
    kind,
    {},
    {
      motion: true,
      url: page(kind, "sidebar"),
      width: 390,
      height: 800,
      touch: engine === "chromium",
    },
  );
  const s2 = q.locator(".pd-sidebar");
  ok(!(await s2.isVisible()), `${kind}: on a phone it is away`);
  await q.locator("[data-pd-sidebar]").click();
  await q.waitForTimeout(450);
  ok(
    (await s2.isVisible()) &&
      (await q.evaluate(() =>
        document.querySelector(".pd-sidebar").contains(document.activeElement),
      )),
    `${kind}: it opens over the page and has the focus`,
    await focus(q),
  );
  ok(
    await q.evaluate(() => document.querySelector(".pd-shell-page").inert),
    `${kind}: the page under it rests`,
  );
  await key(q, "Escape");
  await q.waitForTimeout(450);
  ok(
    !(await s2.isVisible()) &&
      !(await q.evaluate(() => document.querySelector(".pd-shell-page").inert)) &&
      (await focus(q)) === "Menu",
    `${kind}: Escape closes it and the focus goes back`,
    await focus(q),
  );
  if (engine === "chromium") {
    // By finger: a slow short pull springs back, a long one closes.
    const cdp = await q.context().newCDPSession(q);
    const touch = (type, x, y) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y }],
      });
    const pull = async (from, to, steps, wait) => {
      await touch("touchStart", from, 400);
      for (let i = 1; i <= steps; i++) {
        await touch("touchMove", from + ((to - from) * i) / steps, 400);
        await q.waitForTimeout(wait);
      }
      await touch("touchEnd");
      await q.waitForTimeout(450);
    };
    await q.locator("[data-pd-sidebar]").click();
    await q.waitForTimeout(450);
    await pull(200, 150, 10, 40);
    ok(await s2.isVisible(), `${kind}: a short pull springs back`);
    await pull(220, 10, 8, 16);
    ok(!(await s2.isVisible()), `${kind}: a swipe closes it`);
  }
  await q.context().close();
}
async function pages(kind) {
  const p = await go(b, kind, {}, { motion: true });
  const nav = p.locator(".pd-pagination").first();
  const count = nav.locator(".pd-pagination-count");
  ok(
    /^1.6 of 14 orders$/.test((await count.textContent())?.trim() ?? ""),
    `${kind}: the list comes in pages`,
    await count.textContent(),
  );
  await nav.getByRole(kind === "html" ? "button" : "link", { name: "Page 3", exact: true }).click();
  await p.waitForTimeout(400);
  const n = await p.locator("table tbody tr:visible").count();
  ok(
    /^13.14 of 14 orders$/.test((await count.textContent())?.trim() ?? "") && n === 2,
    `${kind}: page 3 has the last two`,
    [await count.textContent(), n],
  );
  const next = nav.locator('[aria-label="Next page"]');
  ok(
    (await next.getAttribute("aria-disabled")) === "true",
    `${kind}: after the last page nothing comes`,
  );
  await p.context().close();
}
/** Laravel's own links() writes our pages. */
async function links(kind) {
  if (kind !== "blade") return;
  const all = await fetch(url("blade", "links")).then((r) => r.json());
  for (const [name, html] of Object.entries(all)) {
    const counted = !name.includes("simple");
    ok(
      html.includes('class="pd-pagination"') &&
        html.includes("wire:click") === name.startsWith("livewire") &&
        html.includes('aria-current="page"') === counted &&
        (!counted || html.includes("76–100 of 287")),
      `${kind}: ${name} writes our pages`,
      html.slice(0, 400),
    );
  }
}
async function phone(kind) {
  for (const one of ["", "sidebar", "toast"]) {
    const p = await go(
      b,
      kind,
      {},
      { url: page(kind, one), width: 360, height: 780, touch: engine === "chromium" },
    );
    const over = await p.evaluate(() => {
      const w = document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth <= w) return "";
      return [...document.querySelectorAll("body *")]
        .filter((e) => e.getBoundingClientRect().right > w + 1)
        .slice(0, 4)
        .map((e) => e.className || e.tagName)
        .join();
    });
    ok(!over, `${kind}: nothing is wider than a phone${one && ` in ${one}`}`, over);
    await p.context().close();
  }
}
const runs = kinds.flatMap((k) =>
  [most, select, toast, sidebar, pages, links, phone].map((run) => [k, run]),
);
// A few at a time: a machine that is out of breath lets a toast leave before it is looked at.
await Promise.all(
  // In Firefox only the window in front hears the mouse at once.
  Array.from({ length: engine === "firefox" ? 1 : 4 }, async () => {
    for (let job = runs.shift(); job; job = runs.shift()) {
      const [k, run] = /** @type {[string, (kind: string) => Promise<void>]} */ (job);
      await run(k).catch((e) =>
        ok(false, `${k}: ${run.name} stopped`, e.message.split("\n").slice(0, 3).join(" ")),
      );
    }
  }),
);
await b.close();
stop();
console.log(bad ? `${bad} FAILED` : "every part does what it should");
process.exit(bad ? 1 : 0);
