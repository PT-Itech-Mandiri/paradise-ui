export default async ({ p, ok, width }) => {
  await p.getByRole("button", { name: "Report" }).click();
  await p.getByText("December, 4 pages").waitFor();
  await p.getByRole("radio", { name: "Groups" }).check({ force: true });
  await p.locator("#db-groups").getByText("Gaskets and bolts").waitFor();
  ok(!(await p.locator("#db-months").isVisible()), "months give way to groups");
  await p.getByRole("button", { name: "Count again" }).click();
  ok((await p.locator(".db-rack .pd-skeleton:visible").count()) === 4, "racks are counted");
  await p.locator(".db-rack .pd-meter").first().waitFor({ state: "visible" });
  await p.getByRole("main").getByRole("button", { name: "Dismiss" }).click();
  await p.getByText("Rack B is nearly full").waitFor({ state: "hidden" });

  // A count is changed where it stands.
  await p.getByRole("button", { name: /Edit Count of Pipe 6 in/ }).click();
  await p.getByRole("textbox", { name: "Count of Pipe 6 in" }).fill("45");
  await p.keyboard.press("Enter");
  await p.getByRole("button", { name: "Edit Count of Pipe 6 in: 45" }).waitFor();

  // A card moves to the next column with the keys.
  const grip = p.getByRole("button", { name: "Move SO-1053" });
  await grip.focus();
  for (const key of ["Space", "ArrowRight", "Space"]) await p.keyboard.press(key);
  ok((await p.locator('[data-sort-lane="pack"] [data-sort-item]').count()) === 2, "card moved");

  const tile = p.getByRole("button", { name: "Move Tons by goods" });
  await tile.focus();
  for (const key of ["Space", "ArrowRight", "Space"]) await p.keyboard.press(key);
  ok(
    (await p.locator(".pd-bento-tile").first().getAttribute("data-sort-item")) === "counts",
    "tiles change places",
  );
  if (width === 360)
    ok(
      (await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0,
      "not wider than the phone",
    );
};
