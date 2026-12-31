// worst.mjs [style,style] [light,dark]: the page with the worst data at 1440 and 360 pixels. A picture, axe, and what runs out of its
// box, lies over something else, or is cut off without a sign.
import { mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { site } from "./browser.mjs";

const [styles = "lobby,steel,outline,pop,console,space,foundry,brand", modes = "light"] =
  process.argv.slice(2);
const OUT = resolve(import.meta.dirname, "../../out/ui/worst");
mkdirSync(OUT, { recursive: true });
const axe = readFileSync(
  resolve(import.meta.dirname, "../node_modules/axe-core/axe.min.js"),
  "utf8",
);
const { go, end } = await site(Number(process.env.PORT ?? 4501));
let bad = 0;
for (const style of styles.split(","))
  for (const mode of modes.split(","))
    for (const width of [1440, 360]) {
      const p = await go(
        "worst",
        { style, mode },
        { width, height: 900 },
        { touch: width < 700, wait: 500 },
      );
      await p.screenshot({ path: `${OUT}/${style}-${mode}-${width}.png`, fullPage: true });
      const out = await p.evaluate(() => {
        const say = [];
        const cut = (e) => {
          for (let n = e; n && n.tagName !== "MAIN"; n = n.parentElement)
            if (/auto|scroll|hidden|clip/.test(getComputedStyle(n).overflowX)) return true;
          return false;
        };
        if (document.documentElement.scrollWidth > innerWidth)
          say.push(`the page is ${document.documentElement.scrollWidth} wide`);
        for (const part of document.querySelectorAll("[data-worst]")) {
          const box = part.getBoundingClientRect();
          for (const e of part.querySelectorAll("*")) {
            const r = e.getBoundingClientRect();
            if (r.width < 2 || cut(e)) continue;
            if (r.right > box.right + 1 || r.left < box.left - 1)
              say.push(
                `${part.dataset.worst}: ${e.tagName}.${e.dataset.slot ?? ""} sticks out by ${Math.round(Math.max(r.right - box.right, box.left - r.left))}: ${e.textContent.slice(0, 30)}`,
              );
          }
          // Letters higher than their box.
          if (innerWidth > 700)
            for (const e of part.querySelectorAll(
              "button,[data-slot=badge],[data-slot=tag],[role=tab]",
            ))
              if (e.scrollHeight > e.clientHeight + 2 && e.clientHeight)
                say.push(
                  `${part.dataset.worst}: ${e.dataset.slot ?? e.tagName} is ${e.scrollHeight} high in ${e.clientHeight}: ${e.textContent.slice(0, 30)}`,
                );
        }
        return [...new Set(say)];
      });
      await p.evaluate(axe);
      const { violations } = await p.evaluate(() =>
        globalThis.axe.run(document, { resultTypes: ["violations"] }),
      );
      for (const v of violations)
        if (["serious", "critical"].includes(v.impact))
          out.push(
            `axe ${v.id}: ${v.nodes
              .slice(0, 2)
              .map((n) => `${n.html.slice(0, 160)} ${(n.any[0]?.message ?? "").slice(0, 120)}`)
              .join("; ")}`,
          );
      // A coloured last row must not lie over the round corner of its card.
      out.push(
        ...(await p.evaluate(() =>
          [...document.querySelectorAll("[data-slot=card]:has([data-slot=table-box])")].flatMap(
            (card) => {
              card.scrollIntoView({ block: "end" });
              const [r, t] = [card, card.querySelector("[data-slot=table-box]")].map((e) =>
                e.getBoundingClientRect(),
              );
              const round = Number.parseFloat(getComputedStyle(card).borderBottomLeftRadius);
              if (round < 8 || r.bottom - t.bottom > 3) return [];
              const at = document.elementFromPoint(r.left + 2, r.bottom - 2);
              return card.contains(at)
                ? [`the table covers the corner of ${card.dataset.worst}`]
                : [];
            },
          ),
        )),
      );
      if (width === 360)
        for (const [name, what] of [
          ["Long menu", "[role=menu]"],
          ["Long dialog", "[role=dialog]"],
          ["Long question", "[role=alertdialog]"],
          ["Long toast", "[data-slot=toast]"],
        ]) {
          await p.getByRole("button", { name }).click();
          await p.waitForTimeout(300);
          const r = await p.locator(what).last().boundingBox();
          if (!r || r.x < 0 || r.y < 0 || r.x + r.width > 361 || r.y + r.height > 901)
            out.push(`${name} goes over the edge: ${JSON.stringify(r)}`);
          await p.screenshot({
            path: `${OUT}/${style}-${mode}-${name.replace(" ", "-").toLowerCase()}.png`,
          });
          await p.keyboard.press("Escape");
          await p.waitForTimeout(250);
        }
      bad += out.length;
      console.log(`${out.length ? "FAIL" : "ok  "} ${style} ${mode} ${width}`);
      for (const o of out.slice(0, 40)) console.log("    ", o);
      await p.context().close();
    }
await end();
process.exit(bad ? 1 : 0);
