import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { themeCss } from "./css.ts";
import { type Data, type Look, Stop } from "./data.ts";
import { closure } from "./parts.ts";
import { quiet } from "./project.ts";
import { runner } from "./prompts.ts";

/** The parts of the example. The rest comes with `add`. */
const PARTS = [
  "theme-switch",
  "sidebar",
  "top-bar",
  "button",
  "icon-button",
  "badge",
  "card",
  "data-table",
  "dialog",
  "empty",
  "field",
  "form",
  "input",
  "input-group",
  "number-field",
  "segmented-control",
  "select",
  "toast",
  "tooltip",
];
export const NEXT = (
  address: string,
) => `"new" makes a Vite app. For Next.js let its own command make the app, then put Paradise UI in:

  npx create-next-app@latest my-app --typescript --tailwind --app --src-dir --import-alias "@/*"
  cd my-app
  ${runner(address)} init --yes
  ${runner(address)} add button dialog data-table`;

/** Every file of a new app, before anything is written. */
export function app(data: Data, name: string, look: Look): Map<string, string> {
  const out = new Map<string, string>();
  const from = new URL("./template/", import.meta.url);
  const v = data.versions;
  const names = closure(data, PARTS);
  const npm: Record<string, string> = {
    react: v.react ?? "",
    "react-dom": v["react-dom"] ?? "",
    ...data.fonts,
  };
  for (const n of names) {
    const part = data.parts[n];
    for (const d of part?.npm ?? [])
      npm[d.slice(0, d.lastIndexOf("@"))] = d.slice(d.lastIndexOf("@") + 1);
    for (const f of part?.files ?? [])
      out.set(
        `src/${f.to.replace(/^ui\//, "components/ui/")}`,
        f.text
          .replace(/^"use client";\n/, "")
          .replaceAll("@/registry/paradise/lib/theme-switch", "@/components/theme-switch")
          .replaceAll("@/registry/paradise/ui/", "@/components/ui/")
          .replaceAll("@/registry/paradise/", "@/"),
      );
  }
  const words: Record<string, string> = {
    name,
    title: name.replaceAll(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase()),
    style: look.style,
    accent: look.accent,
    density: look.density ? `"${look.density}"` : "null",
    densityAttr: look.density ? ` data-density="${look.density}"` : "",
    mode: look.mode,
    dark: look.mode === "dark" ? ' class="dark"' : "",
    run: runner(data.address),
    styles: data.styles
      .map((s) => `  { value: "${s.id}", label: "${s.name}", note: ${JSON.stringify(s.about)} },`)
      .join("\n"),
    accents: data.accents
      .map((a) => `  { value: "${a.id}", label: "${a.id.replace(/^./, (c) => c.toUpperCase())}" },`)
      .join("\n"),
    densities: data.densities
      .map((a) => `  { value: "${a.id}", label: "${a.id.replace(/^./, (c) => c.toUpperCase())}" },`)
      .join("\n"),
  };
  const walk = (dir: string) => {
    for (const f of readdirSync(new URL(dir, from), { withFileTypes: true })) {
      if (f.isDirectory()) walk(`${dir}${f.name}/`);
      else
        out.set(
          // npm leaves files with these names out of a package, and tools of this repo would read them.
          `${dir}${f.name}`.replace(/(^|\/)_/, "$1.").replace(/\.txt$/, ""),
          readFileSync(new URL(dir + f.name, from), "utf8").replaceAll(
            /\{\{(\w+)\}\}/g,
            (all, k: string) => words[k] ?? all,
          ),
        );
    }
  };
  walk("./");
  const clean = new Map([...out].map(([k, t]) => [k.replace(/^\.\//, ""), t]));
  clean.set("src/paradise.css", themeCss(data, look));
  clean.set(
    "package.json",
    `${JSON.stringify(
      {
        name,
        version: "0.0.0",
        private: true,
        type: "module",
        scripts: { dev: "vite", build: "tsc && vite build", types: "tsc", preview: "vite preview" },
        dependencies: Object.fromEntries(Object.entries(npm).sort(([a], [b]) => (a < b ? -1 : 1))),
        devDependencies: Object.fromEntries(
          [
            "@tailwindcss/vite",
            "@types/node",
            "@types/react",
            "@types/react-dom",
            "@vitejs/plugin-react",
            "tailwindcss",
            "typescript",
            "vite",
          ].map((d) => [d, v[d] ?? "latest"]),
        ),
      },
      null,
      2,
    )}\n`,
  );
  clean.set(
    "components.json",
    `${JSON.stringify(
      {
        $schema: "https://ui.shadcn.com/schema.json",
        style: "base-nova",
        rsc: false,
        tsx: true,
        tailwind: {
          config: "",
          css: "src/index.css",
          baseColor: "neutral",
          cssVariables: true,
          prefix: "",
        },
        iconLibrary: "tabler",
        aliases: {
          components: "@/components",
          utils: "cn",
          ui: "@/components/ui",
          lib: "@/lib",
          hooks: "@/hooks",
        },
        registries: { [data.namespace]: data.itemUrl },
      },
      null,
      2,
    )}\n`,
  );
  return clean;
}
export function create(data: Data, to: string, look: Look) {
  const root = resolve(to);
  const name = basename(root)
    .toLowerCase()
    .replaceAll(/[^a-z0-9._-]+/g, "-")
    .replace(/^[._-]+/, "");
  if (!name) throw new Stop("The folder needs a name with letters in it.");
  if (existsSync(root) && readdirSync(root).some((f) => f !== ".git"))
    throw new Stop(
      `${root} is not empty. Take another name, or use "init" for a project that is there. Nothing was changed.`,
    );
  const all = app(data, name, look);
  for (const [f, t] of all) {
    mkdirSync(dirname(join(root, f)), { recursive: true });
    writeFileSync(join(root, f), t);
  }
  if (quiet(root, "rev-parse", "--is-inside-work-tree") !== "true") quiet(root, "init", "-q");
  return { root, name, files: all.size };
}
