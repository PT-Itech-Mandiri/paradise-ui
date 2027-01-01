// heights.mjs [style,style]: dialogs in windows of several heights. A line at the edge of the text means "there is more", so it may
// only be there when there is. A box moved by half of itself lands between two pixels, and then the line shows at some heights.
import { site } from "./browser.mjs";

const [styles = "lobby,steel,console"] = process.argv.slice(2);
const { go, end } = await site(Number(process.env.PORT ?? 4483));
const OPEN = {
  dialog: ["Ask for a price", "dialog-content"],
  "alert-dialog": ["Delete order", "alert-dialog-content"],
  "shutter-dialog": ["Open bay shutter", "shutter-dialog-content"],
};
let bad = 0;
const say = (ok, what) => {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
};
/** The colours down the left edge of a picture, where no letter stands. */
const edge = (p, png) =>
  p.evaluate(
    async (src) => {
      const i = new Image();
      i.src = src;
      await i.decode();
      const c = new OffscreenCanvas(i.width, i.height).getContext("2d", {
        willReadFrequently: true,
      });
      c.drawImage(i, 0, 0);
      const at = (y) => [...c.getImageData(8, y, 1, 1).data].join();
      return { top: at(0), in: at(Math.round(i.height / 2)), end: at(i.height - 1) };
    },
    `data:image/png;base64,${png.toString("base64")}`,
  );
for (const style of styles.split(","))
  for (const [id, [button, slot]] of Object.entries(OPEN)) {
    const p = await go(`components/${id}`, { style }, { width: 901, height: 760 });
    await p.getByRole("button", { name: button }).first().click();
    const box = p.locator(`[data-slot=${slot}]`);
    await box.waitFor();
    const seen = [];
    for (const height of [259, 260, 300, 301, 419, 420, 599, 600, 759, 760, 761, 900, 1081])
      for (const width of [901, 900, 391]) {
        await p.setViewportSize({ width, height });
        await p.waitForTimeout(60);
        const r = await box.boundingBox();
        const off = [r.x * 2 + r.width - width, r.y * 2 + r.height - height].map(Math.abs);
        if (Math.max(...off) > 1 || r.y < 0)
          seen.push(`${width}x${height} is not in the middle: ${JSON.stringify(r)}`);
        if (id !== "dialog") continue;
        const body = p.locator("[data-slot=dialog-body]");
        const [more, tall] = await body.evaluate((e) => [
          e.scrollHeight > e.clientHeight,
          e.clientHeight,
        ]);
        if (tall < 32 && more) {
          seen.push(`${width}x${height} leaves ${tall} px to read in`);
          continue;
        }
        if (more) await body.evaluate((e) => (e.scrollTop = 0));
        const c = await edge(p, await body.screenshot());
        if (c.top !== c.in) seen.push(`${width}x${height} has a line at the top`);
        if ((c.end !== c.in) !== more)
          seen.push(
            `${width}x${height} ${more ? "scrolls without a line" : "has a line and fits"}`,
          );
      }
    say(!seen.length, `${id} in ${style} at 39 sizes${seen.map((s) => `\n       ${s}`).join("")}`);
    await p.context().close();
    // The way in: from below its place, never from the side.
    const m = await go(
      `components/${id}`,
      { style },
      { width: 901, height: 701 },
      { motion: true },
    );
    const way = await m.evaluate(
      ([name, s]) =>
        new Promise((done) => {
          [...document.querySelectorAll("button")]
            .find((b) => b.textContent.trim() === name)
            .click();
          const all = [];
          const look = () => {
            const e = document.querySelector(`[data-slot=${s}]`);
            if (e) {
              const r = e.getBoundingClientRect();
              all.push([
                r.x + r.width / 2 - innerWidth / 2,
                r.y + r.height / 2 - innerHeight / 2,
                getComputedStyle(e).translate,
              ]);
            }
            if (all.length < 45) requestAnimationFrame(look);
            else done(all);
          };
          look();
        }),
      [button, slot],
    );
    const [first, last] = [way[0], way.at(-1)];
    const falls = way.every((w, i) => !i || w[1] <= way[i - 1][1] + 3);
    say(
      way.every((w) => Math.abs(w[0]) <= 1) &&
        first[1] >= -1 &&
        first[1] < 40 &&
        falls &&
        Math.abs(last[1]) <= 1 &&
        ["none", "0px"].includes(last[2]),
      `${id} in ${style} comes from ${first[1].toFixed(1)} px below and stays at ${last[1].toFixed(1)}`,
    );
    await m.context().close();
  }
await end();
process.exit(bad ? 1 : 0);
