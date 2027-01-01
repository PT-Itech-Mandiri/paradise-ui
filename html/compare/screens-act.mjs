// screens-act.mjs [names]: does every screen do what the React one does? One file in screens-act/ for a screen, with
// `export default async ({ p, ok, width })`. Runs on HTML, PHP and Blade at 360 and 1280. After assemble.mjs.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { go, launch, serve, url } from "./lib.mjs";
import { SCREENS } from "../screens.ts";

const names = process.argv[2] ? process.argv[2].split(",") : SCREENS;
const kinds = (process.env.KINDS || "html,php,blade").split(",");
const AT = {
  html: (id) => `screens/${id}.html`,
  php: (id) => `screens/${id}.php`,
  blade: (id) => `screens/${id}`,
};
const stop = await serve(...kinds);
const b = await launch();
let bad = 0;
for (const id of names) {
  const file = join(import.meta.dirname, "screens-act", `${id}.mjs`);
  if (!existsSync(file)) {
    console.log(`${id}: no script`);
    continue;
  }
  const { default: act } = await import(file);
  for (const kind of kinds)
    for (const width of [1280, 360]) {
      const ok = (yes, what) => {
        if (!yes) bad++;
        if (!yes) console.log(`FAIL ${id} ${kind} ${width}: ${what}`);
      };
      const p = await go(
        b,
        kind,
        {},
        { width, height: 900, url: url(kind, AT[kind](id)), touch: width === 360 },
      );
      p.setDefaultTimeout(8000);
      p.on("pageerror", (e) => ok(false, e.message));
      try {
        await act({ p, ok, width, kind });
      } catch (e) {
        ok(false, e.message.split("\n").slice(0, 4).join(" "));
      }
      await p.context().close();
    }
}
await b.close();
stop();
console.log(bad ? `${bad} failed` : "screens do what they should");
process.exit(bad ? 1 : 0);
