import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vite-plus/test";
import { contrast } from "../shared/contrast";
import { ACCENT_IDS, accentColours, STYLE_IDS, styleColours } from "../themes/colours";
import { type Lab, toOklab } from "../themes/scale";

/** Two colours that touch look like one below this. The distance is the one of OKLab, where white to black is 1. */
const LEAST = 0.04;
const read = (f: string) => readFileSync(join(__dirname, "../registry/paradise/ui", f), "utf8");
const apart = (a: Lab, b: Lab) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mix = (a: Lab, b: Lab, t: number): Lab => [
  a[0] * t + b[0] * (1 - t),
  a[1] * t + b[1] * (1 - t),
  a[2] * t + b[2] * (1 - t),
];
const LOOKS = STYLE_IDS.flatMap((style) =>
  (["light", "dark"] as const).map((mode) => {
    const colours = styleColours(style, mode);
    return { style, mode, colours, of: (name: string) => toOklab(colours[name] ?? "") };
  }),
);

/** How much of the lead colour a chosen row has is read from the table itself. */
const SHARE =
  Number(
    /data-selected\]\]:bg-\[color-mix\(in_oklab,var\(--link\)_(\d+)%/.exec(read("table.tsx"))?.[1],
  ) / 100;
const lost = (badge: string, least: number) =>
  LOOKS.flatMap(({ style, mode, of }) => {
    const rows: [string, Lab][] = [
      ["a card", of("card")],
      ["what opens", of("popover")],
      ["the row under the pointer", of("accent")],
      ...ACCENT_IDS.map((id): [string, Lab] => [
        `a chosen row in ${id}`,
        mix(toOklab(accentColours(id, mode).link ?? ""), of("card"), SHARE),
      ]),
    ];
    return rows
      .filter(([, ground]) => apart(of(badge), ground) < least)
      .map(([what]) => `${style} ${mode}: ${badge} vanishes on ${what}`);
  });

test("a neutral badge stays apart from every row it can stand on", () => {
  expect(read("badge.tsx")).toContain('neutral: "bg-tag ');
  expect(SHARE).toBeGreaterThan(0);
  expect(read("table.tsx")).toContain("[&>tr:hover]:bg-accent");
  expect(lost("tag", LEAST)).toEqual([]);
});
// Its word has the colour too, so the ground may be a little nearer.
test.each(["success", "warning", "info", "destructive"])(
  "so does a badge for %s, and its word is read",
  (name) => {
    expect(read("badge.tsx")).toContain(`${name}: "bg-${name}-soft text-${name}"`);
    expect(lost(`${name}-soft`, 0.03)).toEqual([]);
    const pale = LOOKS.filter(
      ({ colours }) => contrast(colours[name] ?? "", colours[`${name}-soft`] ?? "") < 4.5,
    );
    expect(pale.map(({ style, mode }) => `${style} ${mode}`)).toEqual([]);
  },
);
test("the second button does not look like the one without a ground", () => {
  const button = read("button.tsx");
  expect(button).toMatch(/secondary: cn\(\s*raised,\s*"[^"]*\bbg-secondary\b/);
  // At rest it has no ground and no line, so it looks like whatever it stands on.
  expect(button).toMatch(/ghost:\s*"text-foreground hover:/);
  const same = LOOKS.flatMap(({ style, mode, of }) =>
    ["background", "card", "popover"]
      .filter((ground) => apart(of("secondary"), of(ground)) < LEAST)
      .map((ground) => `${style} ${mode}: the second button is lost on ${ground}`),
  );
  expect(same).toEqual([]);
});
