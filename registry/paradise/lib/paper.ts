/**
 * Paper and foil that bend. A sheet is cut along its folds into pieces that stay flat, each turned a little further than
 * the one before it, so together they are a curve. Every piece is painted once: while the sheet moves only `transform`
 * and `opacity` change. The folds may all run upright (a strip that curls) or meet in one point (a page lifted by a corner).
 */

/** A line on the flat sheet that the paper bends round: a point on it and its direction, which points down (`dy` > 0). */
export type Fold = { x: number; y: number; dx: number; dy: number };
type Point = readonly [x: number, y: number];

/**
 * The folds of a page that hangs on its left edge. `apex` is how far above the page (below 0) or under it (more than `h`)
 * the folds meet; without it they are upright. The first one is the edge itself.
 */
export function pageFolds(w: number, h: number, pieces: number, apex?: number): Fold[] {
  return Array.from({ length: pieces }, (_, k) => {
    if (apex === undefined || pieces === 1) return { x: (k / pieces) * w, y: 0, dx: 0, dy: 1 };
    const near = Math.max(1, apex < 0 ? -apex : apex - h);
    const tan = ((k / pieces) * w) / near;
    const long = Math.hypot(tan, 1);
    return { x: 0, y: apex, dx: (apex < 0 ? tan : -tan) / long, dy: 1 / long };
  });
}
/** Keeps what lies right of a fold, or left of it, with `more` pixels beyond so that no gap shows between two pieces. */
function cut(shape: Point[], f: Fold, right: boolean, more: number): Point[] {
  const side = ([x, y]: Point) => ((x - f.x) * f.dy - (y - f.y) * f.dx) * (right ? 1 : -1) + more;
  return shape.flatMap((a, i) => {
    const b = shape[(i + 1) % shape.length] ?? a;
    const [da, db] = [side(a), side(b)];
    const out: Point[] = da >= 0 ? [a] : [];
    if (da >= 0 !== db >= 0) {
      const s = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]);
    }
    return out;
  });
}
/** The outline of each piece. `shape` is the outline of the whole sheet, a box unless you say otherwise. */
export function pieces(
  w: number,
  h: number,
  folds: readonly Fold[],
  shape?: Point[],
  more = 0.6,
): Point[][] {
  const whole: Point[] = shape ?? [[0, 0], [w, 0], [w, h], [0, h]]; // prettier-ignore
  return folds.map((f, k) => {
    const next = folds[k + 1];
    const rest = k ? cut(whole, f, true, more) : whole;
    return next ? cut(rest, next, false, more) : rest;
  });
}

/** Where a piece is: three columns that turn it and a place, twelve numbers. */
export type Place = Float64Array;
/** The place of each piece when the paper is bent by `angles[k]` at fold k. More than 0 lifts what is right of the fold. */
export function bend(
  folds: readonly Fold[],
  angles: ArrayLike<number>,
  out: Place[] = folds.map(() => new Float64Array(12)),
): Place[] {
  let before: ArrayLike<number> = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  folds.forEach(({ x, y, dx, dy }, i) => {
    const a = -(angles[i] ?? 0);
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const k = 1 - c;
    const r = [
      c + dx * dx * k,
      dx * dy * k,
      -dy * s,
      dx * dy * k,
      c + dy * dy * k,
      dx * s,
      dy * s,
      -dx * s,
      c,
    ];
    // The fold stays where it is.
    const [mx, my, mz] = [
      x - r[0]! * x - r[3]! * y,
      y - r[1]! * x - r[4]! * y,
      -r[2]! * x - r[5]! * y,
    ];
    const m = out[i]!;
    for (let col = 0; col < 3; col++)
      for (let row = 0; row < 3; row++)
        m[col * 3 + row] =
          before[row]! * r[col * 3]! +
          before[3 + row]! * r[col * 3 + 1]! +
          before[6 + row]! * r[col * 3 + 2]!;
    for (let row = 0; row < 3; row++)
      m[9 + row] =
        before[row]! * mx + before[3 + row]! * my + before[6 + row]! * mz + before[9 + row]!;
    before = m;
  });
  return out;
}
/** Where a point of the flat sheet is once its piece stands at `m`. */
export const moved = (m: Place, x: number, y: number) =>
  [
    m[0]! * x + m[3]! * y + m[9]!,
    m[1]! * x + m[4]! * y + m[10]!,
    m[2]! * x + m[5]! * y + m[11]!,
  ] as const;

/** Light comes from the front, a little from the left and above. 0 is as bright as a page that lies flat. */
export function shade(nx: number, ny: number, nz: number) {
  const light = (-0.36 * nx - 0.3 * ny + 0.88 * nz) / 0.88;
  return Math.min(1, Math.max(0, 1 - light));
}

/** A copy to show on the paper: no ids twice, nothing to click, pictures there at once. */
function copyOf(from: HTMLElement): HTMLElement {
  const copy = from.cloneNode(true) as HTMLElement;
  for (const e of [copy, ...copy.querySelectorAll<HTMLElement>("[id]")]) e.removeAttribute("id");
  for (const i of copy.querySelectorAll("img")) {
    i.decoding = "sync";
    i.loading = "eager";
  }
  const drawn = from.querySelectorAll("canvas");
  copy.querySelectorAll("canvas").forEach((c, i) => {
    const old = drawn[i];
    if (old?.width) c.getContext("2d")?.drawImage(old, 0, 0);
  });
  return copy;
}

export type SheetOptions = {
  w: number;
  h: number;
  folds: readonly Fold[];
  /** What is printed on each side. They are copied and stay where they are. */
  front: HTMLElement;
  back: HTMLElement;
  /** The outline, when it is not a box. */
  shape?: Point[];
  /** How dark the side that turns from the light gets. */
  dark?: number;
};
type Side = {
  el: HTMLElement;
  from: number;
  near: HTMLElement;
  far: HTMLElement;
  print: (() => void) | null;
  shown: boolean;
};
/**
 * A sheet in the page, ready to bend. It is as large as its two sides and lies on the top left corner of `host`. Bend it
 * once before it is seen. What faces away is printed a little later, a piece or two in each frame, so that lifting a
 * full page does not hold anything up.
 */
export class Sheet {
  readonly el = document.createElement("div");
  readonly #sides: [front: Side, back: Side][];
  readonly #places: Place[];
  readonly #at: Float64Array;
  constructor(
    host: HTMLElement,
    readonly o: SheetOptions,
  ) {
    const { w, h, folds } = o;
    this.el.setAttribute("aria-hidden", "true");
    this.el.inert = true;
    this.el.style.cssText =
      "position:absolute;left:0;top:0;transform-style:preserve-3d;pointer-events:none";
    this.#places = folds.map(() => new Float64Array(12));
    this.#at = new Float64Array(folds.length + 1);
    // The shading reaches a hair further than the paper: at the soft edge of a piece both are half there, and a light
    // line would show at every fold.
    const shades = pieces(w, h, folds, o.shape, 0.75);
    this.#sides = pieces(w, h, folds, o.shape).map((shape, k) => {
      const lean = Math.atan2(folds[k]!.dx, folds[k]!.dy);
      const dark = shades[k] ?? shape;
      const other = (s: Point[]) => s.map(([x, y]) => [w - x, y] as const);
      return [
        this.#side(shape, dark, o.front, lean),
        this.#side(other(shape), other(dark), o.back, -lean, true),
      ];
    });
    host.append(this.el);
  }
  #side(shape: Point[], shaded: Point[], face: HTMLElement, lean: number, back = false): Side {
    const { w, h, dark = 0.5 } = this.o;
    const xs = shape.map((p) => p[0]);
    const from = Math.floor(Math.min(...xs));
    const wide = Math.ceil(Math.max(...xs)) - from;
    const box = (css: string) => {
      const e = document.createElement("div");
      e.style.cssText = `position:absolute;top:0;height:${h}px;${css}`;
      return e;
    };
    // Outside the outline nothing is drawn. The outline lies on what is painted, not on the piece, so the graphics
    // card has one plain picture for each.
    const line = (s: Point[]) =>
      `clip-path:polygon(${s.map(([x, y]) => `${(x - from).toFixed(2)}px ${y.toFixed(2)}px`).join(",")})`;
    const el = box(
      `left:0;width:${wide}px;overflow:hidden;transform-origin:0 0;backface-visibility:hidden;will-change:transform`,
    );
    const paint = box(`left:0;width:${wide}px;contain:strict;${line(shape)}`);
    const print = () => {
      const copy = copyOf(face);
      // Not quite 1: it is drawn as one picture and then cut. Cut shape by shape, the paper under a picture would show as
      // a light line at every fold.
      copy.style.cssText += `;position:absolute;left:${-from}px;top:0;width:${w}px;height:${h}px;transform:none;z-index:auto;opacity:0.999;will-change:auto`;
      paint.append(copy);
    };
    // Two slopes, one for each fold beside the piece: where two pieces meet they are equally dark.
    const slope = (deg: number) =>
      box(
        `left:0;width:${wide}px;${line(shaded)};opacity:0;will-change:opacity;background:linear-gradient(${deg}deg,rgb(8 6 14/${dark}),rgb(8 6 14/0))`,
      );
    const turn = (lean * 180) / Math.PI;
    const [near, far] = [slope(90 - turn), slope(270 - turn)];
    el.append(paint, near, far);
    this.el.append(el);
    return { el, from, near: back ? far : near, far: back ? near : far, print, shown: true };
  }
  /** Bends the paper by `angles[k]` at fold k. */
  bend(angles: ArrayLike<number>) {
    const { w } = this.o;
    const places = bend(this.o.folds, angles, this.#places);
    const n = places.length;
    let ahead = 2;
    for (const [i, sign] of [
      [0, 1],
      [1, -1],
    ] as const) {
      // prettier-ignore
      for (let k = 0; k < n; k++) {
        const m = places[k]!;
        this.#at[k] = shade(m[6]! * sign, m[7]! * sign, m[8]! * sign);
      }
      for (let k = 0; k < n; k++) {
        const side = this.#sides[k]![i];
        const m = places[k]!;
        // What faces away is not drawn: a phone has no room for both sides of a large page at once. It is there a few
        // frames before anyone can see it.
        const near = m[8]! * sign > -0.4;
        if (side.print && (near || ahead-- > 0)) {
          side.print();
          side.print = null;
        }
        if (side.shown !== near) {
          side.shown = near;
          side.el.style.visibility = near ? "" : "hidden";
        }
        const own = this.#at[k]!;
        const first = k ? (own + this.#at[k - 1]!) / 2 : own;
        const last = k < n - 1 ? (own + this.#at[k + 1]!) / 2 : own;
        side.near.style.opacity = first.toFixed(3);
        side.far.style.opacity = last.toFixed(3);
        const x = i ? w - side.from : side.from;
        const f = (v: number) => (Math.abs(v) < 1e-6 ? "0" : v.toFixed(5));
        side.el.style.transform = `matrix3d(${f(m[0]! * sign)},${f(m[1]! * sign)},${f(m[2]! * sign)},0,${f(m[3]!)},${f(m[4]!)},${f(m[5]!)},0,${f(m[6]! * sign)},${f(m[7]! * sign)},${f(m[8]! * sign)},0,${(m[0]! * x + m[9]!).toFixed(3)},${(m[1]! * x + m[10]!).toFixed(3)},${(m[2]! * x + m[11]!).toFixed(3)},1)`;
      }
    }
    return places;
  }
  remove() {
    this.el.remove();
  }
}
