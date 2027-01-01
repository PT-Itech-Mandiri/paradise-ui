// screens.mjs [screen,screen] [style,style] [light,dark] [tag]: the screens at the width of a phone and of a tablet, as the web export
// draws them. Needs `expo export --platform web` first. Pictures in out/native/screens. Says when a page is wider than the window.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { close, native, OUT, page, settle } from "./stage.mjs";
import { PARTS } from "../docs/items.ts";

const [only = "all", styles = "lobby", modes = "light", tag = ""] = process.argv.slice(2);
const parts =
  only === "all" ? Object.keys(PARTS).filter((n) => PARTS[n].group === "screens") : only.split(",");
const SIZES = { phone: [390, 844], tablet: [1024, 768] };
const to = join(OUT, "screens");
mkdirSync(to, { recursive: true });
for (const style of styles.split(","))
  for (const mode of modes.split(","))
    for (const part of parts)
      for (const [name, [width, height]] of Object.entries(SIZES)) {
        const p = await page({ style, mode, accent: "red", density: null });
        try {
          await p.setViewportSize({ width, height });
          await p.goto(native(part, { style, mode, accent: "red", density: null }), {
            waitUntil: "networkidle",
          });
          await p.getByTestId("stage").waitFor({ timeout: 20000 });
          await settle(p, 900);
          // The page scrolls inside the window, so the window is made as tall as what it holds.
          const tall = await p.evaluate(() =>
            Math.max(
              innerHeight,
              ...[...document.querySelectorAll("div")]
                .filter(
                  (d) => d.scrollHeight > d.clientHeight + 4 && d.clientWidth > innerWidth / 2,
                )
                .filter((d) => getComputedStyle(d).overflowY !== "visible")
                .map((d) => d.scrollHeight + d.getBoundingClientRect().top),
            ),
          );
          await p.setViewportSize({ width, height: Math.min(6000, Math.ceil(tall)) });
          await settle(p, 500);
          const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
          if (wide > 1) console.log("WIDE", part, name, wide);
          await p.screenshot({
            path: join(to, `${part}-${name}-${style}-${mode}${tag}.png`),
            scale: "css",
          });
        } catch (e) {
          console.log("FAIL", part, style, mode, name, e.message.slice(0, 400));
        }
        await p.context().close();
      }
await close();
