// livewire.mjs [chromium|firefox]: the Blade parts while Livewire draws them again and changes pages without loading
import { go, launch, serve, url } from "./lib.mjs";

const b = await launch(process.argv[2] ?? "chromium");
const stop = await serve("blade");
let bad = 0;
const ok = (yes, what, more = "") => {
  if (!yes) bad++;
  console.log(`${yes ? "ok  " : "FAIL"} livewire: ${what}${yes ? "" : ` ${JSON.stringify(more)}`}`);
};
const p = await go(b, "blade", {}, { url: url("blade", "live"), motion: true });
const count = async (n) =>
  p
    .waitForFunction((x) => document.querySelector("#count").textContent === String(x), n, {
      timeout: 5000,
    })
    .then(
      () => true,
      () => false,
    );
const press = p.getByRole("button", { name: "Count", exact: true });
await press.click();
await p.waitForTimeout(150);
ok(
  (await press.getAttribute("aria-busy")) === "true",
  "a button with wire:click shows that it waits",
);
ok(
  (await count(1)) && (await press.getAttribute("aria-busy")) === null,
  "and stops when the answer is there",
  await press.getAttribute("aria-busy"),
);
await p.getByRole("tab", { name: "Second" }).click();
await press.click();
await count(2);
await p.waitForTimeout(80);
ok(
  (await p.getByText("Panel two, 2").isVisible()) && !(await p.locator("#live-a").isVisible()),
  "the chosen tab stays, with fresh content",
);
await p.getByRole("button", { name: "Do" }).click();
await p.getByRole("menuitem").click();
ok(await count(3), "wire:click works on a line of a menu");
await p.getByRole("button", { name: "Add" }).click();
await p.waitForTimeout(260);
await p.getByRole("button", { name: "Count here" }).click();
await count(4);
await p.waitForTimeout(300);
const d = p.locator("#live-dialog");
ok(
  (await d.isVisible()) &&
    (await p.evaluate(() => document.querySelector("#live-dialog").matches(":modal"))),
  "an open dialog stays open when the page is drawn again",
);
await p.getByRole("button", { name: "Save" }).click();
await p.waitForSelector("[aria-invalid=true]");
ok(
  (await p.getByText("Write the name").isVisible()) && (await d.isVisible()),
  "errors of the server stand under the fields, in the dialog",
);
await p.getByLabel("Company").fill("Contoso");
await p.getByLabel("Payment").selectOption("45");
await p.getByRole("button", { name: "Save" }).click();
const line = await p.waitForSelector("li", { timeout: 5000 }).then(
  (e) => e.textContent(),
  () => "",
);
await p.waitForTimeout(350);
ok(line === "Contoso, 45", "wire:model takes the words and the choice", line);
ok(!(await d.isVisible()), "the server closes the dialog");
await p.evaluate(() => Paradise.look({ style: "pop", mode: "dark" }));
for (const to of ["two", "one"]) {
  await p.getByRole("link", { name: "Other page" }).click();
  await p.waitForFunction((t) => document.title === `Live ${t}`, to);
  await p.waitForTimeout(150);
  // The bar of Livewire has a class of its own there while it runs.
  const worn = await p.evaluate(
    () => `${document.documentElement.dataset.style} ${document.documentElement.className}`,
  );
  ok(/^pop (.* )?dark( |$)/.test(worn), `the look goes along to page ${to}`, worn);
  await p.getByRole("tab", { name: "Second" }).click();
  ok(await p.getByText("Panel two, 0").isVisible(), `tabs work on page ${to}`);
  await p.getByRole("button", { name: "Do" }).click();
  const opened = await p.waitForSelector(".pd-menu:popover-open", { timeout: 3000 }).then(
    () => true,
    () => false,
  );
  await p.keyboard.press("ArrowDown");
  const at = await p.evaluate(() => document.activeElement.outerHTML.slice(0, 90));
  ok(
    opened && /role="menuitem"/.test(at),
    `menus work on page ${to}`,
    `${opened ? "open" : "not open"}, focus on ${at}`,
  );
  await p.keyboard.press("Escape");
}
await b.close();
stop();
console.log(bad ? `${bad} FAILED` : "all of it works in Livewire");
process.exit(bad ? 1 : 0);
