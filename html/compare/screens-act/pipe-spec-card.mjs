export default async ({ p, ok }) => {
  const card = p.locator(".ps-card");
  ok(/12" SCH 80/.test(await card.locator("h2").innerText()), "12 in at start");
  await p.locator(".pd-segment", { hasText: '16" S80' }).click();
  ok(/16" SCH 80/.test(await card.locator("h2").innerText()), "title follows");
  ok(/24 in yard/.test(await card.locator(".ps-stock").innerText()), "stock follows");
  ok((await card.locator(".ps-stock").getAttribute("data-variant")) === "warning", "little left");
  ok(/406\.4 mm/.test(await card.locator("dl").innerText()), "facts follow");
  ok((await card.getByRole("meter").getAttribute("aria-valuenow")) === "24", "meter follows");
  ok(/OD 406\.4/.test(await card.locator(".ps-drawing").textContent()), "drawing follows");
  await p.getByRole("button", { name: "Add to quotation" }).click();
  await p.getByText('Added 16" S80 pipe').waitFor();
  await p.getByRole("button", { name: "Mill cert" }).click();
  await p.getByText("Mill certificate preview").waitFor();
};
