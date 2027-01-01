import { type Ctx, TAU } from "./kit";
import {
  type Contour,
  type Corner,
  corners,
  ellipse,
  hole,
  mirrorX,
  mirrorY,
  reversed,
  trace,
  turned,
} from "./shape";
/**
 * The materials as one-colour signs. Each is a single outline, with holes you see through, so it works filled or as an
 * even line, on any ground, as a stamp or cut in vinyl. About 0, 0, within a circle of radius 56.
 */
export const ICON_IDS = [
  "flange",
  "elbow",
  "valve",
  "tee",
  "gasket",
  "reducer",
  "bolt",
  "weldneck",
  "cap",
  "wheel",
  "ubend",
  "nut",
  "olet",
  "cross",
  "blind",
  "pipe",
] as const;
export type IconId = (typeof ICON_IDS)[number];
/** Every lip is 12 thick and stands 8 out of the body: round outside, and round again where it meets the body. */
const R = 4;
const LIP = 12;
/** An open end with its lip, pointing to `turn` quarter turns from the right. `long` is from the middle to the face. */
const end = (turn: number, long: number, half: number, x = 0, y = 0): Corner[] => {
  const [c, s] = [Math.cos((turn * TAU) / 4), Math.sin((turn * TAU) / 4)];
  const [a, b, w] = [long - LIP, long, half + R * 2];
  return (
    [
      [a, -half],
      [a, -w],
      [b, -w],
      [b, w],
      [a, w],
      [a, half],
    ] as const
  ).map(([u, v]) => [x + u * c - v * s, y + u * s + v * c, R]);
};
const boltHoles = (n: number, r: number, d: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5) / n) * TAU;
    return hole(Math.cos(a) * r, Math.sin(a) * r, d);
  });
/** Curved slots with round ends, `n` around a circle of radius `r`, the solid between them `rest` wide. */
const slots = (n: number, r: number, half: number, rest: number): Contour[] =>
  Array.from({ length: n }, (_, i) => {
    const gap = (rest / 2 + half) / r;
    const a = (i / n) * TAU - TAU / 4 + gap;
    const b = ((i + 1) / n) * TAU - TAU / 4 - gap;
    const cap = (k: number, from: number) =>
      [Math.cos(k) * r, Math.sin(k) * r, half, half, 0, from, from + TAU / 2] as const;
    return reversed([
      [0, 0, r + half, r + half, 0, a, b],
      cap(b, b),
      [0, 0, r - half, r - half, 0, b, a],
      cap(a, a + TAU / 2),
    ]);
  });
/** What is left open between the spokes of a wheel: rounded in all four corners, along the rim and along the hub. */
const windows = (n: number, rim: number, hub: number, spoke: number, f: number): Contour[] =>
  Array.from({ length: n }, (_, i) => {
    const q = TAU / 4;
    const a = (i / n) * TAU - q;
    const b = a + TAU / n;
    const lean = (r: number) => Math.asin((spoke + f) / r);
    const [o, h] = [lean(rim - f), lean(hub + f)];
    const round = (r: number, k: number, from: number, to: number) =>
      [Math.cos(k) * r, Math.sin(k) * r, f, f, 0, from, to] as const;
    return reversed([
      round(rim - f, a + o, a - q, a + o),
      [0, 0, rim, rim, 0, a + o, b - o],
      round(rim - f, b - o, b - o, b + q),
      round(hub + f, b - h, b + q, b - h + q * 2),
      [0, 0, hub, hub, 0, b - h, a + h],
      round(hub + f, a + h, a + h + q * 2, a + q * 3),
    ]);
  });
/** How far the pipe leans. */
export const TILT = -TAU / 10;
export type ShapeId = IconId | "elbow45" | "coupling";
/** The outline first, then its holes. */
export const SHAPES: Record<ShapeId, readonly Contour[]> = {
  flange: [ellipse(0, 0, 46), hole(0, 0, 18), ...boltHoles(8, 32.5, 5.4)],
  blind: [ellipse(0, 0, 46), ...boltHoles(8, 32.5, 5.4)],
  gasket: [ellipse(0, 0, 46), hole(0, 0, 19), ...slots(3, 33, 2.8, 8)],
  wheel: [ellipse(0, 0, 46), hole(0, 0, 5.4), ...windows(5, 35, 14, 4.4, R)],
  nut: [
    corners(
      ...Array.from({ length: 6 }, (_, i): Corner => {
        const a = (i / 6) * TAU;
        return [Math.cos(a) * 48, Math.sin(a) * 48, 9];
      }),
    ),
    hole(0, 0, 19),
  ],
  elbow: [
    corners(...end(3, 54, 17, 14, 14), [31, 31, 55], ...end(2, 54, 17, 14, 14), [-3, -3, 21]),
  ],
  elbow45: [
    corners(...end(3.5, 44, 17, 6, 10), [13, 27, 56], ...end(2, 44, 17, 6, 10), [-1, -7, 22]),
  ],
  tee: [
    corners(
      ...end(3, 54, 16, 0, 13),
      [16, -4, 9],
      ...end(0, 45, 17, 0, 13),
      ...end(2, 45, 17, 0, 13),
      [-16, -4, 9],
    ),
  ],
  cross: [
    corners(
      ...end(3, 45, 16),
      [16, -16, 9],
      ...end(0, 45, 16),
      [16, 16, 9],
      ...end(1, 45, 16),
      [-16, 16, 9],
      ...end(2, 45, 16),
      [-16, -16, 9],
    ),
  ],
  reducer: [
    mirrorY(
      [-45, -38, R],
      [-33, -38, R],
      [-33, -30, R],
      [-17, -30, 22],
      [14, -15, 22],
      [33, -15, R],
      [33, -23, R],
      [45, -23, R],
    ),
  ],
  cap: [mirrorX([19, -31, 34], [36, -12, 25], [36, 16, R], [44, 16, R], [44, 28, R])],
  ubend: [
    mirrorX(
      [38, -41, 38],
      [38, 27, R],
      [46, 27, R],
      [46, 39, R],
      [4, 39, R],
      [4, 27, R],
      [12, 27, R],
      [12, -15, 12],
    ),
  ],
  olet: [
    mirrorX(
      [24, -40, R],
      [24, -28, R],
      [16, -28, R],
      [16, 6, 26],
      [46, 22, 5],
      [46, 37, R],
      [0, 19, 90],
    ),
  ],
  valve: [
    mirrorX(
      [27, -45, 5],
      [27, -35, 5],
      [5, -35, R],
      [5, -22, R],
      [16, -22, R],
      [16, -3, 9],
      [33, -3, R],
      [33, -11, R],
      [45, -11, R],
      [45, 39, R],
      [33, 39, R],
      [33, 31, R],
    ),
  ],
  weldneck: [
    mirrorY(
      [-42, -15, R],
      [-24, -15, 16],
      [2, -27, 8],
      [10, -27, R],
      [10, -45, R],
      [27, -45, R],
      [27, -26, R],
      [37, -26, R],
    ),
  ],
  bolt: [
    turned(
      mirrorY(
        [-48, -23, 5],
        [-28, -23, 5],
        [-28, -11, R],
        [2, -11, 3],
        ...[0, 1, 2, 3].flatMap((i): Corner[] => [
          [6 + i * 10, -7, 3],
          [11 + i * 10, -11.5, 3],
        ]),
        [48, -6, R],
      ),
      -TAU / 8,
    ),
  ],
  coupling: [
    mirrorY([-46, -17, R], [-26, -17, R], [-26, -27, R], [26, -27, R], [26, -17, R], [46, -17, R]),
  ],
  pipe: [
    turned(
      [
        [31, 0, 14.5, 23, 0, -TAU / 4, TAU / 4],
        [-33, 0, 14.5, 23, 0, TAU / 4, (TAU * 3) / 4],
      ],
      TILT,
    ),
    turned(hole(31, 0, 8.5, 16), TILT),
  ],
};
const put = (c: Ctx, id: IconId) => {
  c.beginPath();
  trace(c, SHAPES[id]);
};
/** One sign, filled. */
export function icon(c: Ctx, id: IconId, colour: string) {
  put(c, id);
  c.fillStyle = colour;
  c.fill();
}
/** The same outline as an even line. */
export function iconLine(c: Ctx, id: IconId, colour: string, w = 3) {
  put(c, id);
  c.strokeStyle = colour;
  c.lineWidth = w;
  c.lineJoin = c.lineCap = "round";
  c.stroke();
}
