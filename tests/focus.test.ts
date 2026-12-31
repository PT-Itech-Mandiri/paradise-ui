import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vite-plus/test";

/**
 * Tailwind 4 keeps the style of an outline in one variable. `outline-none` sets it to none, and `focus-visible:outline-2` reads
 * it, so with both the ring for people with a keyboard is never drawn.
 */
test("no part hides its own focus ring", () => {
  const root = join(__dirname, "..");
  const files = ["registry", "app"].flatMap((folder) =>
    readdirSync(join(root, folder), { recursive: true, encoding: "utf8" })
      .filter((file) => /\.tsx?$/.test(file))
      .map((file) => join(folder, file)),
  );
  expect(files.length).toBeGreaterThan(50);
  const bad = files.filter((file) =>
    [...readFileSync(join(root, file), "utf8").matchAll(/"[^"\n]*"|`[^`]*`/g)].some(
      ([text]) =>
        /(^|[\s"`])outline-none\b/.test(text) && /focus-visible\]?:-?outline-\d/.test(text),
    ),
  );
  expect(bad).toEqual([]);
});
