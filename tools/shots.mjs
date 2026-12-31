// shots.mjs <path,path> <style,style|all> <light,dark> <width>x<height>[t] [full] [accent] [density]: pictures in out/ui
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { site } from "./browser.mjs";

const [
  paths,
  styles = "all",
  modes = "light",
  size = "1440x900",
  full = "",
  accent = "red",
  density = "",
] = process.argv.slice(2);
const OUT = resolve(import.meta.dirname, "../../out/ui");
mkdirSync(OUT, { recursive: true });
const touch = size.endsWith("t");
const [width, height] = size.replace("t", "").split("x").map(Number);
const { go, end } = await site(Number(process.env.PORT ?? 4476));
for (const path of paths.split(","))
  for (const style of styles === "all"
    ? ["lobby", "steel", "outline", "pop", "console"]
    : styles.split(","))
    for (const mode of modes.split(",")) {
      const p = await go(
        path,
        { style, mode, accent, density: density || null },
        { width, height },
        { touch },
      );
      await p.screenshot({
        path: `${OUT}/${path.replaceAll("/", "-")}-${style}-${mode}-${width}.png`,
        fullPage: full === "full",
      });
      await p.context().close();
    }
await end();
