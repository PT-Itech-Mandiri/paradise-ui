import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, test } from "vite-plus/test";
import { found } from "../../tools/cloud-ui.mjs";

/** People install what is in these folders, so the mark, the name and the line of the house stay out of all of it. */
const ROOT = resolve(import.meta.dirname, "..");
const GIVEN = ["registry", "themes", "cli", "docs/demos"];
const files = GIVEN.flatMap((folder) =>
  readdirSync(join(ROOT, folder), { recursive: true, encoding: "utf8" })
    .map((file) => join(folder, file))
    .filter((file) => !file.includes("node_modules") && statSync(join(ROOT, file)).isFile()),
).map((file) => ({ file, text: readFileSync(join(ROOT, file), "utf8") }));

type Point = [number, number];
/** The corners of every closed shape of straight lines in a text, brought to a box from 0 to 1. */
function shapes(text: string): Point[][] {
  return [...text.matchAll(/M(-?[\d.]+[ ,]-?[\d.]+(?:L-?[\d.]+[ ,]-?[\d.]+){7,})/g)].map(
    ([, run]) => {
      const points = run!.split("L").map((pair) => pair.split(/[ ,]/).map(Number) as Point);
      const xs = points.map(([x]) => x);
      const ys = points.map(([, y]) => y);
      const [left, top] = [Math.min(...xs), Math.min(...ys)];
      const [wide, high] = [Math.max(...xs) - left || 1, Math.max(...ys) - top || 1];
      return points.map(([x, y]): Point => [(x - left) / wide, (y - top) / high]);
    },
  );
}
const near = (a: Point, b: Point) => Math.abs(a[0] - b[0]) < 0.05 && Math.abs(a[1] - b[1]) < 0.05;
/** At any size: every corner of one is a corner of the other. */
const same = (a: Point[], b: Point[]) =>
  a.every((p) => b.some((q) => near(p, q))) && b.every((p) => a.some((q) => near(p, q)));
const mark = shapes(readFileSync(join(ROOT, "app/mark.ts"), "utf8"))[0]!;

test("the check knows the mark at another size", () => {
  const badge =
    "M-1.5 -0.7L0 -1.3L1.5 -0.7L1.5 -0.2L1.0 -0.4L1.0 0.9L1.5 1.1L1.5 1.3L-1.5 1.3L-1.5 1.1L-1.0 0.9L-1.0 -0.4L-1.5 -0.2Z";
  expect(shapes(badge).some((shape) => same(shape, mark))).toBe(true);
  expect(shapes("M0 0L9 0L9 9L8 9L7 9L6 9L5 9L4 9L0 9Z").some((shape) => same(shape, mark))).toBe(
    false,
  );
});
test("nothing people install holds the mark", () => {
  expect(files.length).toBeGreaterThan(200);
  const bad = files.filter(({ text }) => shapes(text).some((shape) => same(shape, mark)));
  expect(bad.map(({ file }) => file)).toEqual([]);
});
test("nothing people install holds the name or the line of the house", () => {
  const bad = files.filter(({ text }) => /paradise\s+perkasa|one\s+stop\s+piping/i.test(text));
  expect(bad.map(({ file }) => file)).toEqual([]);
});
test("no character is in what people install or in the showcase, by name or by drawing", () => {
  const shown = readdirSync(join(ROOT, "app"), { recursive: true, encoding: "utf8" })
    .map((file) => join("app", file))
    .filter((file) => /\.(?:tsx?|css|svg|html)$/.test(file))
    .map((file) => ({ file, text: readFileSync(join(ROOT, file), "utf8") }));
  const bad = [...files, ...shown].flatMap(({ file, text }) => found(file, text));
  expect(bad.filter((line) => line.includes("one of our characters"))).toEqual([]);
});
