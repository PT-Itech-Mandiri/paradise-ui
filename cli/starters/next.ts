import { copyReact, exampleReact, words } from "../react.ts";
import type { Context, Starter } from "../starter.ts";

const next: Starter = {
  prepare(c: Context) {
    c.put("src/app/globals.css", '@import "tailwindcss";\n');
  },
  example(c: Context) {
    for (const f of ["file", "globe", "next", "vercel", "window"])
      if (c.has(`public/${f}.svg`)) c.remove(`public/${f}.svg`);
    if (c.has("src/app/favicon.ico")) c.remove("src/app/favicon.ico");
    exampleReact(c);
    copyReact(c, "next/files", "src/");
    c.copy("react/brand", "public/");
    words(c, {
      pages: "`src/app/`",
      components: "src/components",
      lib: "src/lib",
      css: "src/app/paradise.css",
    });
  },
};
export default next;
