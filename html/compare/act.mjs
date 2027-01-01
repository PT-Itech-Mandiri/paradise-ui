// act.mjs [chromium|firefox] [old] [html|php|blade]: what the parts do, by mouse and by keys; with html also swapped and
// patched content and from the disk; nothing wider than the screen. `old` uses browsers from before commandfor and anchor positions.
import { go, launch, serve, UI } from "./lib.mjs";

const engine = process.argv[2] ?? "chromium";
const old = process.argv.includes("old");
const only = ["html", "php", "blade"].filter((k) => process.argv.includes(k));
const kinds = only.length ? only : ["html", "php", "blade"];
const b = await launch(old ? `old-${engine}` : engine);
const stop = await serve(...new Set(["html", ...kinds]));
let bad = 0;
const ok = (yes, what, more = "") => {
  if (!yes) bad++;
  console.log(
    `${yes ? "ok  " : "FAIL"} ${what}${yes ? "" : ` ${typeof more === "string" ? more : JSON.stringify(more)}`}`,
  );
};
console.log(`${engine} ${b.version()}`);
const at = (p) =>
  p.evaluate(
    () =>
      document.activeElement?.textContent?.trim().split("\n")[0].trim() ||
      document.activeElement?.id ||
      document.activeElement?.tagName,
  );
const key = (p, ...k) =>
  k.reduce(
    (w, x) => w.then(() => p.keyboard.press(x)).then(() => p.waitForTimeout(40)),
    Promise.resolve(),
  );

for (const kind of kinds) {
  const p = await go(b, kind, {}, { motion: true });
  const has = (sel, name) => p.locator(sel).getAttribute(name);
  // Menu
  const menu = p.getByRole("button", { name: "Actions" });
  const near = async () => {
    const [m, a] = [await p.locator("#actions").boundingBox(), await menu.boundingBox()];
    return {
      right: Math.abs(m.x + m.width - a.x - a.width),
      under: Math.abs(m.y - a.y - a.height - 6),
    };
  };
  await menu.click();
  await p.waitForTimeout(260);
  const n = await near();
  ok(n.right < 1.5 && n.under < 1.5, `${kind}: the menu lies under its button`, n);
  ok((await menu.getAttribute("aria-expanded")) === "true", `${kind}: the button says it is open`);
  await key(p, "ArrowDown");
  ok((await at(p)).startsWith("Print"), `${kind}: arrow down goes to the first line`, await at(p));
  await key(p, "r");
  ok((await at(p)).startsWith("Remove"), `${kind}: a letter goes to its line`, await at(p));
  await key(p, "ArrowDown");
  ok((await at(p)).startsWith("Print"), `${kind}: the last line goes on to the first`, await at(p));
  await key(p, "Escape");
  await p.waitForTimeout(200);
  ok(
    (await at(p)) === "Actions" &&
      !(await p
        .locator("#actions")
        .isVisible()
        .catch(() => 0)),
    `${kind}: Escape closes and gives the focus back`,
    await at(p),
  );
  await key(p, "ArrowUp");
  ok((await at(p)).startsWith("Remove"), `${kind}: arrow up opens at the last line`, await at(p));
  await key(p, "Tab");
  await p.waitForTimeout(150);
  ok(
    !(await p.locator("#actions").isVisible()) &&
      (await menu.getAttribute("aria-expanded")) === "false",
    `${kind}: Tab leaves and closes the menu`,
  );
  // Dialog
  const make = p.getByRole("button", { name: "New order" });
  await make.click();
  await p.waitForTimeout(260);
  const d = p.locator("#new-order");
  ok(await d.isVisible(), `${kind}: the dialog opens`);
  ok(
    await p.evaluate(() => document.querySelector("#new-order").contains(document.activeElement)),
    `${kind}: the focus is in the dialog`,
  );
  ok(
    (await p.evaluate(() => getComputedStyle(document.documentElement).overflowY)) === "hidden",
    `${kind}: the page behind stays`,
  );
  await p.getByRole("button", { name: "Save order" }).click();
  await p.waitForTimeout(80);
  const who = p.locator("#new-order [name=customer]");
  ok(
    (await who.getAttribute("aria-invalid")) === "true" &&
      (await p.getByText("Write who it is for").isVisible()),
    `${kind}: an empty form shows its errors`,
  );
  ok(
    await who.evaluate((e) => e === document.activeElement),
    `${kind}: the focus is on the first wrong field`,
  );
  const said = await who.evaluate((e) =>
    (e.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((i) => document.getElementById(i)?.textContent)
      .join(),
  );
  ok(/who it is for/.test(said), `${kind}: a screen reader hears why`, said);
  await who.fill("Tailspin");
  await p.waitForTimeout(180);
  ok(
    (await who.getAttribute("aria-invalid")) === null &&
      !(await p.getByText("Write who it is for").isVisible()),
    `${kind}: the error goes when it is right`,
  );
  await key(p, "Escape");
  await p.waitForTimeout(300);
  ok(
    !(await d.isVisible()) && (await at(p)) === "New order",
    `${kind}: Escape closes the dialog, focus back`,
    await at(p),
  );
  await make.click();
  await p.waitForTimeout(200);
  await p.mouse.click(20, 400);
  await p.waitForTimeout(300);
  ok(!(await d.isVisible()), `${kind}: a press beside the dialog closes it`);
  await make.click();
  await p.waitForTimeout(100);
  await p.getByRole("button", { name: "Close" }).click();
  await p.waitForTimeout(300);
  ok(!(await d.isVisible()), `${kind}: the cross closes it`);
  await make.click();
  await who.fill('<img src=x onerror="document.title=1">');
  await p.locator("#new-order [name=tons]").fill("7.5");
  await p.getByRole("button", { name: "Save order" }).click();
  await p.waitForTimeout(kind === "html" ? 300 : 900);
  const first = p.locator(".pd-table tbody tr").first();
  ok(
    /SO-1043.*<img src=x onerror="document.title=1">.*7\.5/s.test(await first.innerText()) &&
      (await p.title()) === "Orders",
    `${kind}: a new order is in the table, its words as words`,
    await first.innerText(),
  );
  // The error of the field that is left must not move the button away from under the pointer
  await p.locator("[name=mail]").fill("ana.example.com");
  await p.getByRole("button", { name: "Save customer" }).click();
  await p.waitForTimeout(kind === "html" ? 80 : 600);
  ok(
    await p.getByText(/with an @ in it/).isVisible(),
    `${kind}: a press on Save straight from a wrong field is taken`,
  );
  // Tabs
  const [all, open] = [p.getByRole("tab", { name: "All" }), p.getByRole("tab", { name: "Open" })];
  await all.focus();
  await key(p, "ArrowRight");
  ok(
    (await at(p)) === "Open" && (await all.getAttribute("aria-selected")) === "true",
    `${kind}: arrow right moves, and chooses nothing yet`,
  );
  await p.keyboard.press("Enter");
  const moves = await p.evaluate(() =>
    document.getAnimations().some((a) => a.effect.pseudoElement === "::before"),
  );
  ok(
    (await open.getAttribute("aria-selected")) === "true" && moves,
    `${kind}: Enter chooses and the mark moves`,
    String(moves),
  );
  ok(
    (await p.getByRole("tabpanel").count()) === 1 &&
      (await p.getByRole("tabpanel").locator("tbody tr").count()) === 3,
    `${kind}: one panel, with three open orders`,
  );
  // Select
  const terms = p.locator("[name=terms]");
  await terms.focus();
  await key(p, "Space");
  await p.waitForTimeout(200);
  const lines = await p.evaluate(() => {
    const s = document.querySelector("[name=terms]");
    const line =
      document.querySelector(".pd-listbox .pd-option") ?? s.querySelector("option:not([hidden])");
    return line.getBoundingClientRect().top - s.getBoundingClientRect().bottom;
  });
  ok(lines > 0 && lines < 20, `${kind}: the list opens under its field`, String(lines));
  await key(p, "ArrowDown", "ArrowDown", "Enter");
  ok(
    (await terms.inputValue()) === "0",
    `${kind}: the keys choose in the list`,
    await terms.inputValue(),
  );
  ok(
    await terms.evaluate((e) => e === document.activeElement),
    `${kind}: the focus is on the field again`,
  );
  // Look
  await p.locator("[data-pd-look=style]").selectOption("steel");
  await p.getByRole("button", { name: "Dark" }).click();
  const seen = [];
  await p.exposeFunction("note", (x) => seen.push(x));
  await p.addInitScript(() =>
    addEventListener("DOMContentLoaded", () =>
      note(`${document.documentElement.dataset.style} ${document.documentElement.className}`),
    ),
  );
  await p.reload();
  await p.waitForTimeout(150);
  ok(
    seen[0] === "steel dark" &&
      (await has("[data-pd-look=style]", "aria-label")) === "Style" &&
      (await p.locator("[data-pd-look=style]").inputValue()) === "steel",
    `${kind}: the look stays, before the first paint`,
    seen,
  );
  await p.context().close();
}
if (kinds.includes("html")) {
  // Content that comes later, and pages that are patched
  {
    const p = await go(b, "html", {}, { motion: true });
    await p.evaluate(() => {
      const old = document.body.innerHTML;
      document.body.innerHTML = `<button class="pd-button" popovertarget="later">Later</button><div class="pd-menu" id="later" popover><button class="pd-menu-item">One</button><a class="pd-menu-item" href="#x">Two</a></div>
      <div class="pd-tabs"><div class="pd-tabs-list" aria-label="T"><button class="pd-tab" aria-controls="p1">A</button><button class="pd-tab" aria-controls="p2">B</button></div><div class="pd-tab-panel" id="p1">a</div><div class="pd-tab-panel" id="p2">b</div></div>
      <div class="pd-field"><label class="pd-label">Name</label><input class="pd-input"><p class="pd-help">Help</p></div>${old}`;
    });
    await p.waitForTimeout(50);
    await p.getByRole("button", { name: "Later" }).click();
    await key(p, "ArrowDown", "ArrowDown");
    ok(
      (await at(p)) === "Two" && (await p.getByRole("menuitem").count()) === 2,
      "put in later: the menu works, roles and all",
      await at(p),
    );
    await key(p, "Escape");
    await p.getByRole("tab", { name: "B", exact: true }).click();
    ok(
      (await p.locator("#p2").isVisible()) && !(await p.locator("#p1").isVisible()),
      "put in later: the tabs work",
    );
    ok(
      (await p.getByLabel("Name", { exact: true }).count()) === 1,
      "put in later: the label belongs to its field",
    );
    await p.evaluate(() => {
      const [a, c] = document.querySelectorAll('[aria-controls="p1"], [aria-controls="p2"]');
      a.setAttribute("aria-selected", "true");
      c.setAttribute("aria-selected", "false");
      c.removeAttribute("role");
      document.getElementById("p1").hidden = false;
      document.getElementById("p2").hidden = true;
    });
    await p.waitForTimeout(50);
    ok(
      (await p.locator("#p2").isVisible()) &&
        !(await p.locator("#p1").isVisible()) &&
        (await p.getByRole("tab", { name: "B", exact: true }).count()) === 1,
      "a patch of the page leaves the chosen tab",
    );
    await p.evaluate(() => Paradise.open("new-order"));
    await p.evaluate(() => document.getElementById("new-order").removeAttribute("open"));
    await p.waitForTimeout(350);
    ok(await p.locator("#new-order").isVisible(), "a patch of the page can't hide an open dialog");
    await key(p, "Escape");
    await p.waitForTimeout(350);
    ok(
      !(await p.locator("#new-order").isVisible()) &&
        !(await p.evaluate(() => document.querySelector(":modal"))),
      "and it still closes",
    );
    await p.context().close();
  }
  {
    // A dialog whose middle has to scroll
    const p = await go(b, "html", {}, { width: 700, height: 280, motion: true });
    await p.getByRole("button", { name: "New order" }).click();
    await p.waitForTimeout(300);
    const [scrolls, name] = await p.evaluate(() => {
      const e = document.querySelector("#new-order .pd-dialog-body");
      const a = document.activeElement;
      return [e.scrollHeight > e.clientHeight + 20, a.name ?? `${a.tagName} ${a.className}`];
    });
    ok(
      scrolls && name === "customer",
      "on a low screen the middle of a dialog scrolls and the first field has the focus",
      [scrolls, name],
    );
    await p.context().close();
  }
  {
    // A list near the lower edge opens over its field
    const p = await go(b, "html", {}, { height: 560, motion: true });
    await p.evaluate(() => {
      const a = document.querySelector("[popovertarget=actions]");
      a.style.cssText = "position:fixed;bottom:12px;right:300px";
      a.click();
    });
    await p.waitForTimeout(260);
    const [m, a] = [
      await p.locator("#actions").boundingBox(),
      await p.getByRole("button", { name: "Actions" }).boundingBox(),
    ];
    ok(Math.abs(m.y + m.height + 6 - a.y) < 1.5, "near the lower edge the menu opens upwards", {
      m,
      a,
    });
    await p.context().close();
  }
  {
    const p = await go(b, "html", {}, { motion: false });
    await p.getByRole("tab", { name: "Late" }).click();
    await p.getByRole("button", { name: "New order" }).click();
    const run = await p.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => (a.transitionProperty ?? "translate").match(/translate|scale|rotate/))
        // From nothing to 0 pixels is no way
        .filter((a) =>
          a.effect
            .getKeyframes()
            .some(
              (k) => ![undefined, "none", "0px", "0px 0px", "1"].includes(k.translate ?? k.scale),
            ),
        )
        .map(
          (a) =>
            `${a.constructor.name} ${a.transitionProperty ?? a.animationName ?? ""} on ${a.effect.target?.className} ${a.effect.pseudoElement ?? ""}, ${JSON.stringify(a.effect.getKeyframes().map((k) => k.translate ?? k.scale))}, ${matchMedia("(prefers-reduced-motion: reduce)").matches}`,
        ),
    );
    ok(!run.length, "with less movement asked for, nothing moves", run);
    await p.context().close();
  }
  {
    const p = await go(b, "html", {}, { motion: true });
    await p.evaluate(() => {
      globalThis.ran = [];
      addEventListener("transitionrun", (e) => ran.push(`${e.target.id} ${e.propertyName}`), true);
    });
    await p.getByRole("button", { name: "Actions" }).click();
    await p.waitForTimeout(300);
    await p.mouse.click(20, 500);
    await p.waitForTimeout(300);
    await p.getByRole("button", { name: "New order" }).click();
    await p.waitForTimeout(300);
    const ran = await p.evaluate(() => globalThis.ran);
    ok(
      ran.includes("actions scale") && ran.includes("new-order scale"),
      "and else the menu and the dialog grow",
      ran,
    );
    await p.context().close();
  }
  {
    const file = `file://${UI}/dist/html-try/html/index.html`;
    const p = await go(b, "html", {}, { url: file });
    const font = await p.evaluate(() =>
      [...document.fonts].some((f) => /Jakarta/.test(f.family) && f.status === "loaded"),
    );
    await p.getByRole("button", { name: "Actions" }).click();
    const [shows, lines] = [
      await p.locator("#actions").isVisible(),
      await p.locator("tbody tr").count(),
    ];
    ok(font && shows && lines > 5, "opened from the disk: letters, menu and table are there", {
      font,
      shows,
      lines,
      faces: await p.evaluate(() =>
        [...document.fonts]
          .filter((f) => f.status !== "unloaded")
          .map((f) => `${f.family} ${f.status}`),
      ),
    });
    await p.context().close();
  }
}
for (const kind of kinds) {
  for (const width of [360, 1440]) {
    const p = await go(b, kind, {}, { width, touch: width === 360 });
    const wide = await p.evaluate(() => document.documentElement.scrollWidth);
    ok(wide <= width, `${kind}: nothing is wider than ${width} pixels`, String(wide));
    await p.context().close();
  }
}
await b.close();
stop();
console.log(bad ? `${bad} FAILED` : "all of it works");
process.exit(bad ? 1 : 0);
