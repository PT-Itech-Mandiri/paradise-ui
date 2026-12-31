// film.mjs: someone tries the controls on the page "feel": frames in out/ui/film, 60 a second, with the hand in the picture
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { site } from "./browser.mjs";

const OUT = resolve(import.meta.dirname, "../../out/ui/film");
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const { go, end } = await site(Number(process.env.PORT ?? 4477));
const W = 1280;
const H = 800;
const p = await go("feel", { style: "lobby", mode: process.argv[2] ?? "light" }, { width: W, height: H }, { motion: true, wait: 900 });
// Time stands still until we say: every frame is exactly one sixtieth of a second, however slow this machine is.
await p.clock.install();
await p.evaluate(() => {
  const hand = document.createElement("div");
  hand.id = "hand";
  hand.innerHTML = `<svg width="30" height="34" viewBox="0 0 30 34"><path d="M4 2l21 17.5-9.6 1.2 5.4 9.2-4.6 2.5-5.2-9.4L4 29.5z" fill="#15181e" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
  hand.style.cssText = "position:fixed;left:0;top:0;z-index:99;pointer-events:none;transform-origin:4px 2px";
  document.body.append(hand);
  addEventListener("pointermove", (e) => {
    hand.dataset.x = e.clientX - 4;
    hand.dataset.y = e.clientY - 2;
    hand.style.transform = `translate(${hand.dataset.x}px,${hand.dataset.y}px) scale(${e.buttons ? 0.86 : 1})`;
  }, true);
  for (const t of ["pointerdown", "pointerup"]) addEventListener(t, () => (hand.style.transform = `translate(${hand.dataset.x}px,${hand.dataset.y}px) scale(${t === "pointerdown" ? 0.86 : 1})`), true);
});
let n = 0;
let [x, y] = [W * 0.7, 180];
const cdp = await p.context().newCDPSession(p);
/** CSS transitions follow the same clock: they are paused and moved by hand. */
const frame = async () => {
  await p.clock.runFor(1000 / 60);
  await p.evaluate(() => {
    for (const a of document.getAnimations()) {
      a.pause();
      const t = Number(a.currentTime ?? 0) + 1000 / 60;
      const all = a.effect?.getComputedTiming().endTime ?? 0;
      if (Number.isFinite(Number(all)) && t >= Number(all)) a.finish();
      else a.currentTime = t;
    }
  });
  const { data } = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 92 });
  writeFileSync(`${OUT}/${String(n).padStart(5, "0")}.jpg`, Buffer.from(data, "base64"));
  n += 1;
};
const rest = async (ms) => {
  for (let i = 0; i < Math.round((ms / 1000) * 60); i++) await frame();
};
const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const to = async (tx, ty, ms = 480) => {
  const [sx, sy] = [x, y];
  const k = Math.round((ms / 1000) * 60);
  for (let i = 1; i <= k; i++) {
    const s = smooth(i / k);
    x = sx + (tx - sx) * s;
    y = sy + (ty - sy) * s - Math.sin(Math.PI * s) * Math.min(Math.abs(tx - sx) * 0.05, 14);
    await p.mouse.move(x, y);
    await frame();
  }
};
const middle = async (l, dx = 0.5, dy = 0.45) => {
  const b = await l.boundingBox();
  return [b.x + b.width * dx, b.y + b.height * dy];
};
const tap = async (l, hold = 90, dx = 0.5) => {
  await to(...(await middle(l, dx)));
  await p.mouse.down();
  await rest(hold);
  await p.mouse.up();
};
/** The page glides to a place. */
const scroll = async (by, ms = 700) => {
  const from = await p.evaluate(() => scrollY);
  const k = Math.round((ms / 1000) * 60);
  for (let i = 1; i <= k; i++) {
    await p.evaluate((v) => scrollTo(0, v), from + by * smooth(i / k));
    await frame();
  }
};
const b = (name) => p.getByRole("button", { name, exact: true });
await rest(300);
await tap(b("Send order"), 160, 0.25);
await rest(180);
await tap(b("Keep it"), 90);
await tap(b("Approve"), 90, 0.75);
await tap(b("Remind me"), 90);
await rest(200);
await tap(b("Add"), 90);
await tap(b("Like"), 120);
await rest(150);
await tap(b("Send the quotation"), 140);
await rest(3300);
const hold = b("Hold to delete");
await scroll(330);
await to(...(await middle(hold)));
await p.mouse.down();
await rest(620);
await p.mouse.up();
await rest(520);
await p.mouse.down();
await rest(1250);
await p.mouse.up();
await rest(700);
await to(...(await middle(p.getByRole("button", { name: "More pipes" }))));
await p.mouse.down();
await rest(1900);
await p.mouse.up();
await rest(500);
const s = p.getByRole("slider", { name: "Discount" });
await to(...(await middle(s, 0.37)));
await p.mouse.down();
await to(...(await middle(s, 0.86)), 420);
await to(...(await middle(s, 0.2)), 360);
await to(...(await middle(s, 0.62)), 420);
await rest(420);
await p.mouse.up();
await rest(300);
await tap(p.locator("label", { hasText: "Packing list" }), 110, 0.12);
await rest(420);
await tap(p.locator("label", { hasText: "Mill certificate" }), 110, 0.12);
await rest(350);
await scroll(520);
const d = p.getByRole("slider", { name: "Pressure" });
const r = await d.boundingBox();
const on = (deg) => [r.x + r.width / 2 + Math.sin((deg * Math.PI) / 180) * 58, r.y + r.height / 2 - Math.cos((deg * Math.PI) / 180) * 58];
await to(...on(0));
await p.mouse.down();
for (let i = 0; i <= 110; i++) {
  [x, y] = on(118 * smooth(i / 110));
  await p.mouse.move(x, y);
  await frame();
}
await rest(150);
for (let i = 0; i <= 80; i++) {
  [x, y] = on(118 - 70 * smooth(i / 80));
  await p.mouse.move(x, y);
  await frame();
}
await p.mouse.up();
await rest(350);
await tap(b("Shut the line"), 130);
await rest(1100);
console.log(n, "frames");
await end();
