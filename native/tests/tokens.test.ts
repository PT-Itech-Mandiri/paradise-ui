import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { mix } from "@/registry/paradise/lib/colour";
import { makeTheme } from "@/registry/paradise/lib/theme";
import { type AccentId, ACCENTS, COLOURS, type StyleId } from "@/registry/paradise/lib/themes";

const LOOKS = (Object.keys(COLOURS) as StyleId[]).flatMap((style) =>
  (["light", "dark"] as const).flatMap((mode) =>
    (Object.keys(ACCENTS) as AccentId[]).map((accent) => ({ style, mode, accent, density: null })),
  ),
);
test("the values are those of the shared tokens", () => {
  const said = execFileSync("node", ["tools/tokens.mts", "check"], { cwd: join(__dirname, "..") });
  expect(String(said)).toMatch("holds the values");
});
test("no colour of a theme is a name that was not found", () => {
  for (const look of LOOKS) {
    const t = makeTheme(look);
    for (const c of [...Object.values(t.colors), ...Object.values(t.ink)])
      expect(c).toMatch(/^(#[0-9a-f]{6}([0-9a-f]{2})?|transparent)$/);
    for (const s of Object.values(t.shadow))
      if (s) expect(s).toMatch(/^((inset )?(-?[\d.]+px ){4}#[0-9a-f]{6,8}(, )?)+$/);
  }
});
/** The shared tokens are held to their contrast where they are made. These are the pairs that only a finger brings about. */
test("words stay readable while a finger is on them", () => {
  const light = (hex: string) =>
    [1, 3, 5]
      .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
      .reduce((n, x, i) => n + x * [0.2126, 0.7152, 0.0722][i]!, 0);
  const poor = LOOKS.flatMap((look) => {
    const c = makeTheme(look).colors;
    return (
      [
        ["primaryForeground", "primaryHover"],
        ["secondaryForeground", "secondaryHover"],
        ["destructive", "destructiveSoftHover"],
        ["foreground", "accent"],
        ["mutedForeground", "accent"],
      ] as const
    ).flatMap(([front, back]) => {
      const [a, b] = [light(c[front]), light(c[back])];
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      return ratio < 4.5
        ? [`${look.style} ${look.mode} ${front} on ${back}: ${ratio.toFixed(2)}`]
        : [];
    });
  });
  expect([...new Set(poor)]).toEqual([]);
});
test("two colours mix as they do on the web", () => {
  expect(mix("#d8141c", 1, "#000000")).toBe("#d8141c");
  // The side of a cap in Console, as the shared tokens hold it for the web.
  expect(mix("#fbf9f5", 0.72, "#2a1d10")).toBe("#bbb5ae");
});
