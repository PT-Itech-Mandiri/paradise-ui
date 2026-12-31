// film.mjs [style] [light|dark]: someone works at the desk on the page "feel": out/ui/feel.mp4, sixty pictures a second, with the
// hand in the picture and the sounds the controls made. It needs ffmpeg.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { site } from "./browser.mjs";
import { listen, slow, tape } from "./slow.mjs";

const [style = "console", mode = "light"] = process.argv.slice(2);
const OUT = resolve(import.meta.dirname, "../../out/ui");
mkdirSync(OUT, { recursive: true });
const { go, end } = await site(Number(process.env.PORT ?? 4477));
const p = await go(
  "feel",
  { style, mode },
  { width: 1280, height: 800 },
  { motion: true, wait: 900, before: tape(60) },
);
const s = await slow(p);
const cdp = await p.context().newCDPSession(p);
const film = spawn(
  "ffmpeg",
  [
    "-y",
    "-loglevel",
    "error",
    "-f",
    "image2pipe",
    "-framerate",
    "60",
    "-c:v",
    "mjpeg",
    "-i",
    "-",
    "-c:v",
    "libx264",
    "-preset",
    "veryfast",
    "-crf",
    "20",
    "-pix_fmt",
    "yuv420p",
    `${OUT}/feel-silent.mp4`,
  ],
  { stdio: ["pipe", "inherit", "inherit"] },
);
s.each = async () => {
  const { data } = await cdp.send("Page.captureScreenshot", {
    format: "jpeg",
    quality: 90,
    optimizeForSpeed: true,
  });
  if (!film.stdin.write(Buffer.from(data, "base64")))
    await new Promise((r) => film.stdin.once("drain", r));
};
const slot = (id, n = 0) => p.locator(`[data-slot=${id}]`).nth(n);
/** The control itself: some carry the name of the part, in others it lies inside. */
const grip = (id, role) =>
  p.locator(`[data-slot=${id}][role=${role}]`).or(slot(id).getByRole(role)).first();
const show = async (l, from = 0.3) => {
  const b = await l.boundingBox();
  await s.scroll(b.y - 800 * from, 520);
};
await show(p.getByRole("region", { name: "Order desk" }), 0.03);
await s.turn(slot("rotary-knob").getByRole("slider"), 42, -90, 60, 1000);
await s.rest(200);
await s.pull(p.getByRole("spinbutton", { name: "Hour" }), [0, -95], 210);
await s.rest(650);
const lever = slot("throttle-lever").getByRole("slider");
await s.pull(lever, [0, -72], 460, [0.26, 0.62]);
await s.rest(250);
await s.pull(slot("pull-cord").getByRole("button"), [7, 66], 380, [0.5, 0.72], 90);
await s.rest(700);
await s.tap(p.getByRole("radio", { name: "Approve" }), 90);
await s.rest(800);
await show(p.getByRole("region", { name: "Send" }), 0.18);
await s.pull(slot("tear-ticket").getByRole("button"), [26, 92], 520, [0.7, 0.4]);
await s.rest(900);
await s.tap(p.getByRole("switch", { name: "Bank statements" }), 80);
await s.rest(300);
await s.tap(p.getByRole("switch", { name: "All jobs" }), 80);
await s.rest(450);
await s.scroll(-260, 480);
await s.rest(1300);
await s.tap(slot("guard-button").getByRole("button").last(), 90);
await s.rest(600);
await show(slot("push-button", 2), 0.4);
const b = (name) => p.getByRole("button", { name, exact: true });
await s.tap(b("Send order"), 120, 0.25);
await s.tap(b("Keep it"), 90);
await s.tap(b("Remind me"), 90, 0.75);
await s.rest(250);
await show(slot("slide-unlock"), 0.3);
await s.pull(grip("slide-unlock", "slider"), [270, 0], 420, [0.08, 0.5]);
await s.rest(500);
await show(slot("toggle-switch-3d"), 0.25);
await s.pull(grip("toggle-switch-3d", "switch"), [-40, 0], 260, [0.72, 0.5]);
await s.rest(200);
await s.tap(grip("rocker-switch", "switch"), 110, 0.5, 0.75);
await s.rest(250);
await s.tap(grip("ball-valve", "switch"), 90);
await s.rest(700);
await show(slot("range-faders"), 0.35);
const low = await slot("range-faders")
  .getByRole("slider")
  .first()
  .locator("xpath=..")
  .boundingBox();
await s.to(low.x + low.width / 2, low.y + low.height / 2);
await p.mouse.down();
await s.to(s.x + 210, s.y, 900);
await p.mouse.up();
await s.rest(800);
film.stdin.end();
await new Promise((r) => film.on("close", r));
writeFileSync(`${OUT}/feel.wav`, await listen(p, s.n / 60));
await end();
await new Promise((r) =>
  spawn(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      "-i",
      `${OUT}/feel-silent.mp4`,
      "-i",
      `${OUT}/feel.wav`,
      "-c:v",
      "copy",
      "-c:a",
      "aac",
      "-b:a",
      "160k",
      "-shortest",
      "-movflags",
      "+faststart",
      `${OUT}/feel.mp4`,
    ],
    { stdio: "inherit" },
  ).on("close", r),
);
console.log(`${s.n} pictures, ${(s.n / 60).toFixed(1)} seconds`);
