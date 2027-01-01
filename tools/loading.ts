// loading.ts [check]: writes the loading screens in loading/screens.ts, and those loading-kit.ts makes of src/loaders, as HTML for the page and as React components, into
// registry/paradise/blocks. `check` only compares, and fails when a file is old.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { dirname, join, resolve } from "node:path";
import { LOADING_NAMES, type LoadingName } from "../loading/names.ts";
import { BASE, LOADING, type LoadingScreen } from "../loading/screens.ts";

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
const { NEUTRAL, SHAPE } = (await import("./loading-kit.ts")) as typeof import("./loading-kit.ts");
const { jsx } =
  (await import("../../src/loaders/react.ts")) as typeof import("../../src/loaders/react.ts");
type Screen = LoadingName & LoadingScreen;
const SCREENS: readonly Screen[] = [...LOADING, ...NEUTRAL].map((s) => ({
  ...LOADING_NAMES.find((n) => n.id === s.id)!,
  ...s,
}));
const STEPS = ["Signing you in", "Fetching your work", "Opening the page"];
const ROOT = resolve(import.meta.dirname, "..");
const pascal = (s: string) => s.replace(/(^|-)(\w)/g, (_, _d, c: string) => c.toUpperCase());
const LOGO = `<svg viewBox="0 0 56 56" aria-hidden="true"><rect width="56" height="56" rx="14" fill="var(--p-primary)"/><path d="M14 17h28M14 28h20M14 39h12" fill="none" stroke="var(--p-primary-foreground)" stroke-width="5.5" stroke-linecap="round"/></svg>`;
const NAME = "Your app";
/** Every element on a line of its own, and nothing in those that are empty: a number and its % must not come apart. */
const lines = (html: string, pad: string) =>
  html.replaceAll("><", `>\n${pad}<`).replaceAll(/(<(\w+)[^>]*>)\n\s*<\/\2>/g, "$1</$2>");

function html(s: Screen) {
  const body = s.body
    .replaceAll("%LOGO%", `<!-- Your logo --> ${LOGO}`)
    .replaceAll("%NAME%", NAME)
    .replaceAll("%PICTURE%", "<!-- Your picture, at most 160 pixels high -->")
    .replaceAll("%OUTLINE%", SHAPE)
    .replaceAll(/%STEP(\d)%/g, (_, n: string) => STEPS[+n - 1] ?? "")
    .replaceAll("%LABEL%", s.label ?? "Loading");
  return `<!-- ${s.title}, Paradise UI. Put it first in <body>. When the app has drawn its first page, call loadingDone() from
     lib/loading.ts, or without a build: document.getElementById("pd-loading").dataset.done = "".${
       s.value
         ? `
     To show how far it is: loadingAt(40, "Fetching orders").`
         : ""
     } -->
<style>
${BASE}
${s.css}
</style>
<div id="pd-loading" class="pd-loading pd-${s.id}" role="status">
  ${lines(body, "  ")}
</div>
`;
}
/** `style="width:46%;flex:none"` as an object. */
const styles = (text: string) =>
  `style={{ ${text
    .split(";")
    .map((one) => {
      const at = one.indexOf(":");
      const key = one.slice(0, at).replaceAll(/-(\w)/g, (_, c: string) => c.toUpperCase());
      return `${key}: ${JSON.stringify(one.slice(at + 1))}`;
    })
    .join(", ")} }}`;
const rows = (
  there: boolean | undefined,
  ...row: [string, string, string, string]
): [string, string, string, string][] => (there ? [row] : []);
function react(s: Screen) {
  const name = pascal(s.id);
  const body = lines(
    jsx(s.body)
      .replaceAll("%LOGO%", "{logo}")
      .replaceAll("%NAME%", "{name}")
      .replaceAll("%PICTURE%", "{picture}")
      .replaceAll('"%OUTLINE%"', "{outline}")
      .replaceAll(/%STEP(\d)%/g, (_, n: string) => `{steps[${+n - 1}]}`)
      .replaceAll("%LABEL%", "{label}")
      .replaceAll(/ style="([^"]+)"/g, (_, t: string) => ` ${styles(t)}`)
      .replaceAll(/<(b|i|span)([^>]*)><\/\1>/g, "<$1$2 />"),
    "      ",
  );
  const props: [string, string, string, string][] = [
    ...rows(s.logo, "logo", "React.ReactNode", "", "Your logo. It takes the height of its place."),
    ...rows(
      s.own === "outline",
      "outline",
      "string",
      JSON.stringify(SHAPE),
      "The outline of your logo as SVG path data, in a square of 160 about 0, 0.",
    ),
    ...rows(s.own === "picture", "picture", "React.ReactNode", "", "At most 160 pixels high."),
    ...rows(s.name, "name", "string", "", "What the app is called."),
    ...rows(
      s.own === "steps",
      "steps",
      "readonly [string, string, string]",
      JSON.stringify(STEPS),
      "What is done on the way, at 36, 58 and 80 of 100.",
    ),
    [
      "label",
      "string",
      JSON.stringify(s.label ?? "Loading"),
      "What is being done. A screen reader says it.",
    ],
    ...(s.value
      ? ([["value", "number", "", "How far it is, 0 to 100. Leave it out while nobody knows."]] as [
          string,
          string,
          string,
          string,
        ][])
      : []),
    ["done", "boolean", "", "The app is ready: the screen fades into it and lets clicks through."],
  ];
  return `// Written by tools/loading.ts from loading/screens.ts and src/loaders.
import { cn } from "cn";
import type * as React from "react";

const CSS = \`
${BASE}
${s.css}
\`;
/**
 * ${s.about}
 * Drawn by a server, it is there before any script has loaded: \`loadingDone()\` from lib/loading.ts takes it away.
 */
export function ${name}({
${props.map(([n, , d]) => `  ${n}${d ? ` = ${d}` : ""},`).join("\n")}
  className,
  style,
}: {
${props.map(([n, t, , note]) => `  /** ${note} */\n  ${n}?: ${t};`).join("\n")}
  className?: string;
  /** For a part of the page: \`{ position: "absolute" }\` in a parent that is relative. */
  style?: React.CSSProperties;
}) {
  return (
    <div
      id="pd-loading"
      className={cn("pd-loading pd-${s.id}", className)}
      role={done ? undefined : "status"}
      aria-hidden={done || undefined}
      data-done={done ? "" : undefined}${s.value ? "\n      data-value={value}" : ""}
      style={${s.value ? '{ "--p-value": value === undefined ? undefined : Math.round(value), ...style } as React.CSSProperties' : "style"}}
      suppressHydrationWarning
    >
      <style href="pd-${s.id}" precedence="paradise">
        {CSS}
      </style>
      ${body}
    </div>
  );
}
`;
}
const files = SCREENS.flatMap((s) => [
  [`registry/paradise/blocks/${s.id}/${s.id}.html`, html(s)] as const,
  [`registry/paradise/blocks/${s.id}/${s.id}.tsx`, react(s)] as const,
]);
if (process.argv[2] === "check") {
  const old = files.filter(([f, text]) => {
    try {
      return readFileSync(join(ROOT, f), "utf8") !== text;
    } catch {
      return true;
    }
  });
  if (old.length) {
    console.error(`Run node tools/loading.ts. Old: ${old.map(([f]) => f).join(", ")}`);
    process.exit(1);
  }
} else
  for (const [f, text] of files) {
    mkdirSync(dirname(join(ROOT, f)), { recursive: true });
    writeFileSync(join(ROOT, f), text);
  }
console.log(`${files.length} files of ${SCREENS.length} loading screens`);
