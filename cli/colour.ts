/** Colours as people write them in CSS, and how far two of them are apart. */
export type Rgb = [r: number, g: number, b: number, a: number];
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const part = (s: string, whole = 1) =>
  s === "none" ? 0 : s.endsWith("%") ? (Number.parseFloat(s) / 100) * whole : Number.parseFloat(s);

function oklab(L: number, a: number, b: number): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const out = (x: number) => clamp(x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
  return [
    out(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    out(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    out(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}
function hsl(h: number, s: number, l: number): [number, number, number] {
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)];
}
export function parse(text: string): Rgb | null {
  const t = text.trim().toLowerCase().replaceAll("_", " ");
  if (t === "white") return [1, 1, 1, 1];
  if (t === "black") return [0, 0, 0, 1];
  const hex = /^#([0-9a-f]{3,8})$/.exec(t)?.[1];
  if (hex) {
    if (hex.length === 5 || hex.length === 7) return null;
    const full = hex.length < 6 ? hex.replaceAll(/./g, "$&$&") : hex;
    const n = (at: number) => Number.parseInt(full.slice(at, at + 2), 16) / 255;
    return [n(0), n(2), n(4), full.length === 8 ? n(6) : 1];
  }
  const f = /^(rgba?|hsla?|oklch|oklab)\(([^()]*)\)$/.exec(t);
  if (!f) return null;
  const v = (f[2] ?? "").split(/[\s,/]+/).filter(Boolean);
  if (v.length < 3 || v.some((x) => !/^(none|[-+.\d]+(deg|%)?)$/.test(x))) return null;
  const [a = "", b = "", c = "", d = "1"] = v;
  const alpha = clamp(part(d));
  const rgb: [number, number, number] = f[1]?.startsWith("rgb")
    ? [clamp(part(a, 255) / 255), clamp(part(b, 255) / 255), clamp(part(c, 255) / 255)]
    : f[1]?.startsWith("hsl")
      ? hsl(
          part(a),
          b.endsWith("%") ? part(b) : part(b) / 100,
          c.endsWith("%") ? part(c) : part(c) / 100,
        )
      : f[1] === "oklab"
        ? oklab(part(a), part(b, 0.4), part(c, 0.4))
        : oklab(
            part(a),
            part(b, 0.4) * Math.cos((part(c) * Math.PI) / 180),
            part(b, 0.4) * Math.sin((part(c) * Math.PI) / 180),
          );
  return [...rgb, alpha];
}
export const hexOf = ([r, g, b, a]: Rgb) =>
  `#${[r, g, b, ...(a < 1 ? [a] : [])]
    .map((n) =>
      Math.round(n * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
/** `front` seen on a solid `back`. */
export const over = (front: Rgb, back: Rgb): Rgb => {
  const mix = (f: number, b: number) => f * front[3] + b * (1 - front[3]);
  return [mix(front[0], back[0]), mix(front[1], back[1]), mix(front[2], back[2]), 1];
};
const light = ([r, g, b]: Rgb) => {
  const f = (x: number) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
export function contrast(a: Rgb, b: Rgb) {
  const [x, y] = [light(a), light(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
