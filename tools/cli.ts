// cli.ts: builds the command `paradise-ui` as a tarball beside the registry, the prompts and the lists for agents.
// Run tools/registry.ts first: the parts and what they need come from its registry.json.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire, stripTypeScriptTypes } from "node:module";
import { join, resolve } from "node:path";
import { ADDRESS, ITEM_URL, NAMESPACE } from "../address.ts";
import type { Data, Part } from "../cli/data.ts";
import { FIRST } from "../cli/data.ts";
import { scan, shape } from "../cli/scan.ts";
import { PROMPTS, promptFor, wordsFor } from "../cli/prompts.ts";
import { llms, llmsFull } from "../cli/llms.ts";
import { GROUPS, ITEMS } from "../docs/items.ts";
import { PART_IDS } from "../docs/words.ts";
import { ACCENT_IDS, accentColours, STYLE_IDS } from "../themes/colours.ts";
import {
  CORE_CSS,
  FACES,
  FONT_PACKAGES,
  OWN_COLOURS,
  ruleCss,
  scaleNames,
  styleVars,
} from "../themes/css.ts";
import { themeVars, typeUtilities } from "../themes/foundations.ts";
import { DENSITY, DENSITY_IDS, STYLE_DENSITY, STYLES } from "../themes/shape.ts";
import { nativeData } from "./native.ts";

const ROOT = resolve(import.meta.dirname, "..");
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");
const pkg = JSON.parse(read("package.json")) as {
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
};
type Item = {
  name: string;
  type: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files?: { path: string; type: string; target?: string }[];
  font?: { dependency?: string };
};
/** The names shadcn's own theme gives to Tailwind. */
const SHADCN_COLOURS =
  "background foreground card card-foreground popover popover-foreground primary primary-foreground secondary secondary-foreground muted muted-foreground accent accent-foreground destructive border input ring sidebar sidebar-foreground sidebar-primary sidebar-primary-foreground sidebar-accent sidebar-accent-foreground sidebar-border sidebar-ring chart-1 chart-2 chart-3 chart-4 chart-5".split(
    " ",
  );
const strip = <T extends Record<string, string>>(v: T) => ({ ...v }) as Record<string, string>;

export function data(): Data {
  const items = (JSON.parse(read("registry.json")) as { items: Item[] }).items;
  const parts: Record<string, Part> = {};
  // In the order of the showcase, where the parts used most stand first.
  for (const id of PART_IDS) {
    const doc = ITEMS[id];
    const i = items.find((x) => x.name === id);
    if (!doc || !i) throw new Error(`registry.json has no ${id}. Run tools/registry.ts first.`);
    const files = (i.files ?? []).map((f) => ({
      to: f.target
        ? f.target.replace("@components/", "components/")
        : f.path.replace("registry/paradise/", "").replace(/^blocks\//, "components/"),
      text: read(f.path),
    }));
    const facts = files
      .filter((f) => /\.tsx?$/.test(f.to) && /^(ui|hooks|lib)\//.test(f.to))
      .map((f) => shape(scan(f.to, f.text)));
    parts[i.name] = {
      title: doc.title,
      about: doc.about,
      group: doc.group,
      npm: [
        ...(i.dependencies ?? []),
        ...[i.font?.dependency ?? []].flat().map((f) => `${f}@${pkg.dependencies[f] ?? "latest"}`),
      ],
      needs: (i.registryDependencies ?? []).map((d) => d.replace(`${NAMESPACE}/`, "")),
      files,
      exports: facts.flatMap((f) => f.exports),
      choices: Object.assign({}, ...facts.map((f) => f.choices)) as Record<string, string[]>,
      props: doc.props,
      base: doc.base,
    };
  }
  const colours =
    (createRequire(import.meta.url)("tailwindcss/colors") as {
      default?: Record<string, unknown>;
    }) ?? {};
  const palette: Record<string, string> = { white: "#ffffff", black: "#000000" };
  for (const [name, steps] of Object.entries(
    (colours.default ?? colours) as Record<string, unknown>,
  ))
    if (steps && typeof steps === "object")
      for (const [n, v] of Object.entries(steps)) palette[`${name}-${n}`] = String(v);
  const own: Omit<Data, "hash"> = {
    version: (JSON.parse(read("cli/package.json")) as { version: string }).version,
    address: ADDRESS,
    itemUrl: ITEM_URL,
    namespace: NAMESPACE,
    groups: GROUPS,
    styles: STYLE_IDS.map((id) => ({
      id,
      ...STYLES[id],
      density: STYLE_DENSITY[id],
      light: styleVars(id, "light"),
      dark: styleVars(id, "dark"),
    })),
    accents: ACCENT_IDS.map((id) => ({
      id,
      light: accentColours(id, "light"),
      dark: accentColours(id, "dark"),
    })),
    densities: DENSITY_IDS.map((id) => ({ id, vars: strip(DENSITY[id]) })),
    theme: {
      ...FACES,
      ...themeVars(),
      ...scaleNames(),
      ...Object.fromEntries(
        [...SHADCN_COLOURS, ...OWN_COLOURS].map((c) => [`color-${c}`, `var(--${c})`]),
      ),
      "radius-sm": "calc(var(--radius) * 0.6)",
      "radius-md": "calc(var(--radius) * 0.8)",
      "radius-lg": "var(--radius)",
      "radius-xl": "calc(var(--radius) * 1.4)",
      "radius-2xl": "calc(var(--radius) * 1.8)",
      "radius-3xl": "calc(var(--radius) * 2.2)",
      "radius-4xl": "calc(var(--radius) * 2.6)",
    },
    utilities: ruleCss(typeUtilities()),
    motion: ruleCss(CORE_CSS),
    fonts: Object.fromEntries(FONT_PACKAGES.map((f) => [f, pkg.dependencies[f] ?? "latest"])),
    versions: {
      ...pkg.dependencies,
      "@tailwindcss/vite": pkg.devDependencies["@tailwindcss/vite"] ?? "",
      tailwindcss: pkg.devDependencies.tailwindcss ?? "",
      typescript: pkg.devDependencies.typescript ?? "",
      "@types/node": pkg.devDependencies["@types/node"] ?? "",
      "@types/react": pkg.devDependencies["@types/react"] ?? "",
      "@types/react-dom": pkg.devDependencies["@types/react-dom"] ?? "",
      "@vitejs/plugin-react": pkg.devDependencies["@vitejs/plugin-react"] ?? "",
      vite: "^8.0.0",
    },
    palette,
    parts,
    examples: demos(),
  };
  const code = readdirSync(join(ROOT, "cli"), { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => join(f.parentPath, f.name))
    .sort()
    .map((f) => readFileSync(f, "utf8"));
  const hash = createHash("sha256")
    .update(JSON.stringify([own, code, nativeData()]))
    .digest("hex")
    .slice(0, 10);
  return { ...own, hash };
}
/** The package as a folder: our TypeScript without its types, because Node does not take types off inside node_modules. */
export function folder(to: string, all: Data) {
  rmSync(to, { recursive: true, force: true });
  mkdirSync(to, { recursive: true });
  // What a starter puts into an app lies in a folder `files` and goes along as it is.
  const walk = (dir: string) => {
    mkdirSync(join(to, dir), { recursive: true });
    for (const e of readdirSync(join(ROOT, "cli", dir), { withFileTypes: true })) {
      const f = join(dir, e.name);
      if (e.isDirectory() && e.name === "files")
        cpSync(join(ROOT, "cli", f), join(to, f), { recursive: true });
      else if (e.isDirectory()) walk(f);
      else if (f.endsWith(".ts"))
        writeFileSync(
          join(to, f.replace(/ts$/, "js")),
          stripTypeScriptTypes(read(`cli/${f}`)).replaceAll(
            /(from\s+"\.{1,2}\/[\w./-]+)\.ts"/g,
            '$1.js"',
          ),
        );
      else if (f !== "package.json") cpSync(join(ROOT, "cli", f), join(to, f));
    }
  };
  walk("");
  // The stylesheet for every starter without React. html/build.ts makes it; without it the command says so.
  if (existsSync(join(ROOT, "dist/html/paradise.css")))
    for (const f of ["paradise.css", "paradise.js", "fonts"])
      cpSync(join(ROOT, "dist/html", f), join(to, "plain", f), { recursive: true });
  const own = JSON.parse(read("cli/package.json")) as {
    version: string;
    dependencies: Record<string, string>;
  };
  for (const f of ["LICENSE", "THIRD-PARTY.txt"]) cpSync(join(ROOT, f), join(to, f));
  own.version = `${own.version}-${all.hash}`;
  own.dependencies = { "@babel/parser": pkg.devDependencies["@babel/parser"] ?? "" };
  writeFileSync(join(to, "package.json"), `${JSON.stringify(own, null, 2)}\n`);
  writeFileSync(join(to, "data.json"), JSON.stringify(all));
  writeFileSync(join(to, "native.json"), JSON.stringify(nativeData()));
}
const demos = () =>
  Object.fromEntries(
    readdirSync(join(ROOT, "docs/demos")).map((f) => [
      f.replace(/\.tsx$/, ""),
      read(`docs/demos/${f}`)
        .replaceAll(/@\/registry\/paradise\/(ui|components)\//g, "@/components/$1/")
        .replaceAll("@/components/components/", "@/components/")
        .replaceAll("@/registry/paradise/", "@/"),
    ]),
  );

if (process.argv[1] === import.meta.filename) {
  const OUT = resolve(ROOT, process.env.PARADISE_OUT ?? "dist/r");
  const BUILD = resolve(ROOT, ".build/paradise-ui");
  const all = data();
  folder(BUILD, all);
  mkdirSync(join(OUT, "prompts"), { recursive: true });
  execFileSync("npm", ["pack", "--silent", "--pack-destination", OUT], {
    cwd: BUILD,
    stdio: ["ignore", "ignore", "inherit"],
  });
  const made = readdirSync(OUT).find((f) => /^paradise-ui-.*\.tgz$/.test(f)) ?? "";
  // The short name for people, and one that changes with what is in it, for the package managers that keep what they once had.
  cpSync(join(OUT, made), join(OUT, "paradise-ui.tgz"));
  renameSync(join(OUT, made), join(OUT, `paradise-ui-${all.hash}.tgz`));
  writeFileSync(
    join(OUT, "cli.json"),
    JSON.stringify({ hash: all.hash, file: `${ADDRESS}/r/paradise-ui-${all.hash}.tgz` }),
  );
  const words = wordsFor(all);
  for (const k of PROMPTS)
    writeFileSync(join(OUT, "prompts", `${k}.md`), promptFor(k, words, FIRST));
  writeFileSync(join(OUT, "llms.txt"), llms(all));
  writeFileSync(join(OUT, "llms-full.txt"), llmsFull(all, all.examples));
  console.log(
    `paradise-ui ${all.hash}: ${Object.keys(all.parts).length} parts, ${all.styles.length} styles`,
  );
}
