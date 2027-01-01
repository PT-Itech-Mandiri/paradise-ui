import type { Data } from "./data.ts";
import { runner, styleWord } from "./prompts.ts";

const groups = (d: Data) =>
  Object.entries(d.groups)
    .map(
      ([g, label]) =>
        [label, Object.entries(d.parts).filter(([n, p]) => p.group === g && n !== "core")] as const,
    )
    .filter(([, all]) => all.length);
const facts = (d: Data) => `- Address: ${d.address}
- Command: \`${runner(d.address)} <new | init | add | audit | migrate | prompt | list | show>\`. \`vp\` is Vite+ (https://viteplus.dev). Without it, write \`${runner(d.address, "pnpm")}\`.
- Registry for shadcn: \`${d.namespace}\` = ${d.itemUrl}
- Styles: ${d.styles.map((s) => styleWord(d.styles, s.id)).join(", ")}. Accents: ${d.accents.map((a) => a.id).join(", ")}. Densities: ${d.densities.map((a) => a.id).join(", ")}.
- It needs React 19, Tailwind 4 and TypeScript. Built on Base UI, so parts take \`render\` and not \`asChild\`. Icons are @tabler/icons-react.`;
/** https://llmstxt.org */
export const llms = (d: Data) => `# Paradise UI

> React components on Base UI, styled with Tailwind 4 and copied into a project as source, the way of shadcn.

${facts(d)}

## Prompts

- [Start a new app](${d.address}/r/prompts/new.md)
- [Move an app to Paradise UI](${d.address}/r/prompts/migrate.md)
- [Audit an app](${d.address}/r/prompts/audit.md)

## Everything

- [All parts with props and examples](${d.address}/r/llms-full.txt)

${groups(d)
  .map(
    ([label, all]) =>
      `## ${label}\n\n${all.map(([n, p]) => `- [${p.title}](${d.address}/r/${n}.json): ${p.about}`).join("\n")}`,
  )
  .join("\n\n")}
`;
/** One part as an agent reads it. Also what `paradise-ui show` prints. */
export function about(d: Data, name: string, example?: string) {
  const p = d.parts[name];
  if (!p) return "";
  const at = p.files.map(
    (f) =>
      `@/${(f.to.startsWith("components/") ? f.to : f.to.replace(/^ui\//, "components/ui/")).replace(/\.tsx?$/, "")}`,
  );
  const rows = (p.props ?? []).map(
    ([n, type, without, note]) =>
      `- \`${n}\`${type ? `: ${type}` : ""}${without ? ` (without it: ${without})` : ""}${note ? `. ${note}` : ""}`,
  );
  return [
    `### ${p.title}`,
    "",
    p.about,
    "",
    `Part \`${name}\`, from \`${at[0] ?? ""}\`${p.exports.length ? `: ${p.exports.join(", ")}` : ""}`,
    ...(rows.length ? ["", ...rows] : []),
    ...(p.base
      ? ["", `Other props go through to Base UI: https://base-ui.com/react/components/${p.base}`]
      : []),
    ...(example ? ["", "```tsx", example.trim(), "```"] : []),
    "",
  ].join("\n");
}
export const llmsFull = (d: Data, examples: Record<string, string>) => `# Paradise UI, all parts

${facts(d)}

${groups(d)
  .map(([label, all]) => `## ${label}\n\n${all.map(([n]) => about(d, n, examples[n])).join("\n")}`)
  .join("\n")}`;
