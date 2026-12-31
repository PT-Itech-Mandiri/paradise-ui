// registry.ts [check]: reads registry/paradise and themes, writes registry.json, lib/paradise-themes.css and, with shadcn's own
// builder, dist/r/*.json. `check` reads the built files back and holds them against shadcn's schema.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { Ajv } from "ajv";
import { ADDRESS, ITEM_URL, NAMESPACE } from "../address.ts";
import { ITEMS } from "../docs/items.ts";
import { ACCENT_IDS, accentColours, STYLE_IDS } from "../themes/colours.ts";
import {
  coreVars,
  FONT_PACKAGES,
  FONT_VARS,
  foundationCss,
  tailwindCss,
  tokensCss,
  OWN_COLOURS,
  scaleNames,
  styleVars,
  switchCss,
} from "../themes/css.ts";
import { themeVars, typeUtilities } from "../themes/foundations.ts";
import { DENSITY, DENSITY_IDS, STYLES } from "../themes/shape.ts";
import { gloss } from "./gloss.ts";

const ROOT = resolve(import.meta.dirname, "..");
const SRC = "registry/paradise";
const OUT = resolve(ROOT, process.env.PARADISE_OUT ?? "dist/r");
type File = { path: string; type: string; target?: string };
type Item = {
  name: string;
  type: string;
  title: string;
  description: string;
  categories?: string[];
  dependencies?: string[];
  registryDependencies?: string[];
  files?: File[];
  [more: string]: unknown;
};
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");
const pkg = JSON.parse(read("package.json")) as { dependencies: Record<string, string> };
const own = (name: string) => `${NAMESPACE}/${name}`;
const IMPORT = /(?:from|import)\s+"([^"]+)"/g;

/** Which npm packages and which of our own items the files import. Nothing is listed by hand, so nothing is forgotten. */
function needs(name: string, paths: string[]) {
  const npm = new Set<string>();
  const items = new Set<string>(["core"]);
  for (const path of paths)
    for (const [, from = ""] of read(path).matchAll(IMPORT)) {
      const mine = /^@\/registry\/paradise\/(ui|lib|hooks|components)\/([\w-]+)/.exec(from);
      if (mine) items.add(mine[2] === "look" ? "core" : (mine[2] ?? ""));
      else if (!from.startsWith(".") && !/^react(-dom)?(\/|$)/.test(from)) {
        const id = from
          .split("/")
          .slice(0, from.startsWith("@") ? 2 : 1)
          .join("/");
        const range = pkg.dependencies[id];
        if (!range) throw new Error(`${path} imports ${id}, which package.json does not have`);
        npm.add(`${id}@${range}`);
      }
    }
  items.delete(name);
  return { dependencies: [...npm].sort(), registryDependencies: [...items].sort().map(own) };
}
const about = (name: string) => {
  const a = ITEMS[name];
  if (!a) throw new Error(`docs/items.ts says nothing about ${name}`);
  return { title: a.title, description: a.about, categories: [a.group] };
};
const KIND = {
  ui: "registry:ui",
  lib: "registry:lib",
  hooks: "registry:hook",
  components: "registry:component",
} as const;
function parts(dir: keyof typeof KIND): Item[] {
  return readdirSync(join(ROOT, SRC, dir))
    .filter((f) => /\.tsx?$/.test(f) && f !== "look.ts")
    .sort()
    .map((f) => {
      const name = f.replace(/\.tsx?$/, "");
      const path = `${SRC}/${dir}/${f}`;
      return {
        name,
        type: KIND[dir],
        ...about(name),
        ...needs(name, [path]),
        files: [{ path, type: KIND[dir] }],
      };
    });
}
function blocks(): Item[] {
  return readdirSync(join(ROOT, SRC, "blocks"))
    .sort()
    .map((name) => {
      const files = readdirSync(join(ROOT, SRC, "blocks", name))
        .sort()
        .map((f) => ({
          path: `${SRC}/blocks/${name}/${f}`,
          type: f.endsWith(".html") ? "registry:file" : "registry:component",
          target: `@components/${name}/${f}`,
        }));
      const uses = needs(
        name,
        files.map((f) => f.path),
      );
      // A loading screen is worked by functions that its own file only speaks of.
      if (files.some((f) => read(f.path).includes("lib/loading.ts")))
        uses.registryDependencies.push(own("loading"));
      return { name, type: "registry:block", ...about(name), ...uses, files };
    });
}
/** All of them under the SIL Open Font License, from npm. A set of files of our own comes in the same way. */
const font = (name: string, family: string, use: "sans" | "mono" | "heading" | "serif"): Item => ({
  name,
  type: "registry:font",
  ...about(name),
  meta: { license: "OFL-1.1" },
  font: {
    family: `'${family} Variable', ${{ sans: "sans-serif", heading: "sans-serif", mono: "monospace", serif: "serif" }[use]}`,
    provider: "google",
    import: family.replaceAll(" ", "_"),
    variable: `--font-${use}`,
    subsets: ["latin"],
    dependency: `@fontsource-variable/${family.toLowerCase().replaceAll(" ", "-")}`,
  },
});
const core = coreVars();
const vars = (all: Record<string, string>) =>
  Object.fromEntries(Object.entries(all).map(([k, v]) => [`--${k}`, v]));
const colourNames = Object.fromEntries(OWN_COLOURS.map((c) => [`color-${c}`, `var(--${c})`]));
const LICENCE = `${SRC}/assets/fonts-licence.txt`;
const themes: Item[] = [
  {
    name: "core",
    type: "registry:lib",
    ...about("core"),
    files: [{ path: `${SRC}/lib/look.ts`, type: "registry:lib" }],
    // The values lie in a layer, so whatever a project or a style writes in `:root` wins, in any order of installing.
    cssVars: { theme: { ...colourNames, ...FONT_VARS } },
    css: {
      "@layer base": { ":where(:root)": vars(core.light), ":where(.dark)": vars(core.dark) },
      "@keyframes paradise-slide": { from: { translate: "-110%" }, to: { translate: "330%" } },
    },
  },
  font("font", "Plus Jakarta Sans", "sans"),
  font("font-mono", "Geist Mono", "mono"),
  font("font-heading", "Archivo", "heading"),
  font("font-serif", "Newsreader", "serif"),
  {
    name: "fonts",
    type: "registry:item",
    ...about("fonts"),
    registryDependencies: ["font", "font-heading", "font-mono", "font-serif"].map(own),
    files: [{ path: LICENCE, type: "registry:file", target: "public/licences/fonts.txt" }],
  },
  {
    name: "colours",
    type: "registry:item",
    ...about("colours"),
    cssVars: { theme: scaleNames() },
  },
  {
    name: "sizes",
    type: "registry:item",
    ...about("sizes"),
    registryDependencies: [own("core")],
    cssVars: { theme: themeVars() },
    css: typeUtilities(),
  },
  {
    name: "foundations",
    type: "registry:item",
    ...about("foundations"),
    registryDependencies: ["core", "fonts", "colours", "sizes"].map(own),
  },
  font("font-geist", "Geist", "sans"),
  font("font-bricolage", "Bricolage Grotesque", "heading"),
  ...STYLE_IDS.flatMap((id): Item[] => {
    const text = { title: STYLES[id].name, description: STYLES[id].about, categories: ["themes"] };
    const { radius = "", ...light } = styleVars(id, "light");
    return [
      {
        name: id,
        type: "registry:theme",
        ...text,
        registryDependencies: [own("core")],
        cssVars: { theme: colourNames, light: { radius, ...light }, dark: styleVars(id, "dark") },
      },
      {
        name: `start-${id}`,
        type: "registry:base",
        ...text,
        title: `${STYLES[id].name}, for a new project`,
        // base-nova stays the name of the style, so that shadcn's own items keep installing too.
        config: {
          style: "base-nova",
          iconLibrary: "tabler",
          registries: { [NAMESPACE]: ITEM_URL },
        },
        dependencies: [
          `@base-ui/react@${pkg.dependencies["@base-ui/react"]}`,
          `@tabler/icons-react@${pkg.dependencies["@tabler/icons-react"]}`,
        ],
        registryDependencies: [
          "utils",
          `${ADDRESS}/r/core.json`,
          `${ADDRESS}/r/foundations.json`,
          `${ADDRESS}/r/${id}.json`,
        ],
      },
    ];
  }),
  ...ACCENT_IDS.map((id): Item => ({
    name: `accent-${id}`,
    type: "registry:theme",
    title: `Accent ${id}`,
    description: `The one lead colour in ${id}, light and dark.`,
    categories: ["themes"],
    cssVars: { light: accentColours(id, "light"), dark: accentColours(id, "dark") },
  })),
  ...DENSITY_IDS.map((id): Item => ({
    name: `density-${id}`,
    type: "registry:theme",
    title: `Density ${id}`,
    description: `Heights and room of the ${id} size.`,
    categories: ["themes"],
    cssVars: { light: { ...DENSITY[id] } },
  })),
  {
    name: "theme-switch",
    type: "registry:component",
    ...about("theme-switch"),
    registryDependencies: [own("core")],
    files: [
      {
        path: `${SRC}/lib/theme-switch.tsx`,
        type: "registry:component",
        target: "@components/theme-switch.tsx",
      },
      {
        path: `${SRC}/lib/paradise-themes.css`,
        type: "registry:file",
        target: "@components/paradise-themes.css",
      },
    ],
  },
];
const all = [
  ...themes,
  ...parts("ui"),
  ...parts("hooks"),
  ...parts("components"),
  ...parts("lib").filter((i) => i.name !== "theme-switch"),
  ...blocks(),
];

if (process.argv[2] === "check") {
  const ajv = new Ajv({ strict: false });
  const item = JSON.parse(read("tools/schema/registry-item.json"));
  // Draft 7 under another address: ajv knows it by http.
  delete item.$schema;
  const list = JSON.parse(read("tools/schema/registry.json"));
  delete list.$schema;
  ajv.addSchema(item, "https://ui.shadcn.com/schema/registry-item.json");
  const okItem = ajv.compile(item);
  const okList = ajv.compile(list);
  // The command, its prompts and the lists for agents lie beside the parts; tools/cli.ts writes them.
  const built = new Set(readdirSync(OUT).filter((f) => f.endsWith(".json") && f !== "cli.json"));
  const wrong: string[] = [];
  for (const f of built) {
    const data = JSON.parse(readFileSync(join(OUT, f), "utf8"));
    const ok = f === "registry.json" ? okList : okItem;
    if (!ok(data)) wrong.push(`${f}: ${ajv.errorsText(ok.errors)}`);
    for (const d of (data.registryDependencies ?? []) as string[]) {
      const name = d.startsWith(NAMESPACE)
        ? d.slice(NAMESPACE.length + 1)
        : d.startsWith(ADDRESS)
          ? d.slice(ADDRESS.length + 3, -5)
          : "";
      if (name && !built.has(`${name}.json`)) wrong.push(`${f} needs ${d}, which is not there`);
    }
    for (const x of (data.files ?? []) as { path: string; content?: string }[])
      if (!x.content) wrong.push(`${f}: ${x.path} is empty`);
  }
  for (const i of all) if (!built.has(`${i.name}.json`)) wrong.push(`${i.name} was not built`);
  console.log(
    wrong.length
      ? wrong.join("\n")
      : `${built.size} files in ${OUT}, all hold against shadcn's schema`,
  );
  process.exit(wrong.length ? 1 : 0);
}
// Matte only: a white light on a cap stops the build.
const shiny = [
  ...new Set(
    all.flatMap((i) => (i.files ?? []).map((f) => f.path)).filter((p) => /\.tsx?$/.test(p)),
  ),
].flatMap((p) => gloss(read(p)).map((g) => `${p}: ${g}`));
for (const i of all)
  for (const g of gloss(JSON.stringify([i.cssVars, i.css]))) shiny.push(`${i.name}: ${g}`);
if (shiny.length) throw new Error(`No gloss in Paradise UI:\n${shiny.join("\n")}`);
writeFileSync(join(ROOT, SRC, "lib/paradise-themes.css"), switchCss());
writeFileSync(join(ROOT, SRC, "lib/paradise-foundations.css"), foundationCss());
// Who sends a font along sends its licence along. The text is the same for all four; who made it is not.
const licences = FONT_PACKAGES.map((p) => read(`node_modules/${p}/LICENSE`).trim());
mkdirSync(join(ROOT, SRC, "assets"), { recursive: true });
writeFileSync(
  join(ROOT, LICENCE),
  `${licences.map((l) => l.split("\n")[0]).join("\n")}\n${licences[0]?.split("\n").slice(1).join("\n")}\n`,
);
writeFileSync(
  join(ROOT, "registry.json"),
  `${JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry.json", name: "paradise", homepage: `${ADDRESS}/ui/`, items: all }, null, 2)}\n`,
);
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
execFileSync("node_modules/.bin/shadcn", ["build", "registry.json", "--output", OUT], {
  cwd: ROOT,
  stdio: "inherit",
});
// The values as files, for projects that install nothing.
mkdirSync(join(OUT, "tokens"), { recursive: true });
copyFileSync(join(ROOT, "tokens/paradise.tokens.json"), join(OUT, "tokens/paradise.tokens.json"));
writeFileSync(join(OUT, "tokens/paradise.css"), tokensCss());
writeFileSync(join(OUT, "tokens/tailwind.css"), tailwindCss());
