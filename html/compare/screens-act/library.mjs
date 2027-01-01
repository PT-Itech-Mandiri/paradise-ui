export default async ({ p, ok }) => {
  const rows = p.locator("#lib-table tbody tr");
  ok((await rows.count()) === 2, "only photos at the start");
  await p.getByRole("button", { name: "Add filter" }).click();
  await p.getByRole("menuitem", { name: "Kind: Report" }).click();
  ok((await rows.count()) === 1, "one report");
  ok((await p.locator(".pd-filter-chip:visible").count()) === 1, "one filter for each name");
  await p.getByRole("button", { name: "Add filter" }).click();
  await p.getByRole("menuitem", { name: "By: Welder" }).click();
  ok(await p.getByText("No file fits").isVisible(), "nothing fits");
  await p.getByRole("button", { name: "Clear all" }).click();
  await p.waitForFunction(() => document.querySelectorAll("#lib-table tbody tr").length === 5);

  await p.getByRole("button", { name: "Columns" }).click();
  await p.getByRole("checkbox", { name: "Kind" }).uncheck();
  ok(!(await p.locator('#lib-table th[data-column="kind"]').isVisible()), "column hidden");
  await p.keyboard.press("Escape");

  ok(await p.getByRole("button", { name: "Retry count-sheet.csv" }).isVisible(), "retry");
  await p.getByRole("button", { name: "Retry count-sheet.csv" }).click();
  ok(await p.getByRole("button", { name: "Cancel count-sheet.csv" }).isVisible(), "waits again");
  await p.getByRole("button", { name: "Cancel line-12.pdf" }).click();
  await p.getByText("line-12.pdf").waitFor({ state: "detached" });
  await p.waitForTimeout(600);
  await p.getByRole("button", { name: "Add files" }).click();
  ok(await p.getByRole("group", { name: "photo-4.jpg" }).isVisible(), "a new upload");

  await p.getByRole("button", { name: "Open Blind flange on the bench" }).first().click();
  await p.locator("#week[open]").waitFor();
  await p.keyboard.press("Escape");
  await p.locator("#week[open]").waitFor({ state: "detached" });

  await p.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await p.getByRole("radio", { name: "Red" }).click();
  await p.getByRole("button", { name: "Copy the colour" }).click();
  await p.getByText("Copied #dc2626").waitFor();
};
