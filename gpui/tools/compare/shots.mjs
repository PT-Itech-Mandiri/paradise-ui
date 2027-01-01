// shots.mjs <style,style> <folder> [pagination]: the React board, or the pages, in the same size as those of GPUI. Run at the root.
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { createServer } from "vite-plus";
import { launch } from "../../../tools/browser.mjs";

const [styles, to, part = "board"] = process.argv.slice(2);
mkdirSync(to, { recursive: true });
const server = await createServer({
  configFile: resolve("vite.config.ts"),
  server: { port: 4498, host: "127.0.0.1" },
  logLevel: "error",
});
await server.listen();
const b = await launch();
try {
  for (const style of styles.split(","))
    for (const mode of ["light", "dark"]) {
      const p = await b.newPage({
        viewport: part === "board" ? { width: 1140, height: 600 } : { width: 728, height: 92 },
        deviceScaleFactor: 2,
        reducedMotion: "reduce",
      });
      p.on("pageerror", (e) => console.log("ERR", e.message));
      await p.goto(
        `http://127.0.0.1:4498/ui/gpui/tools/compare/index.html#${style},${mode},${part}`,
      );
      await p.waitForSelector("[data-slot=card]", { timeout: 60000 });
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(400);
      await p.screenshot({
        path: `${to}/${part === "board" ? "" : `${part}-`}${style}-${mode}.png`,
      });
      await p.close();
    }
} finally {
  await b.close();
  await server.close();
}
