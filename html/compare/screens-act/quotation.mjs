export default async ({ p, ok, width }) => {
  const total = p.locator("#qt-total");
  const line = p.locator("#qt-lines .qt-line");
  ok((await total.innerText()) === "$14,045", "total at the start");
  ok((await line.count()) === 2, "two lines");
  await p.getByRole("button", { name: "Add a line" }).click();
  ok((await line.count()) === 3, "a third line");
  ok((await p.getByText("3 lines").count()) === 1, "says 3 lines");
  ok((await total.innerText()) === "$14,111", "with gaskets");
  await line.nth(2).getByRole("combobox").selectOption("valve-8");
  ok((await line.nth(2).locator(".qt-sum").innerText()) === "$3,120", "valves");
  await line.nth(2).getByRole("spinbutton").fill("2");
  ok((await line.nth(2).locator(".qt-sum").innerText()) === "$624", "two valves");
  await p.getByRole("button", { name: "Remove Butterfly valve 8 in" }).click();
  await p.getByRole("button", { name: "Remove Elbow 90, 6 in, long radius" }).click();
  ok(await p.locator(".qt-remove").isDisabled(), "the last line stays");
  await p.getByRole("slider", { name: "Discount" }).fill("10");
  ok((await total.innerText()) === "$12,528", "less 10");
  await p.getByRole("radio", { name: "By sea" }).check();
  ok((await p.locator("#qt-way").innerText()) === "Not included", "no transport");

  const customer = p.getByRole("combobox", { name: "Customer" });
  await customer.fill("lake");
  await p.getByRole("option", { name: /Contoso Water/ }).click();
  ok((await customer.inputValue()) === "Contoso Water", "chosen");
  ok(/Pays in 45 days/.test(await p.locator("#customer-help").innerText()), "its terms");
  await customer.fill("zzz");
  await p.getByText("No customer with that name").waitFor();
  await customer.press("Tab");
  ok((await customer.inputValue()) === "Contoso Water", "half a word goes back");

  await p.getByRole("button", { name: "Bold" }).click();
  ok((await p.locator("#qt-note").evaluate((e) => e.style.fontWeight)) === "700", "bold");
  await p.locator("#qt-upload").setInputFiles({
    name: "plan.xlsx",
    mimeType: "application/vnd.ms-excel",
    buffer: Buffer.alloc(3000),
  });
  await p.getByText("3 KB", { exact: true }).waitFor();
  await p.locator("#qt-upload").setInputFiles({
    name: "run.exe",
    mimeType: "application/octet-stream",
    buffer: Buffer.alloc(10),
  });
  await p.getByText("run.exe was not added").waitFor();
  await p.getByRole("button", { name: "Remove asked-by-mail.pdf" }).click();
  await p.waitForFunction(() => document.querySelectorAll("#qt-files .pd-file-item").length === 1);
  await p.locator("#qt-steps button").click();
  ok((await p.locator("#qt-steps").getAttribute("data-current")) === "1", "steps stay");

  await p.getByRole("button", { name: "Keep draft", exact: true }).click();
  await p.getByText("The draft is kept").waitFor();
  await p.getByRole("button", { name: "Preview" }).click();
  const preview = p.locator("#qt-preview");
  ok(/As Contoso Water gets it/.test(await preview.innerText()), "preview for");
  ok(/240 m/.test(await preview.innerText()), "preview lines");
  await p.getByRole("button", { name: "Back to the form" }).click();
  if (width > 640) {
    await p.getByRole("menuitem", { name: "View" }).click();
    await p.getByRole("menuitem", { name: "As the customer sees it" }).click();
    await p.getByRole("button", { name: "Back to the form" }).click();
  }
  await p.getByRole("textbox", { name: "Contact" }).fill("nobody");
  await p.getByRole("button", { name: "Send quotation" }).click();
  await p.getByText("That is not a mail address").waitFor();
  ok(!(await p.locator("#qt-sent").isVisible()), "not sent");
  await p.getByRole("textbox", { name: "Contact" }).fill("a@example.com");
  await p.getByRole("button", { name: "Send quotation" }).click();
  await p.getByText("You hear from us when Contoso Water opens it.").waitFor();
  await p.getByRole("button", { name: "Done", exact: true }).click();
};
