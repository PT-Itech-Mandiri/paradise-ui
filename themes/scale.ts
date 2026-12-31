import { parse } from "../cli/colour.ts";
import { type AccentId, accentColours, type Mode, styleColours } from "./colours.ts";
/**
 * The colours as rows of steps, 50 to 950. The colours the accents, signals and charts use are steps as they are,
 * taken from colours.ts, and the ones between are mixed from their neighbours in OKLab. So a row can never drift from the parts.
 */
export const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type Step = (typeof STEPS)[number];
export const SCALE_IDS = ["red", "orange", "yellow", "teal", "navy"] as const;
export type ScaleId = (typeof SCALE_IDS)[number];
export type Swatch = { step: Step; hex: string; pinned: boolean };

const accent = (id: AccentId, mode: Mode, what: string) => accentColours(id, mode)[what] ?? "";
const signal = (mode: Mode, what: string) => styleColours("lobby", mode)[what] ?? "";
type Pins = Partial<Record<Step, string>>;
export const PINS: Record<ScaleId, Pins> = {
  red: {
    100: signal("light", "destructive-soft"),
    300: accent("red", "dark", "link"),
    400: accent("red", "dark", "primary-hover"),
    500: accent("red", "dark", "primary"),
    600: accent("red", "light", "primary"),
    700: accent("red", "light", "primary-hover"),
    900: signal("dark", "destructive-soft"),
  },
  orange: {
    100: signal("light", "warning-soft"),
    300: accent("orange", "dark", "primary-hover"),
    400: accent("orange", "dark", "primary"),
    500: accent("orange", "light", "primary"),
    600: signal("light", "chart-2"),
    700: accent("orange", "light", "link"),
    900: signal("dark", "warning-soft"),
  },
  yellow: {
    200: styleColours("pop", "light").accent ?? "",
    400: signal("dark", "chart-4"),
    600: signal("light", "chart-4"),
  },
  teal: {
    100: signal("light", "success-soft"),
    300: accent("teal", "dark", "primary"),
    400: signal("dark", "chart-3"),
    500: signal("light", "chart-3"),
    600: accent("teal", "light", "primary"),
    700: accent("teal", "light", "primary-hover"),
    900: signal("dark", "success-soft"),
  },
  navy: {
    100: signal("light", "info-soft"),
    200: accent("navy", "dark", "primary-hover"),
    300: accent("navy", "dark", "primary"),
    700: accent("navy", "light", "primary"),
    800: accent("navy", "light", "primary-hover"),
  },
};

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
const round = (n: number, d: number) => {
  const v = Number(n.toFixed(d));
  return v === 0 ? 0 : v;
};
/** `oklch(0.553 0.217 27.1)`, as CSS writes it. */
export function oklch(hex: string): string {
  const [L, a, b] = toOklab(hex);
  const c = Math.hypot(a, b);
  const h = c < 0.0005 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  return `oklch(${round(L, 4)} ${round(c, 4)} ${round(h, 2)})`;
}
const hexOf = ([L, a, b]: Lab) => {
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
/** Beyond the last pin a row runs on towards nearly white and nearly black, keeping its hue and losing its strength. */
const END = { light: 0.975, dark: 0.2 };
export function scale(id: ScaleId): Swatch[] {
  const pins = PINS[id];
  const at = STEPS.map((s) => (pins[s] ? toOklab(pins[s]) : null));
  const first = at.findIndex(Boolean);
  const last = at.findLastIndex(Boolean);
  const [a, b] = [at[first] as Lab, at[last] as Lab];
  const toward = (c: Lab, L: number, keep: number): Lab => [L, c[1] * keep, c[2] * keep];
  if (first > 0) at[0] = toward(a, END.light, (1 - END.light) / (1 - a[0]));
  if (last < STEPS.length - 1)
    at[STEPS.length - 1] = toward(b, END.dark, Math.min(1, END.dark / b[0]) * 0.8);
  const known = at.flatMap((c, i) => (c ? [i] : []));
  return STEPS.map((step, i) => {
    const pin = pins[step];
    if (pin) return { step, hex: pin.toUpperCase(), pinned: true };
    const from = known.findLast((k) => k <= i) ?? 0;
    const to = known.find((k) => k >= i) ?? from;
    const [x, y] = [at[from] as Lab, at[to] as Lab];
    const t = to === from ? 0 : (i - from) / (to - from);
    const mix = (n: 0 | 1 | 2) => x[n] + (y[n] - x[n]) * t;
    return { step, hex: hexOf([mix(0), mix(1), mix(2)]), pinned: false };
  });
}
/** `pd-red-600` and so on. Tailwind has a red of its own, and an app that uses it keeps it. */
export const scaleVars = (): Record<string, string> =>
  Object.fromEntries(
    SCALE_IDS.flatMap((id) => scale(id).map(({ step, hex }) => [`pd-${id}-${step}`, hex])),
  );
