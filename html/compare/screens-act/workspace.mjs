export default async ({ p, ok, width }) => {
  const go = (name) =>
    width < 768
      ? p
          .getByRole("navigation", { name: "Sections" })
          .getByRole("button", { name: new RegExp(`^${name}`) })
          .click()
      : p.getByRole("radio", { name }).check({ force: true });
  ok(await p.getByRole("button", { name: "Account of Site lead" }).isVisible(), "the site lead");

  // A bar of the plan is moved, thrown away, moved again and saved.
  const bar = p.locator('.pd-gantt-bar[data-id="t1"]');
  await bar.focus();
  await p.keyboard.press("ArrowRight");
  ok((await bar.getAttribute("data-start")) === "2027-01-07", "a day later");
  await p.getByRole("button", { name: "Discard" }).click();
  ok((await bar.getAttribute("data-start")) === "2027-01-06", "back again");
  await bar.focus();
  await p.keyboard.press("ArrowRight");
  await p.getByRole("button", { name: "Save", exact: true }).click();
  await p.locator('#ws-save[data-state="clean"]').waitFor({ state: "attached" });
  ok((await bar.getAttribute("data-start")) === "2027-01-07", "stays moved");

  if (width === 1280) {
    await p.getByRole("button", { name: "Crane check" }).click();
    await p.locator(".pd-toast").getByText("Crane check").waitFor();
  }

  await go("Notices");
  ok(await p.getByText("3 unread", { exact: true }).isVisible(), "three unread");
  await p.getByRole("button", { name: "Mark all as read" }).click();
  await p.getByText("All read", { exact: true }).waitFor();
  ok((await p.locator(".pd-bottom-bar-count").count()) === 0, "no count at the foot");

  await go("Chat");
  await p.getByRole("textbox", { name: "Message" }).fill("Gap is fine");
  await p.getByRole("button", { name: "Send" }).click();
  ok(await p.locator("#ws-talk").getByText("Gap is fine").isVisible(), "the message");
  await p.getByRole("button", { name: "Add reaction" }).last().click();
  await p.locator("#r-sent-1").getByRole("button", { name: "Fire" }).click();
  ok(await p.getByRole("button", { name: "Fire, 1" }).isVisible(), "a reaction on it");

  await go("Review");
  ok(await p.getByText("4 added, 3 removed").isVisible(), "the difference");
  ok((await p.locator('.ws-log [data-tone="error"]').count()) === 1, "the error line");
};
