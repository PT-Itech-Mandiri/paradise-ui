// axe.mjs [html,php,blade]: axe on the page with its errors, with the menu and with the dialog open, in every style, light and dark
import { readFileSync } from "node:fs";
import { go, launch, serve, UI } from "./lib.mjs";

const kinds = (process.argv[2] ?? "html,php,blade").split(",");
const axe = readFileSync(`${UI}/node_modules/axe-core/axe.min.js`, "utf8");
const b = await launch();
const stop = await serve(...kinds);
let bad = 0;
let runs = 0;
const LOOKS = ["lobby", "steel", "outline", "pop", "console", "linen", "foundry", "brand"].flatMap(
  (s) => ["light", "dark"].map((m) => [s, m]),
);
const PATH = {
  html: (one) => `${one}.html`,
  php: (one) => `${one}.php`,
  blade: (one) => (one === "parts" ? one : `parts/${one}`),
};
/** The page and what to press there. Without a name nothing is pressed. */
const VIEWS = [
  ["", "Save customer"],
  ["", "Actions"],
  ["", "New order"],
  ["parts"],
  ["parts", "Show the order"],
  ["parts", "What is SCH 40?"],
  ["parts", "Goods"],
  ["sidebar"],
  ["toast"],
];
const jobs = kinds.flatMap((kind) => VIEWS.map((v) => [kind, ...v]));
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const [kind, path, press] = job;
      const p = await go(b, kind, {}, { path: path && PATH[kind](path) });
      if (press) {
        // By keys: what the mouse opens goes with it.
        await p.getByRole("button", { name: press, exact: true }).focus();
        // PHP and Laravel send the page anew with what is wrong in the form.
        const anew = press === "Save customer" && kind !== "html" && p.waitForEvent("load");
        await p.keyboard.press("Enter");
        await anew;
      }
      await p.waitForTimeout(500);
      await p.addStyleTag({ content: "*,*::before,*::after{transition:none!important}" });
      await p.evaluate(axe);
      for (const look of LOOKS) {
        const found = await p.evaluate(async ([s, m]) => {
          document.documentElement.dataset.style = s;
          document.documentElement.classList.toggle("dark", m === "dark");
          await new Promise((r) => setTimeout(r, 40));
          const { violations } = await axe.run(document, { resultTypes: ["violations"] });
          return violations.map(
            (x) =>
              `${x.id} (${x.nodes.length}) ${x.nodes[0].target} ${x.nodes[0].any[0]?.message ?? x.nodes[0].all[0]?.message ?? ""}`,
          );
        }, look);
        runs++;
        if (!found.length) continue;
        bad++;
        console.log(
          `FAIL axe ${kind} ${look.join(" ")} on ${path || "the page"} after "${press ?? "nothing"}": ${found.join("; ")}`,
        );
      }
      await p.context().close();
    }
  }),
);
await b.close();
stop();
console.log(`axe: ${runs} looks, ${bad} with something wrong`);
process.exit(bad ? 1 : 0);
