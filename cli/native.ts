import { readFileSync } from "node:fs";
import { Stop } from "./data.ts";
import { json } from "./project.ts";
import { type Context, filesOf, textOf, wordsOf } from "./starter.ts";
import { DLX, EXEC, manager } from "./tools.ts";

/** What `tools/native.ts` packs beside the code: the parts for React Native, read from ui/native. */
export type NativeData = {
  /** The Expo SDK all of it was checked with. */
  sdk: number;
  groups: Record<string, string>;
  parts: Record<
    string,
    {
      title: string;
      about: string;
      group: string;
      props?: readonly (readonly [name: string, type: string, standard: string, note: string])[];
      differs: readonly string[];
      exports: string[];
    }
  >;
  /** By `ui/button.tsx`, `lib/theme.tsx` or `blocks/inbox/data.ts`. `uses` are others of these, `npm` packages as `name@range`. */
  files: Record<string, { text: string; uses: string[]; npm: string[] }>;
  examples: Record<string, string>;
  versions: Record<string, string>;
};
let read: NativeData | undefined;
export const loadNative = (): NativeData =>
  (read ??= JSON.parse(
    readFileSync(process.env.PARADISE_NATIVE ?? new URL("./native.json", import.meta.url), "utf8"),
  ) as NativeData);

/** Files by name, with everything they need. */
function filesFrom(d: NativeData, first: string[]) {
  const out = new Set<string>();
  const add = (f: string) => {
    if (out.has(f)) return;
    out.add(f);
    for (const u of d.files[f]?.uses ?? []) add(u);
  };
  first.forEach(add);
  return [...out].sort();
}
/** The same for parts by name. */
export function filesFor(d: NativeData, names: string[]): string[] {
  for (const n of names) {
    if (!d.parts[n]) {
      const near = Object.keys(d.parts).filter((k) => k.includes(n) || n.includes(k));
      throw new Stop(
        `There is no part "${n}" for React Native.${near.length ? ` Do you mean ${near.join(", ")}?` : ""} "paradise-ui list" shows them all.`,
      );
    }
  }
  return filesFrom(
    d,
    names.flatMap((n) =>
      d.files[`ui/${n}.tsx`]
        ? [`ui/${n}.tsx`]
        : Object.keys(d.files).filter((f) => f.startsWith(`blocks/${n}/`)),
    ),
  );
}
/** Where the parts go, from the alias `@/*` in tsconfig.json: `src/` in an app of Expo. */
function rootOf(c: Context): string | null {
  if (!c.has("tsconfig.json")) return null;
  const all = json(c.read("tsconfig.json")).compilerOptions as
    | { paths?: Record<string, string[]> }
    | undefined;
  const at = all?.paths?.["@/*"]?.[0];
  return at === undefined ? null : at.replace(/^\.\//, "").replace(/\*$/, "");
}
/** Puts the alias in, and TypeScript when there is none. */
function alias(c: Context): string {
  const there = rootOf(c);
  if (there !== null) return there;
  const dir = c.has("src") || !c.has("tsconfig.json") ? "src/" : "";
  const paths = { "@/*": [`./${dir}*`] };
  if (c.has("tsconfig.json")) {
    const o = json(c.read("tsconfig.json"));
    const own = (o.compilerOptions ?? {}) as { paths?: object };
    c.put(
      "tsconfig.json",
      `${JSON.stringify({ ...o, compilerOptions: { ...own, paths: { ...own.paths, ...paths } } }, null, 2)}\n`,
    );
    return dir;
  }
  c.put(
    "tsconfig.json",
    `${JSON.stringify({ extends: "expo/tsconfig.base", compilerOptions: { strict: true, paths }, include: ["**/*.ts", "**/*.tsx", ".expo/types/**/*.ts", "expo-env.d.ts"] }, null, 2)}\n`,
  );
  const d = loadNative();
  const pkg = JSON.parse(c.read("package.json")) as { devDependencies?: Record<string, string> };
  for (const n of ["@types/react", "typescript"])
    (pkg.devDependencies ??= {})[n] ??= d.versions[n] ?? "latest";
  c.put("package.json", `${JSON.stringify(pkg, null, 2)}\n`);
  return dir;
}
const fit = (text: string) =>
  text
    .replaceAll("@/registry/paradise/ui/", "@/components/ui/")
    .replaceAll("@/registry/paradise/lib/", "@/lib/")
    .replaceAll("@/registry/paradise/components/", "@/components/")
    .replaceAll("@/registry/paradise/blocks/", "@/components/");
/** A font or a picture goes in as it is. */
const putFitted = (c: Context, f: string, text: string | Uint8Array) =>
  c.put(f, typeof text === "string" ? fit(text) : text);
const bare = (s: string) => s.replaceAll(/\s+|[;()]|,(?=\s*[)}\]>])/g, "").replaceAll("'", '"');

/** Writes the files that are not there. One that somebody changed stays as it is. */
function put(c: Context, root: string, names: string[]) {
  const d = loadNative();
  const kept: string[] = [];
  const wrote: string[] = [];
  for (const f of names) {
    const file = d.files[f];
    if (!file) throw new Stop(`${f} is missing in this copy of paradise-ui.`);
    c.need(...file.npm);
    const to = root + f.replace(/^ui\//, "components/ui/").replace(/^blocks\//, "components/");
    const text = fit(file.text);
    if (!c.has(to)) {
      c.put(to, text);
      wrote.push(to);
    } else if (bare(c.read(to)) !== bare(text)) kept.push(to);
  }
  if (kept.length) {
    c.say(
      `NOT replaced, because they were changed here or come from an older version: ${kept.join(", ")}`,
    );
    c.say("To take ours of one of them, delete it and run this again");
    process.exitCode = 2;
  }
  return wrote;
}
const news = new WeakSet<Context>();
/** For `prepare`: the app is new and gets our frame, so nobody has to be told how to put the theme in. */
export const isNew = (c: Context) => void news.add(c);
/** Theme, fonts, the first look and the alias, for `new` and for `init`. Run twice it changes nothing. */
export function setupNative(c: Context): string {
  const d = loadNative();
  const pkg = JSON.parse(c.read("package.json")) as { dependencies?: Record<string, string> };
  const expo = pkg.dependencies?.expo;
  if (!expo)
    throw new Stop(
      `Paradise UI takes the fonts and what you feel in the hand from two modules of Expo, and this app has none yet. Put them in first, it stays a React Native app: ${DLX[c.pm]} install-expo-modules@latest. Nothing was changed.`,
    );
  const sdk = Number(/\d+/.exec(expo)?.[0] ?? d.sdk);
  if (sdk !== d.sdk)
    c.say(
      `This app has Expo SDK ${sdk}, and the parts were checked with ${d.sdk}. Run "${EXEC[c.pm]} expo install --check" after it`,
    );
  const root = alias(c);
  put(c, root, filesFrom(d, ["lib/fonts.ts", "lib/theme.tsx"]));
  const look = `${root}lib/look.ts`;
  if (!c.has(look)) {
    putFitted(c, look, filesOf("native/look", wordsOf(c)).get("look.ts") ?? "");
    if (!news.has(c))
      c.say(
        `Put LookProvider from ${root}lib/theme.tsx round your app, with first={LOOK} from ${root}lib/look.ts and SafeAreaProvider round it, and wait for useParadiseFonts() from ${root}lib/fonts.ts`,
      );
  } else {
    // Only what somebody named changes.
    let text = c.read(look);
    for (const [k, v] of Object.entries(c.asked))
      text = text.replace(new RegExp(`(\\b${k}: )("[^"]*"|null)`), (_, a: string) =>
        v === null ? `${a}null` : `${a}"${v}"`,
      );
    if (text !== c.read(look)) c.put(look, text);
  }
  return root;
}
export function addNative(c: Context, names: string[]) {
  const d = loadNative();
  const all = filesFor(d, names);
  const wrote = put(c, setupNative(c), all);
  if (wrote.length) c.say(`put in: ${wrote.join(", ")}`);
}
/** Screens, data and words that both starters share, then the files of their own. */
export function exampleNative(
  c: Context,
  own: string,
  words: { made: string; start: string; open: string; routes: string; check: string },
) {
  const root = rootOf(c) ?? "src/";
  for (const [f, text] of filesOf("native/files", wordsOf(c))) putFitted(c, root + f, text);
  for (const [f, text] of filesOf(own, wordsOf(c))) putFitted(c, f, text);
  const used = [...c.changes.values()]
    .flatMap((t) =>
      [...(typeof t === "string" ? t : "").matchAll(/"@\/components\/ui\/([\w-]+)"/g)].map(
        (m) => m[1] ?? "",
      ),
    )
    .filter((n, i, a) => a.indexOf(n) === i);
  put(c, root, filesFor(loadNative(), used));
  const d = loadNative();
  if (manager(c.pm) === "pnpm" && !c.has("pnpm-workspace.yaml"))
    c.put("pnpm-workspace.yaml", textOf("native/words", "pnpm-workspace.yaml", {}));
  c.need(`expo-status-bar@${d.versions["expo-status-bar"]}`);
  // Keeps the look somebody chose. In a browser it is what the browser has already.
  c.need(`expo-sqlite@${d.versions["expo-sqlite"]}`);
  const text = filesOf("native/words", {
    ...wordsOf(c),
    ...words,
    framework: c.fw.name,
    docs: c.fw.docs,
  });
  c.put("README.md", text.get("README.md") ?? "");
  const found = text.get("AGENTS.md");
  const agents = typeof found === "string" ? found : "";
  c.put("AGENTS.md", c.has("AGENTS.md") ? `${c.read("AGENTS.md").trimEnd()}\n\n${agents}` : agents);
}
/** What `list` and `show` say in an app of React Native. */
export function listNative() {
  const d = loadNative();
  return Object.entries(d.groups)
    .map(([g, label]) =>
      [
        `\n${label}`,
        ...Object.entries(d.parts)
          .filter(([, p]) => p.group === g)
          .map(([n, p]) => `  ${n.padEnd(22)} ${p.about}`),
      ].join("\n"),
    )
    .join("\n");
}
export function showNative(name: string) {
  const d = loadNative();
  filesFor(d, [name]);
  const p = d.parts[name] as NativeData["parts"][string];
  return [
    `### ${p.title}, for React Native`,
    "",
    p.about,
    "",
    `Part \`${name}\`, from \`@/components/${d.files[`ui/${name}.tsx`] ? "ui" : name}/${name}\`: ${p.exports.join(", ")}`,
    "",
    ...(p.props ?? []).map(
      ([n, type, without, note]) =>
        `- \`${n}\`${type ? `: ${type}` : ""}${without ? ` (without it: ${without})` : ""}${note ? `. ${note}` : ""}`,
    ),
    ...(p.differs.length ? ["", "Not as on the web:", ...p.differs.map((l) => `- ${l}`)] : []),
    "",
    "```tsx",
    fit(d.examples[name] ?? "").trim(),
    "```",
    "",
  ].join("\n");
}
