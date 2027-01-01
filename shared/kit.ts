/** Flat drawing helpers in the lobby's style: flat tones, one cool shade step, no outlines. */
export type Ctx = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;
export const SIDES = [-1, 1] as const;
export const lite = false;
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const clamp01 = (v: number) => clamp(v, 0, 1);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (t: number) => {
  const k = clamp01(t);
  return k * k * (3 - 2 * k);
};
const rgb = (h: string) => {
  const n = Number.parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
};
const hex = (r: number, g: number, b: number) =>
  `#${((Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).padStart(6, "0")}`;
/** Toward the cool ink every shadow in the lobby leans to. */
export const celShade = (h: string, k: number) => mix(h, "INK", k);
export const lighten = (h: string, k: number) => mix(h, "#ffffff", k);
export function mix(a: string, b: string, t: number): string {
  const [r, g, bl] = rgb(a);
  const [R, G, B] = rgb(b === "INK" ? CEL : b);
  return hex(r + (R - r) * t, g + (G - g) * t, bl + (B - bl) * t);
}
export const alpha = (h: string, a: number) => {
  const [r, g, b] = rgb(h);
  return `rgba(${r},${g},${b},${a})`;
};
export function oval(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, rot = 0) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU);
  c.fill();
}
export function stroke(c: Ctx, colour: string, w: number, ...p: number[]) {
  c.strokeStyle = colour;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(p[0]!, p[1]!);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i]!, p[i + 1]!);
  c.stroke();
}
export function arc3(
  c: Ctx,
  colour: string,
  w: number,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
) {
  c.strokeStyle = colour;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x0, y0);
  c.quadraticCurveTo(cx, cy, x1, y1);
  c.stroke();
}
export function poly(c: Ctx, fill: string | CanvasGradient, ...p: number[]) {
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(p[0]!, p[1]!);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i]!, p[i + 1]!);
  c.closePath();
  c.fill();
}
export function soft(
  c: Ctx,
  fill: string | CanvasGradient,
  pts: readonly number[],
  x = 0,
  y = 0,
  sx = 1,
  sy = sx,
) {
  const n = pts.length / 2;
  c.fillStyle = fill;
  c.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i % n) * 2;
    const b = ((i + 1) % n) * 2;
    const mx = x + ((pts[a]! + pts[b]!) / 2) * sx;
    const my = y + ((pts[a + 1]! + pts[b + 1]!) / 2) * sy;
    if (i === 0) c.moveTo(mx, my);
    else c.quadraticCurveTo(x + pts[a]! * sx, y + pts[a + 1]! * sy, mx, my);
  }
  c.closePath();
  c.fill();
}
export function box(
  c: Ctx,
  fill: string | CanvasGradient,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | number[] = 0,
) {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
export function vgrad(c: Ctx, y0: number, y1: number, ...stops: string[]) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
}
export function rgrad(c: Ctx, x: number, y: number, r: number, ...stops: string[]) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
}
/** The same number for the same input, 0..1. */
export const hash = (i: number, j = 0) => {
  const s = Math.sin(i * 127.1 + j * 311.7 + 13.7) * 43758.5453;
  return s - Math.floor(s);
};
export function at(c: Ctx, x: number, y: number, s: number, rot: number, body: () => void) {
  c.save();
  c.translate(x, y);
  if (rot) c.rotate(rot);
  c.scale(s, s);
  body();
  c.restore();
}
const CEL = "#2c1e52";
