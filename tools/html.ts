// html.ts: what the command and the docs know about the parts without React. `pack` writes it into the package of the command.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { HtmlData } from "../cli/html.ts";
import { PARTS, snippet, toCopy } from "../html/docs.ts";
import { HTML_GROUPS, HTML_PARTS } from "../html/items.ts";
import { GROUPS } from "../docs/items.ts";

const HTML = resolve(import.meta.dirname, "../html");
const PLAY =
  "It needs `paradise-play.css` and `paradise-play.js` after the two other lines. In PHP `require 'paradise-play.php'`, in Blade `<x-pd.head play />`.";
export function htmlData(): HtmlData {
  const files = readdirSync(join(HTML, "blade/pd"), { recursive: true, encoding: "utf8" })
    .map((f) => f.replaceAll("\\", "/"))
    .filter((f) => f.endsWith(".blade.php"))
    .sort();
  const blade: HtmlData["blade"] = {};
  for (const f of files) {
    // <x-pd.menu> is menu/index, <x-pd.menu.item> is menu/item.
    const name = f.replace(/\.blade\.php$/, "").replace(/\/index$/, "");
    const text = readFileSync(join(HTML, "blade/pd", f), "utf8").replaceAll(
      /\{\{--[^]*?--\}\}/g,
      "",
    );
    blade[name] = {
      file: f,
      uses: [
        ...new Set(
          [...text.matchAll(/<x-pd\.([\w.-]+)/g)].map((m) => (m[1] ?? "").replaceAll(".", "/")),
        ),
      ]
        .filter((u) => u !== name)
        .sort(),
    };
  }
  return {
    groups: Object.fromEntries(HTML_GROUPS.map((g) => [g, GROUPS[g]])),
    parts: Object.fromEntries(
      Object.entries(HTML_PARTS).map(([id, { title, about, group, notes, play }]) => {
        if (!PARTS.includes(id)) throw new Error(`html/docs has no ${id}.html`);
        const shown = snippet(id, "blade");
        const own = [
          ...shown.replaceAll(/\{\{--[^]*?--\}\}/g, "").matchAll(/<x-pd\.([\w.-]+)/g),
        ].map((m) => (m[1] ?? "").replaceAll(".", "/"));
        // Its whole folder as well: a menu without its line would be half of one.
        const dirs = new Set(own.map((o) => o.split("/")[0]));
        const names = Object.keys(blade).filter(
          (n) => own.includes(n) || (dirs.has(n.split("/")[0]) && n.includes("/")),
        );
        return [
          id,
          {
            title,
            about,
            group,
            notes: play ? [...notes, PLAY] : notes,
            html: toCopy(id),
            php: snippet(id, "php"),
            bladeCode: shown,
            blade: [...new Set(names)],
          },
        ];
      }),
    ),
    blade,
  };
}
/** The functions of php/play as one file, to lie beside paradise.php. */
function playPhp() {
  const head = readFileSync(join(HTML, "php/paradise-play.php"), "utf8").split("require_once")[0];
  const all = readdirSync(join(HTML, "php/play"))
    .sort()
    .map((f) =>
      readFileSync(join(HTML, "php/play", f), "utf8")
        .replace(/^<\?php\s+declare\(strict_types=1\);\s+namespace pd;\s+/, "")
        .trim(),
    );
  return `${head}require_once __DIR__ . '/paradise.php';\n\n${all.join("\n\n")}\n`;
}
/** Everything the command puts into a project, as a folder. */
export function pack(to: string) {
  mkdirSync(to, { recursive: true });
  execFileSync(process.execPath, [join(HTML, "build.ts")], {
    env: { ...process.env, PARADISE_HTML: join(to, "paradise") },
    stdio: ["ignore", "ignore", "inherit"],
  });
  cpSync(join(HTML, "php/paradise.php"), join(to, "paradise.php"));
  writeFileSync(join(to, "paradise-play.php"), playPhp());
  cpSync(join(HTML, "blade"), join(to, "blade"), { recursive: true });
  writeFileSync(join(to, "parts.json"), JSON.stringify(htmlData()));
}
/** What the parts are made from, for the number that changes with them. */
export const htmlSource = () =>
  ["src", "php", "blade", "docs"]
    .flatMap((d) =>
      readdirSync(join(HTML, d), { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile())
        .map((f) => join(f.parentPath, f.name)),
    )
    .sort()
    .map((f) => readFileSync(f, "utf8"));
