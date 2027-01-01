export default async ({ p, ok }) => {
  await p.getByRole("radio", { name: "Ink & Orange" }).click();
  ok((await p.locator(".wp-pair").innerText()) === "Ink & Orange", "name of the pair");
  ok((await p.locator(".wp-spec").textContent()) === "pattern:mosaic:inkOrange", "recipe");
  ok(
    (await p.locator(".wp-copy").getAttribute("data-copy")) === "pattern:mosaic:inkOrange",
    "what is copied",
  );
  await p.locator(".pd-segment", { hasText: "Phone" }).click();
  ok((await p.locator(".wp-pixels").innerText()) === "1080 × 2340", "size of a phone");
  ok(await p.locator(".wp-tall").isVisible(), "a phone is drawn");
  await p.locator(".pd-segment", { hasText: "Live 8s" }).click();
  ok(await p.locator(".wp-play").isVisible(), "the play mark");
  await p.getByRole("button", { name: "Download MP4" }).click();
  await p.getByText("Saved Live 8s wallpaper").waitFor();
  await p.getByText("Ink & Orange (1920 × 1080 MP4) ready.").waitFor();
};
