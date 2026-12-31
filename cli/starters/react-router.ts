import { copyReact, exampleReact, words } from "../react.ts";
import type { Context, Starter } from "../starter.ts";

const router: Starter = {
  prepare(c: Context) {
    c.put("app/app.css", '@import "tailwindcss";\n');
  },
  example(c: Context) {
    for (const f of [
      "app/welcome/logo-dark.svg",
      "app/welcome/logo-light.svg",
      "app/welcome/welcome.tsx",
      "public/favicon.ico",
    ])
      if (c.has(f)) c.remove(f);
    exampleReact(c);
    copyReact(c, "react-router/files", "app/");
    c.copy("react/brand", "public/");
    words(c, {
      pages: "`app/routes/`, listed in `app/routes.ts`",
      components: "app/components",
      lib: "app/lib",
      css: "app/paradise.css",
    });
  },
};
export default router;
