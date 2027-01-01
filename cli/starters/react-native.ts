import { addNative, exampleNative, isNew, loadNative, setupNative } from "../native.ts";
import type { Context, Starter } from "../starter.ts";

const native: Starter = {
  prepare: isNew,
  setup: (c: Context) => void setupNative(c),
  add: addNative,
  example(c: Context) {
    const { versions: v } = loadNative();
    c.remove("App.js");
    c.need(
      `@react-navigation/native@${v["@react-navigation/native"]}`,
      `@react-navigation/native-stack@${v["@react-navigation/native-stack"]}`,
      `react-native-screens@${v["react-native-screens"]}`,
    );
    const run = c.pm === "npm" ? "npm run" : c.pm === "bun" ? "bun run" : c.pm;
    exampleNative(c, "react-native/files", {
      made: "A React Native app with its own android/ and ios/ folders and React Navigation",
      start: `${run} android   # or: ${run} ios, on a Mac`,
      open: "That builds the app and puts it on a phone or an emulator. It needs Android Studio, or Xcode for iOS. Later `npx expo start` is enough, until you change something in `android/` or `ios/`.",
      routes: "`src/app.tsx`",
      check: `${c.pm === "npm" ? "npx" : c.pm === "bun" ? "bunx" : `${c.pm} exec`} tsc --noEmit`,
    });
    c.say(
      "There is no icon yet: put one in assets/ and name it in app.json, or into android/ and ios/ yourself",
    );
  },
};
export default native;
