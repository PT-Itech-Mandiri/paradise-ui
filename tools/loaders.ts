// loaders.ts [check]: writes registry/paradise/ui/loader-*.tsx and docs/loaders/*.html from the drawings in ../src/loaders, so a
// loader is drawn once for the brand site and for Paradise UI. `check` only compares, and fails when a file is old.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { join, resolve } from "node:path";
import type { Spinner } from "../../src/loaders/kit.ts";
import { LOADERS } from "../docs/loaders.ts";

const ROOT = resolve(import.meta.dirname, "..");
// The brand site leaves `.ts` out of its imports.
registerHooks({
  resolve(name, context, next) {
    try {
      return next(name, context);
    } catch (e) {
      if (!name.startsWith(".")) throw e;
      return next(`${name}.ts`, context);
    }
  },
});
const { SPINNERS } = (await import("../../src/loaders/spinners.ts")) as {
  SPINNERS: readonly Spinner[];
};
const { FORWARD } =
  (await import("../../src/loaders/forward.ts")) as typeof import("../../src/loaders/forward.ts");
const { markup, Sheet } =
  (await import("../../src/loaders/kit.ts")) as typeof import("../../src/loaders/kit.ts");
const { jsx } =
  (await import("../../src/loaders/react.ts")) as typeof import("../../src/loaders/react.ts");

/** The colours of the brand as names of the theme, so a loader follows the accent and the dark. */
const THEME: Record<string, string> = {
  "#ed1c24": "var(--primary)",
  "#f5c400": "var(--chart-4)",
  "#9aa0a8": "var(--muted-foreground)",
  "#3f74d8": "var(--info)",
  "#1fa3a0": "var(--success)",
};
const pascal = (s: string) => s.replace(/(^|-)(\w)/g, (_, _d, c: string) => c.toUpperCase());
const own = (s: string) => s.replaceAll("--pm-", "--l-");

function drawing(id: string) {
  // Some drawings go back at the end of their round; here those that only go on are used.
  const s = [...FORWARD, ...SPINNERS].find((one) => one.id === id);
  if (!s) throw new Error(`src/loaders has no spinner ${id}`);
  const root = `pd-loader-${id}`;
  const sheet = new Sheet(root, s.seconds);
  const body = own(markup(s.parts, sheet));
  const css = own(
    `${sheet.text()}${s.value ? `\n${s.value.replaceAll("&", `.${root}[data-value]`)}` : ""}`,
  );
  const tones = s.colours.map((c) => {
    const name = THEME[c];
    if (!name) throw new Error(`${id} has a colour the theme does not know: ${c}`);
    return name;
  });
  return { s, root, css, body, tones, box: (s.box ?? [-50, -50, 100, 100]).join(" ") };
}
const lines = (html: string, pad: string) => html.replaceAll("><", `>\n${pad}<`);
const FROM = "Drawn once, in src/loaders. Written by tools/loaders.ts.";

function part(id: string) {
  const d = drawing(id);
  const doc = LOADERS[id];
  // Two of a kind on a page each cut with their own shape: that of a hidden one cuts everything away.
  const cuts = d.body.includes("<clipPath");
  const drawn = lines(jsx(d.body), "      ")
    .replaceAll(new RegExp(`id="${d.root}-(c\\d+)"`, "g"), "id={`${own}-$1`}")
    .replaceAll(new RegExp(`"url\\(#${d.root}-(c\\d+)\\)"`, "g"), "{`url(#${own}-$1)`}");
  return `// ${FROM}
${cuts ? 'import * as React from "react";\n' : ""}import { Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const CSS = \`
${d.css}
\`;
/** ${doc?.about} */
export function Loader${pascal(id)}(props: ${doc?.value ? "LoaderProps" : 'Omit<LoaderProps, "value">'}) {
${cuts ? '  const own = `${React.useId().replaceAll(/\\W/g, "")}-loader`;\n' : ""}  return (
    <Loader
      name="${id}"
      css={CSS}
      box="${d.box}"
      ${doc?.wide ? "wide\n      " : ""}tones={${JSON.stringify(d.tones).replaceAll(",", ", ")}}
      {...props}
    >
      ${drawn}
    </Loader>
  );
}
`;
}
/** The same without React: works before any script has loaded. */
function html(id: string) {
  const d = drawing(id);
  const doc = LOADERS[id];
  const words = [
    "Colour: that of the text. Size: width and height. Speed: --l-speed, 2 is twice as fast.",
    ...(doc?.value
      ? ['To show how far it is: data-value and style="--l-value: .4", from 0 to 1.']
      : []),
    `In colours: style="${d.tones.map((t, i) => `--l-${i + 1}: ${t}`).join("; ")}".`,
  ];
  return `<!-- ${doc?.title}, Paradise UI. ${words.join("\n     ")} -->
<style>
${d.css}
@media (prefers-reduced-motion: reduce) {
  .${d.root}:not([data-value]) { animation: pd-loader-calm 3s ease-in-out infinite; }
}
@keyframes pd-loader-calm { 50% { opacity: 0.55; } }
</style>
<svg class="${d.root}" viewBox="${d.box}" width="${doc?.wide ? 112 : 40}" height="${doc?.wide ? 25 : 40}" fill="var(--l-1, currentColor)" role="img" aria-label="Loading">
  ${lines(d.body, "  ")}
</svg>
`;
}
const files = Object.keys(LOADERS).flatMap((id) => [
  [`registry/paradise/ui/loader-${id}.tsx`, part(id)] as const,
  [`docs/loaders/${id}.html`, html(id)] as const,
]);
if (process.argv[2] === "check") {
  const old = files.filter(([f, text]) => {
    try {
      return readFileSync(join(ROOT, f), "utf8") !== text;
    } catch {
      return true;
    }
  });
  const known = new Set<string>(files.map(([f]) => f));
  const lost = [
    ...readdirSync(join(ROOT, "registry/paradise/ui"))
      .filter((f) => f.startsWith("loader-"))
      .map((f) => `registry/paradise/ui/${f}`),
    ...readdirSync(join(ROOT, "docs/loaders")).map((f) => `docs/loaders/${f}`),
  ].filter((f) => !known.has(f));
  if (old.length || lost.length) {
    console.error(
      `Run node tools/loaders.ts. Old: ${old.map(([f]) => f).join(", ") || "none"}. Without a drawing: ${lost.join(", ") || "none"}`,
    );
    process.exit(1);
  }
} else {
  mkdirSync(join(ROOT, "docs/loaders"), { recursive: true });
  for (const [f, text] of files) writeFileSync(join(ROOT, f), text);
}
console.log(`${files.length} files of ${Object.keys(LOADERS).length} loaders`);
