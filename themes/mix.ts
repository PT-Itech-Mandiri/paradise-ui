import { parse } from "../cli/colour.ts";

export type Lab = [L: number, a: number, b: number];
export function toOklab(hex: string): Lab {
  const c = parse(hex);
  if (!c) throw new Error(`${hex} is not a colour`);
  const [r, g, b] = c.map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)) as [
    number,
    number,
    number,
    number,
  ];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
export const hexOf = ([L, a, b]: Lab) => {
  const c = parse(`oklab(${L.toFixed(5)} ${a.toFixed(5)} ${b.toFixed(5)})`) ?? [0, 0, 0, 1];
  return `#${c
    .slice(0, 3)
    .map((n) =>
      Math.round(n * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`.toUpperCase();
};
/** `color-mix(in oklab, a share, b)` as a browser does it. */
export function mix(a: string, share: number, b: string): string {
  const [x, y] = [toOklab(a), toOklab(b)];
  const at = (i: 0 | 1 | 2) => x[i] * share + y[i] * (1 - share);
  return hexOf([at(0), at(1), at(2)]);
}
