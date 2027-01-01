import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";

export default defineConfig({
  // On its own address it stands at the root: tools/cloud-ui.sh.
  base: process.env.PARADISE_BASE ?? "/ui/",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": import.meta.dirname } },
  // The registry JSON lies in dist/r and is written before the site.
  build: { emptyOutDir: false, chunkSizeWarningLimit: 1200 },
  fmt: {
    ignorePatterns: [
      "dist",
      "registry.json",
      "registry/paradise/lib/paradise-themes.css",
      "tools/schema",
      "tokens",
      "docs/loaders",
      "registry/paradise/ui/loader-*.tsx",
      "native/registry/paradise/ui/loader-{dots,fitting,gauge,kawung,loop,nut,wheel}.tsx",
      "registry/paradise/blocks/loading-*",
      "registry/paradise/assets",
      "cli/starters/*/files",
    ],
  },
  test: { include: ["tests/**/*.test.{ts,tsx}"], environment: "happy-dom" },
  lint: {
    ignorePatterns: ["dist", "tools/schema", "registry/paradise/assets", "cli/starters/*/files"],
    options: { typeAware: true, typeCheck: true },
  },
});
