import { type Ctx, TAU } from "./kit";
/** Outlines written down as arcs, so the same one can be filled, stroked, measured and tested. */
export type Arc = readonly [
  x: number,
  y: number,
  rx: number,
  ry: number,
  turn: number,
  from: number,
  to: number,
];
/** Arcs joined by straight lines, closed. Outlines run clockwise and holes the other way. */
export type Contour = readonly Arc[];
/** A corner and how round it is. */
export type Corner = readonly [x: number, y: number, r?: number];
export type Point = readonly [x: number, y: number];
export type Circle = { x: number; y: number; r: number };

/** The outline through these corners, each rounded with a true arc. */
export const corners = (...p: readonly Corner[]): Contour =>
  p.map(([x, y, r = 0], i) => {
    const [ax, ay] = p[(i + p.length - 1) % p.length]!;
    const [bx, by] = p[(i + 1) % p.length]!;
    const a = Math.atan2(y - ay, x - ax);
    const turn = Math.atan2(
      Math.sin(Math.atan2(by - y, bx - x) - a),
      Math.cos(Math.atan2(by - y, bx - x) - a),
    );
    const side = Math.sign(turn);
    const back = r * Math.tan(Math.abs(turn) / 2);
    const from = a - (side * Math.PI) / 2;
    return [
      x - Math.cos(a) * back - Math.cos(from) * r,
      y - Math.sin(a) * back - Math.sin(from) * r,
      r,
      r,
      0,
      from,
      from + turn,
    ];
  });
export const reversed = (o: Contour): Contour =>
  o.map(([x, y, rx, ry, k, a, b]) => [x, y, rx, ry, k, b, a] as const).reverse();
export const ellipse = (x: number, y: number, rx: number, ry = rx): Contour => [
  [x, y, rx, ry, 0, 0, TAU],
];
export const hole = (x: number, y: number, rx: number, ry = rx) => reversed(ellipse(x, y, rx, ry));
/** The right side from top to bottom, and its mirror image. */
export const mirrorX = (...p: readonly Corner[]) =>
  corners(
    ...p,
    ...p
      .filter((q) => q[0])
      .map(([x, y, r]) => [-x, y, r] as const)
      .reverse(),
  );
/** The upper side from left to right, and its mirror image. */
export const mirrorY = (...p: readonly Corner[]) =>
  corners(
    ...p,
    ...p
      .filter((q) => q[1])
      .map(([x, y, r]) => [x, -y, r] as const)
      .reverse(),
  );
export const turned = (o: Contour, k: number): Contour =>
  o.map(([x, y, rx, ry, t, a, b]) => [
    x * Math.cos(k) - y * Math.sin(k),
    x * Math.sin(k) + y * Math.cos(k),
    rx,
    ry,
    t + k,
    a,
    b,
  ]);
const at = ([x, y, rx, ry, k, a, b]: Arc, q: number): Point => {
  const [u, v] = [Math.cos(a + (b - a) * q) * rx, Math.sin(a + (b - a) * q) * ry];
  return [x + u * Math.cos(k) - v * Math.sin(k), y + u * Math.sin(k) + v * Math.cos(k)];
};
/** Puts the outlines on the pen; with `open` they are lines with two ends. */
export function trace(c: Ctx, outlines: readonly Contour[], open = false) {
  for (const o of outlines) {
    c.moveTo(...at(o[0]!, 0));
    for (const s of o)
      if (s[2]) c.ellipse(s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[6] < s[5]);
      else c.lineTo(s[0], s[1]);
    if (!open) c.closePath();
  }
}
/** The outline as points, close enough to measure with. */
export const points = (o: Contour, step = 0.2): Point[] =>
  o.flatMap((s) => {
    const n = s[2] ? Math.max(2, Math.ceil(Math.abs(s[6] - s[5]) / step)) : 1;
    return Array.from({ length: n + 1 }, (_, i) => at(s, i / n));
  });
/** The smallest circle around these points. */
export function around(p: readonly Point[]): Circle {
  let [x, y] = p[0]!;
  const far = () =>
    p.reduce((a, b) => (Math.hypot(b[0] - x, b[1] - y) > Math.hypot(a[0] - x, a[1] - y) ? b : a));
  for (let i = 1; i < 4000; i++) {
    const [u, v] = far();
    x += (u - x) / (i + 1);
    y += (v - y) / (i + 1);
  }
  // To a tenth, so a sign with a middle turns about exactly that.
  [x, y] = [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
  const [u, v] = far();
  return { x, y, r: Math.hypot(u - x, v - y) };
}
/** The same outline, `s` times as large and turned, about (x, y). */
export const placed = (o: Contour, x: number, y: number, s = 1, turn = 0): Contour =>
  turned(o, turn).map(([u, v, rx, ry, k, a, b]) => [x + u * s, y + v * s, rx * s, ry * s, k, a, b]);
