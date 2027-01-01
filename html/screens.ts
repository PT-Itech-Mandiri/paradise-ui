// screens.ts: the screens without React. html/screens/<id>.php is where a screen is written; its <id>.html is the same page
// as PHP prints it and vp sets it out, so the two can't drift. `node html/screens.ts` writes them anew, `--check` says when one is old.
// PD_PHP is another php, PD_TRY another folder to make the pages in, so two builds do not stand on each other's feet.
import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";

const HERE = import.meta.dirname;
const FROM = join(HERE, "screens");
const VP = join(HERE, "../node_modules/.bin/vp");
const DIST = resolve(process.env.PARADISE_HTML ?? join(HERE, "../dist/html"));
export const TRY = resolve(process.env.PD_TRY ?? join(HERE, "../dist/html-try"));
export const SCREENS = readdirSync(FROM)
  .filter((f) => f.endsWith(".php") && !f.startsWith("_") && !f.endsWith(".blade.php"))
  .map((f) => f.slice(0, -4))
  // PD_SCREENS=orders,inbox leaves the others alone, for work on some.
  .filter((id) => !process.env.PD_SCREENS || process.env.PD_SCREENS.split(",").includes(id))
  .sort();

/** The PHP screens as a person has them: paradise.php and paradise/ one folder up. */
export function lay(to = join(TRY, "php")) {
  mkdirSync(to, { recursive: true });
  for (const f of ["paradise.php", "paradise-play.php", "play"])
    cpSync(join(HERE, "php", f), join(to, f), { recursive: true });
  cpSync(DIST, join(to, "paradise"), { recursive: true, filter: (f) => !f.endsWith(".zip") });
  rmSync(join(to, "screens"), { recursive: true, force: true });
  cpSync(FROM, join(to, "screens"), { recursive: true, filter: (f) => !f.endsWith(".blade.php") });
}
/** The plain HTML of one screen, set out as every file of ours is. */
export const print = (id: string) =>
  execFileSync(VP, ["fmt", "--stdin-filepath", join(FROM, `${id}.html`)], {
    input: execFileSync(process.env.PD_PHP ?? "php", [join(TRY, "php/screens", `${id}.php`)], {
      env: { ...process.env, PD_EXT: "html" },
      maxBuffer: 32 * 1024 * 1024,
    }),
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  });

if (process.argv[1] === import.meta.filename) {
  const check = process.argv.includes("--check");
  const only = process.argv.slice(2).filter((a) => !a.startsWith("-"));
  if (!existsSync(join(DIST, "paradise.css"))) throw new Error("Build first: node html/build.ts");
  lay();
  let old = 0;
  for (const id of only.length ? only : SCREENS) {
    const file = join(FROM, `${id}.html`);
    const next = print(id);
    if (existsSync(file) && readFileSync(file, "utf8") === next) continue;
    if (check) {
      console.log(`${id}.html is old`);
      old++;
    } else {
      writeFileSync(file, next);
      cpSync(file, join(TRY, "php/screens", `${id}.html`));
      console.log(`${id}.html written`);
    }
  }
  process.exit(old ? 1 : 0);
}
