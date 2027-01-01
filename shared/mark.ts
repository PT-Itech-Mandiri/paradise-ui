/** The company mark, on its own 652 x 582 grid. */
export const MARK_W = 652;
export const MARK_H = 582;
const OUTER = [
  0, 120, 326, 0, 652, 120, 652, 237, 554, 201, 554, 500, 652, 535, 652, 582, 0, 582, 0, 535, 97,
  500, 97, 201, 0, 237,
];
const ROOF = [228, 153, 326, 116, 424, 153, 424, 196, 326, 160, 228, 196];
const DOOR = [228, 281, 326, 238, 424, 279, 424, 496, 228, 496];
const RINGS = [OUTER, ROOF, DOOR];
export const MARK_PATH = RINGS.map(
  (r) =>
    `M${r.reduce<string[]>((a, v, i) => (i % 2 ? a : [...a, `${v} ${r[i + 1]}`]), []).join("L")}Z`,
).join("");
/** The corners of the mark `h` high about 0, 0: its outline clockwise, then its holes the other way. */
export const markCorners = (h: number) =>
  RINGS.map((r, k) => {
    const s = h / MARK_H;
    const p = Array.from(
      { length: r.length / 2 },
      (_, i) => [(r[i * 2]! - MARK_W / 2) * s, (r[i * 2 + 1]! - MARK_H / 2) * s] as const,
    );
    return k ? p.reverse() : p;
  });
