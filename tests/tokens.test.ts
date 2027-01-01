import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, test } from "vite-plus/test";
import { ACCENT_IDS, accentColours, STYLE_IDS } from "../themes/colours";
import { foundationCss, styleVars, tailwindCss } from "../themes/css";
import {
  FONTS,
  stack,
  TEXT,
  themeVars,
  TYPE,
  TYPE_IDS,
  typeUtilities,
} from "../themes/foundations";
import { oklch, PINS, SCALE_IDS, scale, STEPS, toOklab } from "../themes/scale";
import { colour, COLOUR_USE, EXTENSION, plain, sum, token, tokens } from "../themes/tokens";

const ROOT = resolve(import.meta.dirname, "..");
// oxlint-disable-next-line typescript/no-explicit-any
type Any = any;
const all = tokens("test") as Any;

test("the token file is the one that themes/ gives", () => {
  expect(() => execFileSync("node", ["tools/tokens.ts", "check"], { cwd: ROOT })).not.toThrow();
});
test("a sum with brackets comes out as CSS counts it", () => {
  expect(sum("calc(12px * 0.8)")).toEqual({ n: 9.600000000000001, unit: "px" });
  expect(sum("calc(1 - (1 - 0.96) * 0.5)")?.n).toBeCloseTo(0.98);
  expect(sum("-0.02em")).toEqual({ n: -0.02, unit: "em" });
  expect(sum("8px - 2px")?.n).toBe(6);
  expect(sum("var(--x)")).toBeNull();
  expect(sum("#fff")).toBeNull();
});
test("names are followed to the end, and one without a value stops the script", () => {
  expect(plain("calc(var(--a) * var(--b, 2))", { a: "var(--c)", c: "3px" })).toBe("calc(3px * 2)");
  expect(() => plain("var(--nobody)", {})).toThrow("nobody");
});
test("colours that are mixed or seen through", () => {
  expect(colour("transparent")?.[3]).toBe(0);
  expect(colour("color-mix(in oklab, #F3E9D6 45%, transparent)")?.[3]).toBeCloseTo(0.45);
  const grey = colour("color-mix(in oklab, #000000 50%, #ffffff)");
  expect(Math.round((grey?.[0] ?? 0) * 255)).toBe(99);
});
test("each way of writing a value gets its own type", () => {
  const type = (n: string, v: string) => (token(n, v) as Any)?.$type;
  expect(type("t-fast", "150ms")).toBe("duration");
  expect(type("r-box", "20px")).toBe("dimension");
  expect(type("w-title", "800")).toBe("fontWeight");
  expect(type("ease", "cubic-bezier(0.3, 1.4, 0.5, 1)")).toBe("cubicBezier");
  expect(type("sh-box", "0 0 #0000")).toBe("shadow");
  expect(token("bw-field", "0 0 1px")).toMatchObject({
    bottom: { $value: { value: 1, unit: "px" } },
    left: { $value: { value: 0, unit: "px" } },
  });
  expect(token("tab-mark-r", "2px 2px 0 0")).toHaveProperty("top-left");
  // A gradient has no type: the name goes under `leftOut`.
  expect(token("knob-mark", "linear-gradient(90deg, red, blue)")).toBeNull();
});
test("no value of a style is lost", () => {
  for (const id of STYLE_IDS) {
    const { shape, light, $extensions } = all.style[id];
    const got = new Set([
      ...Object.keys(shape),
      ...Object.keys(light.color),
      ...Object.keys(light.paint),
      ...Object.keys(light.shadow),
      ...$extensions[EXTENSION].leftOut,
      ...Object.keys(all.accent.red.light),
      ...Object.keys(all.density.regular),
    ]);
    expect(Object.keys(styleVars(id, "light")).filter((k) => !got.has(k))).toEqual([]);
  }
});
test("every colour says what it is for", () => {
  const names = new Set([
    ...STYLE_IDS.flatMap((id) => Object.keys(all.style[id].light.color)),
    ...ACCENT_IDS.flatMap((id) => Object.keys(accentColours(id, "light"))),
  ]);
  expect([...names].filter((n) => !COLOUR_USE[n])).toEqual([]);
});
test("a row of colours goes from light to dark and holds the ones the parts use", () => {
  for (const id of SCALE_IDS) {
    const row = scale(id);
    expect(row.map((s) => s.step)).toEqual([...STEPS]);
    const light = row.map((s) => toOklab(s.hex)[0]);
    expect(light.every((l, i) => i === 0 || l < (light[i - 1] ?? 0))).toBe(true);
    for (const [step, hex] of Object.entries(PINS[id]))
      expect(row.find((s) => s.step === Number(step))?.hex).toBe(hex.toUpperCase());
  }
  expect(oklch("#FFFFFF")).toBe("oklch(1 0 0)");
});
test("the steps of text are those Tailwind has, so no part changes its size", () => {
  const css = readFileSync(join(ROOT, "node_modules/tailwindcss/theme.css"), "utf8");
  const ours = themeVars();
  for (const id of Object.keys(TEXT).filter((s) => s !== "micro")) {
    expect(css).toContain(`--text-${id}: ${ours[`text-${id}`]};`);
    const line = new RegExp(`--text-${id}--line-height: ([^;]+);`).exec(css)?.[1] ?? "";
    const n = /calc\(([\d.]+) \/ ([\d.]+)\)/.exec(line);
    expect(n ? Number(n[1]) / Number(n[2]) : Number(line)).toBeCloseTo(
      Number(ours[`text-${id}--line-height`]),
      3,
    );
  }
  expect(css).toContain(`--spacing: ${ours.spacing};`);
});
test("a role of text is one class that reads the tokens", () => {
  const rules = typeUtilities() as Any;
  expect(Object.keys(rules)).toHaveLength(Object.keys(TYPE).length);
  expect(rules["@utility type-title"]).toMatchObject({
    "font-family": `--theme(--font-heading, ${stack("heading")})`,
    "font-weight": "var(--w-title)",
    "font-size": "var(--text-2xl)",
    "@media (width >= 40rem)": { "font-size": "var(--text-3xl)" },
  });
});
test("a class for text brings its typeface, also when the theme is inline and nothing else uses it", async () => {
  const names = TYPE_IDS.map((id) => `type-${id}`);
  const { compile } = await import("tailwindcss");
  const inline = (await compile(`${tailwindCss()}@tailwind utilities;`)).build(names);
  const bare = (await compile(`${foundationCss()}@tailwind utilities;`)).build(names);
  for (const css of [inline, bare])
    for (const id of TYPE_IDS) {
      const rule = css.split(`.type-${id} {`)[1]?.split("}")[0] ?? "";
      expect(rule, id).toContain(FONTS[TYPE[id].font].family);
    }
});
