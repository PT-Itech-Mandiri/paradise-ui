import { copyReact, exampleReact, words } from "../react.ts";
import type { Context, Starter } from "../starter.ts";

const tanstack: Starter = {
  prepare(c: Context) {
    c.put("src/styles.css", '@import "tailwindcss";\n');
  },
  example(c: Context) {
    exampleReact(c);
    copyReact(c, "tanstack/files", "src/");
    c.copy("react/brand", "public/");
    words(c, {
      pages: "`src/routes/`",
      components: "src/components",
      lib: "src/lib",
      css: "src/paradise.css",
    });
  },
};
export default tanstack;
