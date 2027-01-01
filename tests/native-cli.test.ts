// @vitest-environment node
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, expect, test } from "vite-plus/test";
import { FIRST, type Data, type Look } from "../cli/data";
import { ALL_FRAMEWORKS, type Framework } from "../cli/frameworks";
import { filesFor, loadNative, showNative } from "../cli/native";
import { context, filesOf, starterOf } from "../cli/starter";
import type { Changes } from "../cli/parts";
import { nativeData } from "../tools/native.ts";

const dir = mkdtempSync(join(tmpdir(), "native-"));
const DATA = {
  address: "https://ui.example.com",
  styles: [],
  accents: [],
  densities: [],
} as unknown as Data;
beforeAll(() => {
  writeFileSync(join(dir, "native.json"), JSON.stringify(nativeData()));
  process.env.PARADISE_NATIVE = join(dir, "native.json");
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));
let count = 0;
/** An app with these files, and what a starter would do with it. */
function app(files: Record<string, string>, asked: Partial<Look> = {}) {
  const root = join(dir, `app-${(count += 1)}`);
  for (const [f, text] of Object.entries(files)) {
    mkdirSync(join(root, f, ".."), { recursive: true });
    writeFileSync(join(root, f), text);
  }
  const fw = ALL_FRAMEWORKS.find((f) => f.id === "expo") as Framework;
  return context({
    data: DATA,
    fw,
    look: { ...FIRST, ...asked },
    asked,
    pm: "pnpm",
    root,
    name: "yard",
    run: "paradise-ui",
  });
}
const EXPO = {
  "package.json": JSON.stringify({ name: "yard", dependencies: { expo: "~58.1.5" } }),
  "tsconfig.json": `{ "extends": "expo/tsconfig.base", /* ours */ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }`,
};
const write = (root: string, changes: Changes) => {
  for (const [f, text] of changes)
    if (text !== null) {
      mkdirSync(join(root, f, ".."), { recursive: true });
      writeFileSync(join(root, f), text);
    }
};
test("a part brings what it needs, and nothing of the web", () => {
  const d = loadNative();
  const files = filesFor(d, ["select"]);
  expect(files).toContain("ui/drawer.tsx");
  expect(files).toContain("lib/theme.tsx");
  expect(files).not.toContain("ui/dialog.tsx");
  for (const f of Object.values(d.files))
    expect(f.npm.join()).not.toMatch(/base-ui|tabler|tailwind/);
  expect(() => filesFor(d, ["no-such-part"])).toThrow(/no part "no-such-part" for React Native/);
});
test("add puts the theme and the parts in, and twice it changes nothing", async () => {
  const s = await starterOf("expo");
  const c = app(EXPO, { style: "pop" });
  await s.add?.(c, ["stamp-pad"]);
  const stamp = c.changes.get("src/components/ui/stamp-pad.tsx") ?? "";
  expect(stamp).toContain('from "@/lib/theme"');
  expect(stamp).not.toContain("registry");
  expect(c.changes.get("src/lib/look.ts")).toContain('style: "pop"');
  expect(JSON.parse(c.read("package.json")).dependencies).toMatchObject({
    "react-native-svg": expect.any(String),
    "react-native-worklets": expect.any(String),
    expo: "~58.1.5",
  });
  write(c.root, c.changes);
  const again = context({ ...c, asked: {} });
  await s.add?.(again, ["stamp-pad"]);
  expect([...again.changes.keys()]).toEqual([]);
  const other = context({ ...c, asked: { accent: "teal" } });
  await s.setup?.(other);
  expect([...other.changes.keys()]).toEqual(["src/lib/look.ts"]);
  expect(other.changes.get("src/lib/look.ts")).toMatch(/style: "pop",\n\s+accent: "teal"/);
});
test("a screen goes into components/, with its data, the frame and the parts it draws", async () => {
  const s = await starterOf("expo");
  const c = app(EXPO);
  await s.add?.(c, ["orders"]);
  const screen = c.changes.get("src/components/orders/orders.tsx") ?? "";
  expect(screen).toContain('from "@/components/app-shell"');
  expect(screen).toContain('from "./data"');
  expect(screen).not.toContain("registry");
  for (const f of [
    "src/components/orders/data.ts",
    "src/components/orders/order-panel.tsx",
    "src/components/app-shell.tsx",
    "src/components/ui/data-table.tsx",
    "src/lib/layout.tsx",
  ])
    expect([...c.changes.keys()]).toContain(f);
  expect(showNative("orders")).toContain("@/components/orders/orders");
});
test("every screen of the web is here, and can be added", () => {
  const d = loadNative();
  for (const name of readdirSync(join(import.meta.dirname, "../registry/paradise/blocks"))) {
    const files = filesFor(d, [name]);
    expect(files.join()).toContain(`${name}.tsx`);
    for (const f of files) for (const u of d.files[f]!.uses) expect(files).toContain(u);
  }
});
test("a part somebody changed stays as it is", async () => {
  const s = await starterOf("react-native");
  const own = "export const Button = 1;\n";
  const c = app({ ...EXPO, "src/components/ui/button.tsx": own });
  await s.add?.(c, ["button"]);
  expect(c.changes.has("src/components/ui/button.tsx")).toBe(false);
  expect(c.lines.join()).toContain("NOT replaced");
  process.exitCode = 0;
});
test("an app without TypeScript or a path gets both, and one without Expo hears what it needs", async () => {
  const s = await starterOf("react-native");
  const c = app({ "package.json": EXPO["package.json"] });
  await s.setup?.(c);
  expect(JSON.parse(c.read("tsconfig.json")).compilerOptions.paths).toEqual({
    "@/*": ["./src/*"],
  });
  expect(JSON.parse(c.read("package.json")).devDependencies).toHaveProperty("typescript");
  const none = app({ "package.json": `{"dependencies":{"react-native":"0.88.2"}}` });
  expect(() => s.setup?.(none)).toThrow(/install-expo-modules/);
});
test("show has the props, the example and what differs", () => {
  const words = showNative("select");
  expect(words).toContain("Not as on the web");
  expect(words).toContain("@/components/ui/select");
  expect(words).not.toContain("registry/paradise");
});
test("every tab of the Expo starter is named in its layout, or Expo Router leaves it out without a word", () => {
  const tabs = [...filesOf("expo/files", {})].filter(([f]) => f.startsWith("src/app/(tabs)/"));
  const layout = tabs.find(([f]) => f.endsWith("/_layout.tsx"))?.[1] ?? "";
  const names = tabs
    .map(([f]) => f.split("/").at(-1)?.replace(".tsx", ""))
    .filter((n) => n !== "_layout");
  expect(names.length).toBeGreaterThan(1);
  for (const n of names) {
    expect(layout).toContain(`<Tabs.Screen name="${n}" />`);
    expect(layout).toContain(`<TabBarItem value="${n}"`);
  }
});
