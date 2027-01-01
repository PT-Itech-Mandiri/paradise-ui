type Three = readonly [number, number, number];
const rgb = (hex: string): Three => {
  const n = Number.parseInt(hex.slice(1, 7), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const line = (x: number) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
const curve = (x: number) => (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055);
function oklab(hex: string): Three {
  const [r, g, b] = rgb(hex).map((x) => line(x / 255)) as unknown as Three;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
/** `color-mix(in oklab, a share, b)` of the web, for two colours written as `#rrggbb`. */
export function mix(a: string, share: number, b: string): string {
  const [x, y] = [oklab(a), oklab(b)];
  const at = (i: 0 | 1 | 2) => x[i] * share + y[i] * (1 - share);
  const [L, A, B] = [at(0), at(1), at(2)];
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return `#${[
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
    .map((c) =>
      Math.round(Math.min(1, Math.max(0, curve(Math.max(0, c)))) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}
/** A colour seen through. */
export const seen = (hex: string, share: number) =>
  `${hex.slice(0, 7)}${Math.round(share * 255)
    .toString(16)
    .padStart(2, "0")}`;
