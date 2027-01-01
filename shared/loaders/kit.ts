import type { Ctx } from "../kit";
import { type Contour, trace } from "../shape";
import { SvgCtx } from "../svgctx";
/**
 * Small moving pictures, described once and written out as CSS with SVG, as a React file and as Lottie. Only transforms,
 * opacity and the offset of a dash ever change, and each changes in a group of its own.
 */
export type Ease = "line" | "soft" | "out" | "in" | "over";
const CURVES: Record<Ease, readonly [number, number, number, number]> = {
  line: [0, 0, 1, 1],
  soft: [0.65, 0, 0.35, 1],
  out: [0.22, 1, 0.36, 1],
  in: [0.5, 0, 0.75, 0],
  over: [0.34, 1.45, 0.64, 1],
};
/** When in the loop, 0..1, the value there, and how it goes on to the next. */
export type Key = readonly [at: number, value: number, ease?: Ease];
export type Track = {
  /** `draw` is how much of a line is there, 0..1. */
  what: "x" | "y" | "turn" | "size" | "wide" | "tall" | "fade" | "draw";
  keys: readonly Key[];
  /** Times round in one loop, and how far ahead it starts, as a part of its own round. */
  times?: number;
  ahead?: number;
  /** The value when nothing moves; the first one otherwise. */
  rest?: number;
};
export type Tone = 1 | 2 | 3;
export type Part = {
  shape?: readonly Contour[];
  fill?: Tone | "none";
  /** A line of this width instead of a fill; `ends` with two ends instead of a closed one. */
  line?: number;
  ends?: boolean;
  butt?: boolean;
  opacity?: number;
  /** What it turns and grows about, and how it is turned before anything moves. */
  about?: readonly [number, number];
  turned?: number;
  moves?: readonly Track[];
  /** Cut to this shape. */
  within?: readonly Contour[];
  /** A name for the value to act on. */
  name?: string;
  parts?: readonly Part[];
};
export type Palette = readonly [string, string, string];
export type Spinner = {
  id: string;
  name: string;
  about: string;
  seconds: number;
  box?: readonly [number, number, number, number];
  colours: Palette;
  parts: readonly Part[];
  /** Styles for when a value 0..1 is given as `--pm-value`; `&` stands for the spinner. */
  value?: string;
};
export const num = (v: number, d = 2) => String(+v.toFixed(d)).replace(/^(-?)0\./, "$1.");
/** Path data with fewer digits. */
export const short = (d: string, n = 2) =>
  d.replace(/-?\d+\.\d+/g, (v) => num(+v, n)).replace(/ -/g, "-");
export const pathOf = (shape: readonly Contour[], open = false) => {
  const p = new SvgCtx();
  trace(p as unknown as Ctx, shape, open);
  return short(p.d).replace(/ZZ/g, "Z");
};
const curve = ([a, b, c, d]: readonly [number, number, number, number], x: number) => {
  const at = (p: number, q: number, t: number) =>
    3 * p * t * (1 - t) ** 2 + 3 * q * t * t * (1 - t) + t ** 3;
  let [lo, hi] = [0, 1];
  for (let i = 0; i < 30; i++) {
    const m = (lo + hi) / 2;
    if (at(a, c, m) < x) lo = m;
    else hi = m;
  }
  return at(b, d, (lo + hi) / 2);
};
/** The value of a track at a moment of the loop, 0..1. */
export function valueAt({ keys, times = 1, ahead = 0 }: Track, q: number) {
  let t = q * times + ahead;
  t = q === 1 && Number.isInteger(times + ahead) ? 1 : t - Math.floor(t);
  const i = keys.findIndex((k) => k[0] > t);
  if (i < 0) return keys.at(-1)![1];
  if (i === 0) return keys[0]![1];
  const [a, b] = [keys[i - 1]!, keys[i]!];
  return a[1] + (b[1] - a[1]) * curve(CURVES[a[2] ?? "soft"], (t - a[0]) / (b[0] - a[0]));
}
const css = (what: Track["what"], v: number) => {
  switch (what) {
    case "x":
      return `transform:translateX(${num(v)}px)`;
    case "y":
      return `transform:translateY(${num(v)}px)`;
    case "turn":
      return `transform:rotate(${num(v)}deg)`;
    case "size":
      return `transform:scale(${num(v, 3)})`;
    case "wide":
      return `transform:scaleX(${num(v, 3)})`;
    case "tall":
      return `transform:scaleY(${num(v, 3)})`;
    case "fade":
      return `opacity:${num(v, 3)}`;
    case "draw":
      return `stroke-dashoffset:${num(1 - v, 3)}`;
  }
};
const bezier = (e: Ease) =>
  e === "line" ? "linear" : `cubic-bezier(${CURVES[e].map((v) => num(v)).join(",")})`;
/** Collects the styles of one picture: a class for every movement, the same one for the same movement. */
export class Sheet {
  private frames = new Map<string, string>();
  private rules = new Map<string, string>();
  readonly root: string;
  readonly seconds: number;
  // Written out, because Node reads this file as it is when Paradise UI makes its loaders from it.
  constructor(root: string, seconds: number) {
    this.root = root;
    this.seconds = seconds;
  }
  move(t: Track) {
    const body = t.keys
      .map(([at, v, e = "soft"], i) => {
        const last = i === t.keys.length - 1;
        return `${num(at * 100)}%{${css(t.what, v)}${last ? "" : `;animation-timing-function:${bezier(e)}`}}`;
      })
      .join("");
    let frames = this.frames.get(body);
    if (!frames) this.frames.set(body, (frames = `${this.root}-${this.frames.size + 1}`));
    const long = this.seconds / (t.times ?? 1);
    const rule = `${css(t.what, t.rest ?? t.keys[0]![1])};animation:${frames} calc(${num(long, 3)}s/var(--pm-speed,1)) linear infinite${
      t.ahead ? `;animation-delay:calc(${num(-t.ahead * long, 3)}s/var(--pm-speed,1))` : ""
    }`;
    let name = this.rules.get(rule);
    if (!name) this.rules.set(rule, (name = `a${this.rules.size + 1}`));
    return `m ${name}`;
  }
  /** `calm` is what is left for those who asked for less motion: everything at rest, the whole breathing slowly. */
  text(calm = "") {
    const r = `.${this.root}`;
    return [
      `${r} .m{transform-origin:0 0;will-change:transform,opacity}`,
      ...[...this.rules].map(([rule, name]) => `${r} .${name}{${rule}}`),
      ...[...this.frames].map(([body, name]) => `@keyframes ${name}{${body}}`),
      `@media (prefers-reduced-motion:reduce){${r} .m{animation:none}${calm}}`,
    ].join("\n");
  }
}
const paint = (tone: Tone) => `var(--pm-${tone},currentColor)`;
/** The groups of a picture as SVG, its movements written to `sheet`. */
export function markup(
  parts: readonly Part[],
  sheet: Sheet,
  clips: { n: number } = { n: 0 },
): string {
  return parts
    .map((p) => {
      let body = p.parts ? markup(p.parts, sheet, clips) : "";
      if (p.shape) {
        const tone = p.fill ?? 1;
        const look = p.line
          ? `fill="none" stroke="${paint(tone as Tone)}" stroke-width="${num(p.line)}"${p.butt ? "" : ' stroke-linecap="round"'} stroke-linejoin="round"`
          : tone === 1
            ? ""
            : `fill="${paint(tone as Tone)}"`;
        const drawn = p.moves?.find((m) => m.what === "draw");
        const cls = [drawn && sheet.move(drawn), drawn && p.name].filter(Boolean).join(" ");
        body = `<path d="${pathOf(p.shape, p.ends)}"${look ? ` ${look}` : ""}${drawn ? ' pathLength="1" stroke-dasharray="1"' : ""}${cls ? ` class="${cls}"` : ""}/>${body}`;
      }
      if (p.within) {
        const id = `${sheet.root}-c${++clips.n}`;
        body = `<clipPath id="${id}"><path d="${pathOf(p.within)}"/></clipPath><g clip-path="url(#${id})">${body}</g>`;
      }
      const [x, y] = p.about ?? [0, 0];
      const off = x || y;
      if (off) body = `<g transform="translate(${num(-x)} ${num(-y)})">${body}</g>`;
      if (p.turned) body = `<g transform="rotate(${num(p.turned)})">${body}</g>`;
      // Sizes first, then turns, then where it goes.
      const rank = { size: 0, wide: 0, tall: 0, turn: 1, fade: 2, x: 3, y: 3, draw: 9 };
      for (const m of [...(p.moves ?? [])].sort((a, b) => rank[a.what] - rank[b.what]))
        if (m.what !== "draw")
          body = `<g class="${sheet.move(m)}${p.name ? ` ${p.name}` : ""}">${body}</g>`;
      if (off || p.opacity)
        body = `<g${off ? ` transform="translate(${num(x)} ${num(y)})"` : ""}${p.opacity ? ` opacity="${num(p.opacity)}"` : ""}>${body}</g>`;
      return body;
    })
    .join("");
}
