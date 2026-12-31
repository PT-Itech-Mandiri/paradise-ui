// overlays.mjs <style,style> <light,dark>: what opens over a page, open, in out/ui/open-*.png
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { site } from "./browser.mjs";

const [styles = "lobby,steel,outline,pop", modes = "light"] = process.argv.slice(2);
const OUT = resolve(import.meta.dirname, "../../out/ui");
mkdirSync(OUT, { recursive: true });
const { go, end } = await site(Number(process.env.PORT ?? 4475));
const OPEN = {
  dialog: ["button", "Ask for a price"],
  "alert-dialog": ["button", "Delete order"],
  menu: ["button", "Actions"],
  select: ["combobox", "Size"],
  combobox: ["combobox", "One"],
  "date-picker": ["button", /Orders between/],
  "navigation-menu": ["button", "Goods"],
  command: ["button", /Open the palette/],
  toast: ["button", "Bad news"],
  drawer: ["button", "From the right"],
};
for (const style of styles.split(","))
  for (const mode of modes.split(","))
    for (const [id, [role, name]] of Object.entries(OPEN)) {
      const p = await go(`components/${id}`, { style, mode }, { width: 1000, height: 640 });
      await p.getByRole(role, { name }).first().click();
      if (id === "date-picker") await p.getByRole("button", { name: "Last 30 days" }).click();
      if (id === "menu") await p.keyboard.press("ArrowDown");
      await p.waitForTimeout(350);
      await p.screenshot({ path: `${OUT}/open-${id}-${style}-${mode}.png` });
      await p.context().close();
    }
await end();
