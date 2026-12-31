import { addReact, copyReact, exampleReact, paths, tailwindVite, words } from "../react.ts";
import type { Context, Starter } from "../starter.ts";

/** The page is empty until the script of the app has loaded, so the loading bar stands in it before that. */
function loading(c: Context) {
  const html = c.data.parts["loading-bar"]?.files.find((f) => f.to.endsWith(".html"))?.text;
  if (!html) return;
  addReact(c, ["loading"]);
  c.edit("index.html", (t) =>
    t.replace("<body>\n", () => `<body>\n${html.replace("Your app", () => c.title).trimEnd()}\n`),
  );
}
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
    loading(c);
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
