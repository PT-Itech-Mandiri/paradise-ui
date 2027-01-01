// native.ts: what the command and the docs know about the parts for React Native, read from ui/native.
import { readdirSync, readFileSync } from "node:fs";
import { join, posix, resolve } from "node:path";
import type { NativeData } from "../cli/native.ts";
import { scan, shape } from "../cli/scan.ts";
import { NATIVE_GROUPS, PARTS } from "../native/docs/items.ts";

const ROOT = resolve(import.meta.dirname, "../native");
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");
/** Not in the app that shows the parts, but in the starters. */
const STARTERS = {
  "@react-navigation/native": "^7.5.5",
  "@react-navigation/native-stack": "^7.22.0",
  "react-native-screens": "~4.31.0",
  "expo-sqlite": "~58.0.20",
};
export function nativeData(): NativeData {
  const pkg = JSON.parse(read("package.json")) as Record<
    "dependencies" | "devDependencies",
    Record<string, string>
  >;
  const versions: Record<string, string> = {
    ...pkg.devDependencies,
    ...pkg.dependencies,
    ...STARTERS,
  };
  const files: NativeData["files"] = {};
  const exported: Record<string, string[]> = {};
  const screens = readdirSync(join(ROOT, "registry/paradise/blocks")).sort();
  for (const dir of ["ui", "lib", "components", ...screens.map((n) => `blocks/${n}`)])
    for (const name of readdirSync(join(ROOT, "registry/paradise", dir)).sort()) {
      const f = `${dir}/${name}`;
      const text = read(`registry/paradise/${f}`);
      const uses = new Set<string>();
      const npm = new Set<string>();
      for (const [, from = ""] of text.matchAll(/^(?:import|export)\b[^;]*?from "([^"]+)";/gms)) {
        // The files of a screen name each other by their place beside them.
        const own = from.startsWith(".")
          ? posix.join(dir, from)
          : /^@\/registry\/paradise\/((?:ui|lib|components)\/[\w-]+)$/.exec(from)?.[1];
        if (own) {
          uses.add(own);
          continue;
        }
        const p = from
          .split("/")
          .slice(0, from.startsWith("@") ? 2 : 1)
          .join("/");
        if (p === "react" || p === "react-native") continue;
        if (!versions[p])
          throw new Error(`${f} takes ${p}, which ui/native/package.json does not have`);
        npm.add(`${p}@${versions[p]}`);
      }
      files[f] = { text, uses: [...uses], npm: [...npm] };
      exported[f] = shape(scan(f, text)).exports;
    }
  const names = Object.keys(files);
  for (const [f, one] of Object.entries(files))
    one.uses = one.uses.map((u) => {
      const at = names.find((n) => n.replace(/\.tsx?$/, "") === u);
      if (!at) throw new Error(`${f} takes ${u}, which is not there`);
      return at;
    });
  // Reanimated moves its worklets out by itself, but the app has to have the package.
  for (const one of Object.values(files))
    if (one.npm.some((n) => n.startsWith("react-native-reanimated@")))
      one.npm = [
        ...new Set([...one.npm, `react-native-worklets@${versions["react-native-worklets"]}`]),
      ];
  return {
    sdk: Number(/\d+/.exec(versions.expo ?? "")?.[0]),
    groups: NATIVE_GROUPS,
    parts: Object.fromEntries(
      Object.entries(PARTS).map(([n, p]) => [
        n,
        { ...p, exports: exported[`ui/${n}.tsx`] ?? exported[`blocks/${n}/${n}.tsx`] ?? [] },
      ]),
    ),
    files,
    examples: Object.fromEntries(Object.keys(PARTS).map((n) => [n, read(`demos/${n}.tsx`)])),
    versions,
  };
}
