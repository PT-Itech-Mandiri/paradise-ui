// The same page from the React parts, to hold against HTML, PHP and Blade: tools in ui/html/compare, output in ui/dist-compare.
import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const ui = resolve(import.meta.dirname, "../..");
export default defineConfig({
  root: import.meta.dirname,
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": ui } },
  build: { outDir: resolve(ui, "dist/compare"), emptyOutDir: true, chunkSizeWarningLimit: 2000 },
});
