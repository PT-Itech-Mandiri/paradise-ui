import { copyReact, exampleReact, words } from "../react.ts";
import type { Context, Starter } from "../starter.ts";

const CONFIG = "astro.config.mjs";
const astro: Starter = {
  /** What `astro add react tailwind` does. That command needs everything installed first. */
  prepare(c: Context) {
    const v = c.data.versions;
    c.need(
      "@astrojs/react@latest",
      `react@${v.react}`,
      `react-dom@${v["react-dom"]}`,
      `@types/react@${v["@types/react"]}`,
      `@types/react-dom@${v["@types/react-dom"]}`,
      `typescript@${v.typescript}`,
      `tailwindcss@${v.tailwindcss}`,
      `@tailwindcss/vite@${v["@tailwindcss/vite"]}`,
    );
    c.edit(CONFIG, (t) =>
      t
        .replace(
          /(import \{ defineConfig \} from ['"]astro\/config['"];?)/,
          '$1\nimport react from "@astrojs/react";\nimport tailwindcss from "@tailwindcss/vite";',
        )
        .replace(
          "defineConfig({",
          "defineConfig({\n  integrations: [react()],\n  vite: { plugins: [tailwindcss()] },\n",
        ),
    );
    c.edit("tsconfig.json", (t) =>
      t
        .replace(
          /\}\s*$/,
          ',\n  "compilerOptions": {\n    "jsx": "react-jsx",\n    "jsxImportSource": "react",\n    "paths": { "@/*": ["./src/*"] }\n  }\n}\n',
        )
        .replace(/\s*,\n {2}"compilerOptions"/, ',\n  "compilerOptions"'),
    );
    c.put("src/styles/global.css", '@import "tailwindcss";\n');
  },
  example(c: Context) {
    if (c.has("public/favicon.ico")) c.remove("public/favicon.ico");
    exampleReact(c);
    copyReact(c, "astro/files", "src/");
    c.copy("react/brand", "public/");
    words(c, {
      pages: "`src/pages/`, with their islands in `src/components/app.tsx`",
      components: "src/components",
      lib: "src/lib",
      css: "src/styles/paradise.css",
    });
  },
};
export default astro;
