export default async ({ p, ok, width }) => {
  const rows = p.locator(".ib-talk:visible");
  await rows.first().waitFor();
  ok((await rows.count()) === 6, "six conversations");
  await p.getByRole("searchbox", { name: "Search people" }).fill("ada");
  ok((await rows.count()) === 1, "search finds one");
  await p.getByRole("searchbox", { name: "Search people" }).fill("zzz");
  ok(await p.getByText("Nobody here").isVisible(), "nobody");
  await p.getByRole("searchbox", { name: "Search people" }).fill("");
  await p.getByRole("radio", { name: "Unread" }).check({ force: true });
  ok((await rows.count()) === 2, "two unread");
  await p.getByRole("radio", { name: "All" }).check({ force: true });
  await rows.filter({ hasText: "Rudi Elbow" }).click();
  ok((await p.locator("#ib-name").innerText()) === "Rudi Elbow", "Rudi is open");
  ok(await p.getByText("4 pipes more than").isVisible(), "what Rudi said");
  if (width === 360) {
    ok(!(await p.locator(".ib-list").isVisible()), "the list is away");
    await p.getByRole("button", { name: "Back to the list" }).click();
    await rows.filter({ hasText: "Tailspin" }).click();
  } else await rows.filter({ hasText: "Tailspin" }).click();
  ok(await p.getByText("You have not written to Tailspin Foods yet.").isVisible(), "say hello");
  const send = p.getByRole("button", { name: "Send" });
  ok(await send.isDisabled(), "nothing to send");
  const text = p.getByRole("textbox", { name: "Your message" });
  await text.fill("Hello");
  await text.press("Shift+Enter");
  await text.pressSequentially("there");
  await text.press("Enter");
  const mine = p.locator(".ib-thread:visible .pd-chat-bubble");
  ok((await mine.count()) === 1, "one message");
  ok(/Hello\nthere/.test(await mine.first().innerText()), "with its two lines");
  ok((await text.inputValue()) === "", "the field is empty again");
  if (width === 1280) {
    await p.getByRole("button", { name: "Faces" }).click();
    await p.getByRole("button", { name: "Add 👍" }).click();
    ok((await text.inputValue()) === "👍", "a face is added");
    await send.click();
    ok((await mine.count()) === 2, "sent with the button");
    ok((await p.locator(".ib-thread:visible [data-follow]").count()) === 1, "the second follows");
    await rows.filter({ hasText: "Acme" }).click();
    ok((await p.locator(".ib-typing").count()) === 0, "no one is writing after a message");
    ok(await p.getByRole("link", { name: /packing-list/ }).isVisible(), "the file");
  }
};
