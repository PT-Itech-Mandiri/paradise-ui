import { readFileSync } from "node:fs";
import { join } from "node:path";
import { makeTheme } from "@/registry/paradise/lib/theme";
import { ACCENTS, COLOURS, SHAPES, type AccentId, type StyleId } from "@/registry/paradise/lib/themes";
import { contrastReport, styleColours, STYLE_IDS } from "../../themes/colours";
import { SHAPE } from "../../themes/shape";
import { themes } from "../tools/tokens";

test("the numbers of the phone are those of ui/themes", () => {
  const file = join(__dirname, "../registry/paradise/lib/themes.ts");
  expect(readFileSync(file, "utf8")).toBe(themes());
  expect(Object.keys(SHAPES)).toEqual([...STYLE_IDS]);
  for (const id of STYLE_IDS)
    for (const mode of ["light", "dark"] as const)
      for (const [name, value] of Object.entries(COLOURS[id][mode])) {
        const web = styleColours(id, mode)[name.replaceAll(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)];
        if (web) expect(value).toBe(web.toLowerCase());
      }
  expect(SHAPES.pop.press.shift).toBe(Number.parseInt(SHAPE.pop["press-shift"] ?? "", 10));
});
test("every pair that the web holds to a contrast is there with the same colours", () => {
  expect(contrastReport().filter((r) => r.ratio < r.least)).toEqual([]);
});
test("no colour of a theme is a name that was not found", () => {
  for (const style of Object.keys(COLOURS) as StyleId[])
    for (const mode of ["light", "dark"] as const)
      for (const accent of Object.keys(ACCENTS) as AccentId[]) {
        const t = makeTheme({ style, mode, accent, density: null });
        for (const c of [...Object.values(t.colors), ...Object.values(t.ink)])
          expect(c).toMatch(/^(#[0-9a-f]{6}([0-9a-f]{2})?|transparent)$/);
        for (const s of Object.values(t.shadow))
          if (s) expect(s).toMatch(/^((inset )?(-?[\d.]+px ){4}#[0-9a-f]{6,8}(, )?)+$/);
      }
});
