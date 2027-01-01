export default async ({ p, ok, width }) => {
  const rows = p.locator(".or-table tbody tr:visible");
  const count = () => rows.count();
  ok((await count()) === 25, `25 rows on a page, not ${await count()}`);
  await p.getByRole("searchbox", { name: "Search orders" }).fill("SO-1059");
  ok((await count()) === 1, "search finds one");
  await p.getByRole("button", { name: "Clear the search" }).click();
  ok((await count()) === 25, "cleared");
  await p.getByRole("combobox", { name: "State" }).selectOption("Late");
  ok((await p.locator("#order-tags .pd-tag").count()) === 1, "a tag for the state");
  ok(/Late/.test(await rows.first().innerText()), "only late ones");
  await p.getByRole("button", { name: "Remove Late" }).click();
  await p.waitForFunction(() => !document.querySelector("#order-tags .pd-tag"));
  ok((await p.locator("#order-state").inputValue()) === "any", "tag takes the filter away");
  await p.getByRole("searchbox", { name: "Search orders" }).fill("zzz");
  await p.getByRole("button", { name: "Clear the filters" }).click();
  ok((await count()) === 25, "empty state clears");
  if (width === 1280)
    ok((await p.locator("#p-id").innerText()) === "SO-1053", "SO-1053 open at start");
  await rows.nth(1).locator("td").nth(2).click();
  await p.locator("#order-panel #p-id").getByText("SO-1059").waitFor();
  if (width < 1200) ok(await p.locator("#order-drawer[open]").isVisible(), "drawer opens");
  await p.getByRole("tab", { name: "On its way" }).click();
  ok(await p.getByText("Signed for").isVisible(), "the way");
  await p.getByRole("button", { name: "More actions" }).click();
  await p.getByRole("menuitem", { name: "Delete order" }).click();
  await p.getByRole("alertdialog").getByRole("button", { name: "Delete order" }).click();
  await p.getByText("SO-1059 is deleted").waitFor();
  ok((await p.getByRole("cell", { name: "SO-1059" }).count()) === 0, "row gone");
  await p.locator(".or-table tbody .pd-checkbox").first().check();
  if (width > 640) {
    await p.getByRole("button", { name: "Book trucks" }).click();
    await p.getByText("1 trucks booked").waitFor();
  }
};
