// loading.ts [check]: writes the loading screens in loading/screens.ts as HTML for the page and as React components, into
// registry/paradise/blocks. `check` only compares, and fails when a file is old.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { BASE, LOADING, type LoadingScreen } from "../loading/screens.ts";

const ROOT = resolve(import.meta.dirname, "..");
const pascal = (s: string) => s.replace(/(^|-)(\w)/g, (_, _d, c: string) => c.toUpperCase());
const LOGO = `<svg viewBox="0 0 56 56" aria-hidden="true"><rect width="56" height="56" rx="14" fill="var(--p-primary)"/><path d="M14 17h28M14 28h20M14 39h12" fill="none" stroke="var(--p-primary-foreground)" stroke-width="5.5" stroke-linecap="round"/></svg>`;
const NAME = "Your app";
/** Every element on a line of its own. */
const lines = (html: string, pad: string) => html.replaceAll("><", `>\n${pad}<`);

function html(s: LoadingScreen) {
  const body = s.body
    .replace("%LOGO%", `<!-- Your logo --> ${LOGO}`)
    .replace("%NAME%", NAME)
    .replace("%LABEL%", "Loading");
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
function react(s: LoadingScreen) {
  const name = pascal(s.id);
  const body = lines(
    s.body
      .replace("%LOGO%", "{logo}")
      .replace("%NAME%", "{name}")
      .replace("%LABEL%", "{label}")
      .replaceAll(' class="', ' className="')
      .replaceAll(/ style="([^"]+)"/g, (_, t: string) => ` ${styles(t)}`)
      .replaceAll(/<(b|i|span)([^>]*)><\/\1>/g, "<$1$2 />"),
    "      ",
  );
  const props: [string, string, string, string][] = [
    ...(s.logo
      ? ([
          ["logo", "React.ReactNode", "", "Your mark, 56 pixels high."],
          ["name", "string", "", "What the app is called."],
        ] as [string, string, string, string][])
      : []),
    ["label", "string", '"Loading"', "What is being done. A screen reader says it."],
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
  return `// Written by tools/loading.ts from loading/screens.ts.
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
const files = LOADING.flatMap((s) => [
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
console.log(`${files.length} files of ${LOADING.length} loading screens`);
