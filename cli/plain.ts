import { readdirSync, readFileSync } from "node:fs";
import { Stop } from "./data.ts";
import type { Context } from "./starter.ts";

const AT = new URL("./plain/", import.meta.url);
/** Paradise UI without React as `html/build.ts` makes it: paradise.css, paradise.js and the fonts. `tools/cli.ts` packs them. */
export function copyCss(c: Context, to: string) {
  let files: string[] = [];
  try {
    files = readdirSync(AT, { recursive: true, encoding: "utf8" }).filter((f) => /\.\w+$/.test(f));
  } catch {
    throw new Stop("The stylesheet is not in this build of the command. Tell us.");
  }
  for (const f of files) c.put(to + f.replaceAll("\\", "/"), readFileSync(new URL(f, AT)));
}
