export default async ({ p, ok, width }) => {
  const tab = (name) => p.getByRole("tab", { name }).click();
  await p.getByRole("button", { name: "Save profile" }).click();
  await p.getByText("Saved", { exact: true }).waitFor();
  await p.getByRole("textbox", { name: "Name" }).fill("");
  await p.getByRole("button", { name: "Save profile" }).click();
  await p.getByText("Your colleagues need a name").waitFor();
  await p.getByRole("button", { name: "Leave", exact: true }).click();
  const ask = p.getByRole("alertdialog");
  ok(await ask.isVisible(), "asks before leaving");
  await ask.getByRole("button", { name: "Cancel" }).click();
  await ask.waitFor({ state: "hidden" });

  await tab("Notices");
  const all = p.getByRole("checkbox", { name: "All of them" });
  ok(await all.evaluate((x) => x.indeterminate), "all is half ticked");
  await all.click();
  const ticked = await p.locator('input[name="notice[]"]:checked').count();
  ok(ticked === 4, `all four ticked, not ${ticked}`);
  await all.click();
  ok((await p.locator('input[name="notice[]"]:checked').count()) === 0, "none ticked");
  await p.getByRole("slider", { name: "From" }).press("ArrowRight");
  ok((await p.locator(".pd-slider-value").innerText()).startsWith("9"), "the hours move");

  await tab("Look");
  await p.locator(".pd-segment", { hasText: "Dark" }).click();
  ok(await p.getByRole("radio", { name: "Dark" }).isChecked(), "dark chosen");
  await p.locator(".pd-choice", { hasText: "Straight to the list" }).click();
  ok(await p.getByRole("radio", { name: /Orders/ }).isChecked(), "first page chosen");
  const first = () => p.locator(".pd-sortable-item").first().innerText();
  await p.getByRole("button", { name: /Numbers of the day/ }).focus();
  for (const key of ["Space", "ArrowDown", "Space"]) await p.keyboard.press(key);
  await p.waitForTimeout(400);
  ok(/Orders that are due/.test(await first()), "the order of the home page changes");

  await tab("Places");
  const card = p.locator(".st-place");
  await p.getByRole("treeitem", { name: /Rack C/ }).click();
  ok((await card.locator(".pd-card-title").innerText()) === "Rack C, fittings", "card follows");
  ok((await card.locator(".pd-card-text").innerText()) === "370 t", "its weight too");
  ok((await p.locator("#st-place-name").inputValue()) === "Rack C, fittings", "and its name");

  await tab("Team");
  const role = (name) => p.getByRole("combobox", { name: `Role of ${name}` });
  ok(await role("Mira Gasket").isDisabled(), "the owner keeps the role");
  await role("Tom Valve").selectOption("look");
  ok((await role("Tom Valve").inputValue()) === "look", "a role can be changed");
  if (width === 360) {
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(over <= 0, `${over}px too wide`);
  }
};
