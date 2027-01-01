import { Stop } from "../data.ts";
import { addNative, exampleNative, isNew, setupNative } from "../native.ts";
import type { Context, Starter } from "../starter.ts";

/** What the template of Expo shows in its own example. */
const EXAMPLE = [
  "scripts/reset-project.js",
  "src/global.css",
  "src/constants/theme.ts",
  ...["index", "explore"].map((f) => `src/app/${f}.tsx`),
  ...["use-theme.ts", "use-color-scheme.ts", "use-color-scheme.web.ts"].map(
    (f) => `src/hooks/${f}`,
  ),
  ...[
    "animated-icon.module.css",
    "animated-icon.tsx",
    "animated-icon.web.tsx",
    "app-tabs.tsx",
    "app-tabs.web.tsx",
    "external-link.tsx",
    "hint-row.tsx",
    "themed-text.tsx",
    "themed-view.tsx",
    "ui/collapsible.tsx",
    "web-badge.tsx",
  ].map((f) => `src/components/${f}`),
  ...[
    "expo-badge-white.png",
    "expo-badge.png",
    "expo-logo.png",
    "logo-glow.png",
    "react-logo.png",
    "react-logo@2x.png",
    "react-logo@3x.png",
    "tutorial-web.png",
    ...["explore", "home"].flatMap((n) => ["", "@2x", "@3x"].map((x) => `tabIcons/${n}${x}.png`)),
  ].map((f) => `assets/images/${f}`),
];
/** Packages that only that example uses. */
const UNUSED = ["expo-device", "expo-image", "expo-web-browser"];

const expo: Starter = {
  prepare: isNew,
  setup: (c: Context) => void setupNative(c),
  add: addNative,
  example(c: Context) {
    if (!c.has("src/app/_layout.tsx"))
      throw new Stop(
        `The template of Expo has no src/app any more. Tell us, and use "init" meanwhile.`,
      );
    for (const f of EXAMPLE) if (c.has(f)) c.remove(f);
    c.edit("package.json", (text) => {
      const p = JSON.parse(text) as Record<"scripts" | "dependencies", Record<string, string>>;
      delete p.scripts["reset-project"];
      for (const d of UNUSED) delete p.dependencies[d];
      return `${JSON.stringify(p, null, 2)}\n`;
    });
    c.edit("app.json", (text) => {
      const o = JSON.parse(text) as { expo: { web?: object } };
      // The look is kept on the device, which a server does not know. So the web version is made in the browser.
      o.expo.web = { ...o.expo.web, output: "single" };
      return `${JSON.stringify(o, null, 2)}\n`;
    });
    const run = c.pm === "npm" ? "npm run" : c.pm === "bun" ? "bun run" : c.pm;
    exampleNative(c, "expo/files", {
      made: "An app for Android, iOS and the browser with Expo and Expo Router",
      start: `${run} start`,
      open: "Then scan the code with the app Expo Go on your phone, or press `w` for the browser. Both have to be in the same network.",
      routes: "`src/app/`",
      check: `${c.pm === "npm" ? "npx" : c.pm === "bun" ? "bunx" : `${c.pm} exec`} tsc --noEmit`,
    });
    c.say(
      "The icon and the first picture are the ones of Expo still. Put yours in assets/ and name them in app.json",
    );
  },
};
export default expo;
