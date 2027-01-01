// docs.ts: what stands in docs/, for a page to show and for the pages that are held against React. Two parts need a file that
// build.ts makes: whoever copies them hears which one, and the pages for the checks get what is in it.
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const HERE = import.meta.dirname;
const DIST = resolve(process.env.PARADISE_HTML ?? join(HERE, "../dist/html"));
export type Kind = "html" | "php" | "blade";
const END = { html: ".html", php: ".php", blade: ".blade.php" } as const;
export const PARTS = readdirSync(join(HERE, "docs"))
  .filter((f) => f.endsWith(".html"))
  .map((f) => f.slice(0, -5))
  .sort();

export const snippet = (part: string, kind: Kind) =>
  readFileSync(join(HERE, "docs", part + END[kind]), "utf8").trim();

type Options = { size?: string; theme?: boolean; value?: number; label?: string };
/** A loader in a page, from its plain file: as loader() in PHP and <x-pd.loader> write it. */
export function loader(name: string, { size, theme, value, label = "Loading" }: Options = {}) {
  const text = readFileSync(join(HERE, `../docs/loaders/${name}.html`), "utf8");
  const colours = theme ? `${/In colours: style="([^"]+)"/.exec(text)?.[1]};` : "";
  const style = text.slice(text.indexOf("<style>"), text.indexOf("</style>") + 8);
  const [, w = "1", h = "1"] = /viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"/.exec(text) ?? [];
  let left = 4;
  const svg = text
    .slice(text.indexOf("<svg"))
    .trim()
    .replaceAll(/ (?:width|height|role|aria-label)="[^"]*"/g, (m) => (left-- > 0 ? "" : m))
    .replace("<svg", `<svg aria-hidden="true"${value === undefined ? "" : " data-value"}`);
  const more = [
    value === undefined
      ? 'role="status"'
      : `role="progressbar" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="100"`,
    `aria-label="${label}"`,
    size && `data-size="${size}"`,
    Number(w) > Number(h) * 1.3 && "data-wide",
    (theme || value !== undefined) &&
      `style="${colours}${value === undefined ? "" : `--l-value:${value / 100}`}"`,
  ];
  return `<span class="pd-loader" ${more.filter(Boolean).join(" ")}>${style}${svg}</span>`;
}
/** The HTML of a part as it works in a page. */
export const whole = (part: string) =>
  snippet(part, "html")
    .replace("%DRAWING%", () => readFileSync(join(DIST, "drawings/rack.svg"), "utf8").trim())
    .replace(
      "%LOADER%",
      () =>
        `<div class="pd-actions">\n${[loader("ring"), loader("flange", { theme: true, size: "lg" }), loader("bar", { value: 40, label: "Loading truck 2" })].join("\n")}\n</div>`,
    );
/** The same to copy: a drawing of forty lines stands in its file. */
export const toCopy = (part: string) =>
  snippet(part, "html")
    .replace(
      "%DRAWING%",
      "<!-- Paste paradise/drawings/rack.svg here: it takes the colours of the theme. -->",
    )
    .replace(
      "%LOADER%",
      `<!-- Paste what is in paradise/loaders/ring.html into this box. -->
<span class="pd-loader" role="status" aria-label="Loading">
</span>`,
    );
