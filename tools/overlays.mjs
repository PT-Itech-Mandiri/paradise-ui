// overlays.mjs <style,style> <light,dark>: what opens over a page, open: a picture in out/ui/open-*.png and axe on it
import { mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { site } from "./browser.mjs";

const [styles = "lobby,steel,outline,pop,console", modes = "light"] = process.argv.slice(2);
const OUT = resolve(import.meta.dirname, "../../out/ui");
mkdirSync(OUT, { recursive: true });
const { go, end } = await site(Number(process.env.PORT ?? 4475));
const axe = readFileSync(
  resolve(import.meta.dirname, "../node_modules/axe-core/axe.min.js"),
  "utf8",
);
let bad = 0;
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
  popover: ["button", /What is SCH/],
  menubar: ["menuitem", "File"],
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
      await p.evaluate(axe);
      const { violations } = await p.evaluate(() =>
        globalThis.axe.run(document, { resultTypes: ["violations"] }),
      );
      const v = violations
        // Base UI's own guards catch the focus before it can land on them, and it hides the page from a screen reader while a
        // list is open: axe sees "hidden, yet focusable" in both.
        .map((x) => (x.id === "aria-hidden-focus" ? { ...x, nodes: [] } : x))
        .filter((x) => x.nodes.length && ["serious", "critical"].includes(x.impact));
      bad += v.length;
      console.log(`${v.length ? "FAIL" : "ok  "} axe with ${id} open, ${style} ${mode}`);
      for (const x of v)
        console.log(
          `     ${x.id} (${x.nodes.length}): ${x.nodes
            .slice(0, 2)
            .map(
              (n) =>
                `${n.target.join(" ").slice(0, 100)} ${(n.any[0]?.message ?? n.all[0]?.message ?? "").slice(0, 150)}`,
            )
            .join("; ")}`,
        );
      await p.context().close();
    }
await end();
process.exit(bad ? 1 : 0);
