import { addHtml, putParadise } from "../html.ts";
import type { Context, Starter } from "../starter.ts";
import { shell } from "./tauri.ts";
import { RUNS } from "../tools.ts";

/** Where the page of the app lies: Tauri takes the folder as it is, without a build. */
const page = (c: Context) => {
  const dist = /"frontendDist":\s*"\.\.\/([^"]+)"/.exec(c.read("src-tauri/tauri.conf.json"))?.[1];
  return `${dist ?? "src"}/`;
};
const setup = (c: Context) => putParadise(c, `${page(c)}paradise/`);
const start: Starter = {
  setup,
  example(c) {
    for (const f of [
      "src/main.js",
      "src/styles.css",
      "src/assets/tauri.svg",
      "src/assets/javascript.svg",
    ])
      if (c.has(f)) c.remove(f);
    shell(c);
    c.copy("html/files", "src/");
    c.changes.delete("src/README.md");
    c.edit("src/index.html", (t) =>
      t
        .replace(/ *<!--\n\s*Paradise UI lies in[\s\S]*?-->\n/, "")
        .replace("<title>Orders</title>", `<title>${c.title}</title>`)
        .replace(
          / *<script src="app\.js" defer><\/script>\n/,
          '    <link rel="stylesheet" href="window.css" />\n    <script src="window.js"></script>\n$&',
        )
        .replace(
          / *<header class="pd-top-bar">/,
          (all) => `${BAR}    <div class="window-body">\n${all}`,
        )
        .replace("</main>\n", "</main>\n    </div>\n")
        // What a page saves and prints goes through the browser, and a window of Tauri asks its own Rust for that.
        .replace(
          / *<button class="pd-menu-item"[^>]*data-do="(?:print|download)">[\s\S]*?<\/button>\n/g,
          "",
        )
        .replace(/ *<hr class="pd-menu-line" \/>\n/, ""),
    );
    c.edit("src/app.js", (t) =>
      t
        .replace(/ *if \(what === "print"\) print\(\);\n/, "")
        .replace(/ *if \(what === "download"\) \{[\s\S]*?\n {2}\}\n/, ""),
    );
    const run = `${RUNS[c.pm]} tauri${c.pm === "npm" ? " --" : ""}`;
    c.copy("tauri-html/files", "");
    for (const f of ["README.md", "AGENTS.md"]) c.edit(f, (t) => t.replaceAll("{{tauri}}", run));
  },
  add: (c, names) => addHtml(c, names, setup),
};
export default start;

const button = (what: string, label: string, picture: string) =>
  `        <button type="button" data-window="${what}" aria-label="${label}"><span ${picture}></span></button>\n`;
/** window.js shows it, and only in the window of the app. */
const BAR = `    <section class="window-bar" aria-label="Window" data-tauri-drag-region hidden>
      <span class="window-title"></span>
      <div class="window-buttons">
${button("minimize", "Minimise", 'class="pd-icon" data-icon="minus"')}${button("toggleMaximize", "Maximise", 'class="window-box"')}${button("close", "Close", 'class="pd-icon" data-icon="x"')}      </div>
    </section>
`;
