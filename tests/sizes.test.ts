import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, test } from "vite-plus/test";
import { curve } from "../app/curve";
import { LAYERS, PAGE, SPACING } from "../themes/foundations";
import { CORE, SHAPE } from "../themes/shape";

const SRC = resolve(import.meta.dirname, "../registry/paradise");
const parts = readdirSync(SRC, { recursive: true, encoding: "utf8" })
  .filter((f) => f.endsWith(".tsx"))
  .map((f) => ({ f, text: readFileSync(join(SRC, f), "utf8") }));

test("what lies over what keeps to the layers the page names", () => {
  const known = new Set<number>(LAYERS.map((l) => l.z));
  const other = parts.flatMap(({ f, text }) =>
    [...text.matchAll(/(?<![\w-])z-(\d+)/g)]
      .map((m) => Number(m[1]))
      // Below ten, and eleven for the line round a table, is order inside one part, which nothing outside sees.
      .filter((z) => z > 11 && !known.has(z))
      .map((z) => `${f}: ${z}`),
  );
  expect(other).toEqual([]);
});
test("the frame of an app is as wide as the page says", () => {
  const shell = parts.find((p) => p.f.endsWith("app-shell.tsx"))?.text;
  expect(shell).toContain("max-w-7xl");
  // Tailwind's 7xl is 80rem.
  expect(PAGE).toBe(80 * 4 * SPACING);
});
test("a curve becomes a line from the lower left to the upper right", () => {
  expect(curve("cubic-bezier(0.23, 1, 0.32, 1)")).toBe("M0 100C23 0 32 0 100 0");
  expect(curve("linear(0, 0.5, 1.1, 1)")).toBe("M0 100L33.3 50L66.7 -10L100 0");
  for (const s of [CORE, ...Object.values(SHAPE)])
    for (const k of ["ease", "ease-glide", "ease-mark"] as const)
      if (s[k]) expect(curve(s[k])).not.toContain("NaN");
});
