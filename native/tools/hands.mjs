// hands.mjs <style> <mode> [part,part]: what a finger does to the parts that move, as strips of frames and with what it left behind.
import { b, close, native, OUT, page, settle } from "./stage.mjs";

const [style = "lobby", mode = "light", only] = process.argv.slice(2);
const look = { style, mode, accent: "red", density: null };
/** From the middle of `box` (or from `x`, `y` of it) along points, with a frame at each. */
async function drag(p, box, points, frame, [fx, fy] = [0.5, 0.5], rest = 0) {
  const x = box.x + box.width * fx;
  const y = box.y + box.height * fy;
  await p.mouse.move(x, y);
  await p.mouse.down();
  for (const [dx, dy] of points) {
    await p.mouse.move(x + dx, y + dy, { steps: 6 });
    await frame();
  }
  // Held still first, it is let go and not thrown.
  await p.waitForTimeout(rest);
  await p.mouse.up();
}
const HANDS = {
  "push-button": async (p, frame) => {
    const at = await p.getByRole("button", { name: "Keep it" }).boundingBox();
    await drag(p, at, [[2, 0]], frame, [0.2, 0.5]);
    await p.getByRole("button", { name: "Send the quotation" }).click();
    await p.waitForTimeout(600);
    await frame();
    await p.waitForTimeout(1400);
    await frame();
    return p.getByRole("button", { name: "Send the quotation" }).getAttribute("aria-busy");
  },
  "hold-button": async (p, frame) => {
    const at = await p.getByRole("button").first().boundingBox();
    await p.mouse.move(at.x + at.width / 2, at.y + 20);
    await p.mouse.down();
    await p.waitForTimeout(500);
    await frame();
    await p.mouse.up();
    await p.waitForTimeout(900);
    const early = await p.getByText("SO-1042 is deleted").count();
    await p.mouse.down();
    await p.waitForTimeout(1400);
    await p.mouse.up();
    await frame();
    return `let go early: ${early} messages, held: ${await p.getByText("SO-1042 is deleted").count()}`;
  },
  "slide-unlock": async (p, frame) => {
    const at = await p.getByRole("button").first().boundingBox();
    await drag(p, at, [[120, 0]], frame, [0.1, 0.5], 300);
    await p.waitForTimeout(700);
    const early = await p.getByText("1 released").count();
    await drag(
      p,
      at,
      [
        [150, 0],
        [at.width, 0],
      ],
      frame,
      [0.1, 0.5],
    );
    await p.waitForTimeout(500);
    await frame();
    return `let go early: ${early} released, to the end: ${await p.getByText("1 released").count()}`;
  },
  "rocker-switch": async (p, frame) => {
    const s = p.getByRole("switch").first();
    const was = await s.getAttribute("aria-checked");
    await drag(
      p,
      await s.boundingBox(),
      [
        [0, 22],
        [0, 46],
      ],
      frame,
    );
    await p.waitForTimeout(500);
    const dragged = await s.getAttribute("aria-checked");
    await s.click();
    await p.waitForTimeout(500);
    return `${was}, rocked ${dragged}, pressed ${await s.getAttribute("aria-checked")}`;
  },
  "toggle-switch-3d": async (p, frame) => {
    const s = p.getByRole("switch").last();
    const was = await s.getAttribute("aria-checked");
    await drag(
      p,
      await s.boundingBox(),
      [
        [16, 0],
        [40, 0],
      ],
      frame,
      [0.25, 0.5],
    );
    await p.waitForTimeout(500);
    const dragged = await s.getAttribute("aria-checked");
    await s.click();
    await p.waitForTimeout(500);
    return `${was}, pushed ${dragged}, pressed ${await s.getAttribute("aria-checked")}`;
  },
  "roll-stepper": async (p, frame) => {
    const n = p.getByRole("spinbutton");
    const more = p.getByRole("button", { name: "More pipes" });
    await more.click();
    await p.waitForTimeout(40);
    await frame();
    const one = await n.getAttribute("aria-valuenow");
    const at = await more.boundingBox();
    await p.mouse.move(at.x + 20, at.y + 20);
    await p.mouse.down();
    await p.waitForTimeout(1300);
    await frame();
    await p.mouse.up();
    const ran = await n.getAttribute("aria-valuenow");
    await p.waitForTimeout(500);
    return `36, pressed ${one}, held ${ran}, after ${await n.getAttribute("aria-valuenow")}`;
  },
  "ratchet-dial": async (p, frame) => {
    const s = p.getByRole("slider");
    const at = await s.boundingBox();
    const was = await s.getAttribute("aria-valuenow");
    await drag(
      p,
      at,
      [
        [30, 10],
        [55, 40],
      ],
      frame,
      [0.5, 0.16],
    );
    await p.waitForTimeout(500);
    await frame();
    const turned = await s.getAttribute("aria-valuenow");
    await s.focus();
    await p.keyboard.press("ArrowDown");
    return `${was}, turned ${turned}, key ${await s.getAttribute("aria-valuenow")}`;
  },
  "drum-picker": async (p, frame) => {
    const s = p.getByRole("spinbutton").nth(1);
    const at = await s.boundingBox();
    const was = await s.getAttribute("aria-valuetext");
    await drag(
      p,
      at,
      [
        [0, -20],
        [0, -60],
      ],
      frame,
    );
    await p.waitForTimeout(1500);
    await frame();
    const thrown = await s.getAttribute("aria-valuetext");
    await p.mouse.click(at.x + at.width / 2, at.y + at.height / 2 + 38);
    await p.waitForTimeout(1200);
    return `${was}, thrown ${thrown}, tapped the next ${await s.getAttribute("aria-valuetext")}`;
  },
  "stamp-pad": async (p, frame) => {
    const s = p.getByRole("radio", { name: "Approve" });
    await s.click();
    for (const ms of [180, 150, 200, 700]) {
      await p.waitForTimeout(ms);
      await frame();
    }
    return `${await s.getAttribute("aria-checked")}, ${await p.getByLabel(/Approved, R/).count()} mark`;
  },
};
const strips = [];
const parts = only ? only.split(",") : Object.keys(HANDS);
await Promise.all(
  [0, 1, 2].map(async (lane) => {
    for (const part of parts.filter((_, i) => i % 3 === lane)) {
      const p = await page(look, false);
      const frames = [];
      const frame = async () =>
        frames.push(await p.screenshot({ clip: { x: 0, y: 0, width: 390, height: 330 } }));
      try {
        await p.goto(native(part, look), { waitUntil: "networkidle" });
        await p.getByTestId("stage").waitFor({ timeout: 15000 });
        await settle(p);
        console.log(part, "|", await HANDS[part](p, frame));
      } catch (e) {
        console.log("FAIL", part, e.message.slice(0, 400));
      }
      strips.push({ part, frames });
      await p.context().close();
    }
  }),
);
const sheet = await b.newPage({ viewport: { width: 1700, height: 900 } });
await sheet.setContent(
  `<style>body{margin:0;padding:20px;font:600 15px sans-serif;background:#8b9098}section{display:flex;gap:8px;margin-bottom:14px}img{width:390px}h2{font-size:16px;margin:0 0 4px}</style>${strips
    .map(
      (s) =>
        `<h2>${s.part}</h2><section>${s.frames.map((f) => `<img src="data:image/png;base64,${f.toString("base64")}">`).join("")}</section>`,
    )
    .join("")}`,
);
await sheet.screenshot({ path: `${OUT}/hands-${style}-${mode}.png`, fullPage: true });
await close();
