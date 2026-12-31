import { copyReact, exampleReact, paths, tailwindVite, words } from "../react.ts";
import type { Context, Starter } from "../starter.ts";

const vite: Starter = {
  prepare(c: Context) {
    tailwindVite(c);
    paths(c, "tsconfig.json", "./src");
    paths(c, "tsconfig.app.json", "./src");
    c.put("src/index.css", '@import "tailwindcss";\n');
  },
  example(c: Context) {
    for (const f of [
      "src/App.css",
      "src/assets/hero.png",
      "src/assets/react.svg",
      "src/assets/vite.svg",
      "public/icons.svg",
    ])
      if (c.has(f)) c.remove(f);
    exampleReact(c);
    copyReact(c, "vite/files", "");
    c.copy("react/brand", "public/");
    words(c, {
      pages: "`src/App.tsx`",
      components: "src/components",
      lib: "src/lib",
      css: "src/paradise.css",
    });
  },
};
export default vite;
