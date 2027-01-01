// html.ts: what the command and the docs know about the parts without React. `pack` writes it into the package of the command.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { HtmlData } from "../cli/html.ts";
import { PARTS, snippet, toCopy } from "../html/docs.ts";
import { HTML_GROUPS, HTML_PARTS, HTML_SCREENS } from "../html/items.ts";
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
  /** What a file writes, and the rest of a folder it writes from: a menu without its line would be half of one. */
  const writes = (text: string) => {
    const own = [...text.replaceAll(/\{\{--[^]*?--\}\}/g, "").matchAll(/<x-pd\.([\w.-]+)/g)].map(
      (m) => (m[1] ?? "").replaceAll(".", "/"),
    );
    const dirs = new Set(own.map((o) => o.split("/")[0]));
    return Object.keys(blade).filter(
      (n) => own.includes(n) || (dirs.has(n.split("/")[0]) && n.includes("/")),
    );
  };
  const file = (f: string) => readFileSync(join(HTML, "screens", f), "utf8");
  const there = readdirSync(join(HTML, "screens"));
  const screens: HtmlData["screens"] = Object.fromEntries(
    Object.entries(HTML_SCREENS).map(([id, { title, about, notes }]) => {
      for (const end of ["html", "php", "blade.php"])
        if (!there.includes(`${id}.${end}`)) throw new Error(`html/screens has no ${id}.${end}`);
      const framed = file(`${id}.blade.php`).includes("<x-screen.frame");
      const shared = [
        "app.css",
        ...(file(`${id}.php`).includes("_app.php") ? ["_app.php"] : []),
        ...(framed ? ["_frame.blade.php"] : []),
      ];
      const own = there.filter((f) =>
        new RegExp(`^${id}\\.(html|php|blade\\.php|css|js)$`).test(f),
      );
      const text = file(`${id}.blade.php`) + (framed ? file("_frame.blade.php") : "");
      return [id, { title, about, notes, files: [...shared, ...own].sort(), blade: writes(text) }];
    }),
  );
  return {
    screens,
    groups: Object.fromEntries(HTML_GROUPS.map((g) => [g, GROUPS[g]])),
    parts: Object.fromEntries(
      Object.entries(HTML_PARTS).map(([id, { title, about, group, notes, play }]) => {
        if (!PARTS.includes(id)) throw new Error(`html/docs has no ${id}.html`);
        const shown = snippet(id, "blade");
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
            blade: [...new Set(writes(shown))],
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
  // The screens lie beside paradise/, not in it: an app gets the ones somebody asks for.
  rmSync(join(to, "paradise/screens"), { recursive: true, force: true });
  cpSync(join(HTML, "php/paradise.php"), join(to, "paradise.php"));
  writeFileSync(join(to, "paradise-play.php"), playPhp());
  cpSync(join(HTML, "blade"), join(to, "blade"), { recursive: true });
  cpSync(join(HTML, "screens"), join(to, "screens"), { recursive: true });
  writeFileSync(join(to, "parts.json"), JSON.stringify(htmlData()));
}
/** What the parts are made from, for the number that changes with them. */
export const htmlSource = () =>
  ["src", "php", "blade", "docs", "screens"]
    .flatMap((d) =>
      readdirSync(join(HTML, d), { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile())
        .map((f) => join(f.parentPath, f.name)),
    )
    .sort()
    .map((f) => readFileSync(f, "utf8"));
