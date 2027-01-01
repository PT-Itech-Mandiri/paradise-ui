import { idle, pageFolds, Sheet } from "@/registry/paradise/lib/paper";

/**
 * Pages that are turned: where each leaf in the air is, how it bends and what lies under it. A leaf follows the hand, or
 * goes to its side by itself with the air pulling at its loose edge. Several can be in the air at once, and every one can
 * change its mind. No React in here; `flip-book` draws the rest of the book.
 */

/** How far away the reader's eye is. */
export const EYE = 2300;
const PI = Math.PI;
const between = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));

/**
 * The angle at each fold of a leaf that is `p` of the way over (0 lies right, 1 lies left). `curl` is how much further the
 * loose edge is turned than the bound one, below 0 when it trails behind.
 */
export function leafAngles(p: number, curl: number, folds: number): number[] {
  if (folds === 1) return [p * PI];
  // A hand that leads bends the paper towards the loose edge. The air bends it most where it is bound.
  const weigh = Array.from({ length: folds - 1 }, (_, i) => {
    const s = (i + 1) / folds;
    return curl > 0 ? 0.35 + s : 1.25 - s;
  });
  const sum = weigh.reduce((a, b) => a + b, 0);
  let run = 0;
  let mean = 0;
  for (const v of weigh) mean += (run += v / sum) / folds;
  const base = between(p * PI - curl * mean, 0, PI);
  const tip = between(p * PI + curl * (1 - mean), 0, PI);
  return [base, ...weigh.map((v) => ((tip - base) * v) / sum)];
}
/** Where the point `s` (0 bound, 1 loose) of a leaf `w` wide is: how far right of the spine, and how high. */
export function leafPoint(angles: readonly number[], s: number, w: number): [x: number, z: number] {
  const long = 1 / angles.length;
  let [x, z, a] = [0, 0, 0];
  for (const [k, more] of angles.entries()) {
    a += more;
    const part = between(s - k * long, 0, long) * w;
    x += Math.cos(a) * part;
    z += Math.sin(a) * part;
  }
  return [x, z];
}
/** How far a leaf must be over for its point `s` to be seen at `x` from the spine. */
export function overAt(
  x: number,
  s: number,
  w: number,
  curl: (p: number) => number,
  folds: number,
) {
  let [low, high] = [0, 1];
  for (let i = 0; i < 18; i++) {
    const p = (low + high) / 2;
    const [px, pz] = leafPoint(leafAngles(p, curl(p), folds), s, w);
    if ((px * EYE) / (EYE - pz) > x) low = p;
    else high = p;
  }
  return (low + high) / 2;
}

export type Faces = { front: HTMLElement; back: HTMLElement; rigid?: boolean };
type Leaf = {
  sheet: Sheet;
  from: number;
  to: number;
  /** Whether its folds meet under the page, for a pull at the top. */
  high: boolean;
  folds: number;
  w: number;
  p: number;
  v: number;
  curl: number;
  curlV: number;
  rigid: boolean;
  /** How often the pages had changed when it was printed. */
  print: number;
  /** Not on the screen yet: what it covers stays as it is for one more frame. */
  fresh: boolean;
};
type Held = { leaf: Leaf; dir: 1 | -1; s: number; at: (x: number) => number; x: number };
export type Shadow = { reach: number; dark: number };
export type Move = {
  /** The view whose left side lies left, and the one whose right side lies right. */
  left: number;
  right: number;
  /** The views from left to right, and how far each leaf between them is over. */
  stops: readonly number[];
  over: readonly number[];
  /** What the leaves throw on the pages, from the spine outwards, in widths of a page. */
  shadows: { left: Shadow; right: Shadow };
};
export type TurnMoment = "lift" | "land";
export type PageTurnerOptions = {
  host: HTMLElement;
  /** What is printed on the leaf between two views. */
  faces: (from: number, to: number) => Faces;
  /** Called for every frame in which something moved. */
  show: (move: Move) => void;
  onMoment?: (moment: TurnMoment) => void;
  /** Pieces a leaf is made of. */
  pieces?: number;
};
/** Pieces printed in a frame, by all leaves together. */
const PRINTS = 3;
/** Milliseconds between two leaves of a riffle. */
const APART = 95;
/** Never more than this many leaves in the air; the oldest lands at once. */
const MOST = 5;
const PEEK = 0.052;

export class PageTurner {
  readonly o: PageTurnerOptions;
  /** The views between which leaves are in the air; one alone when the book lies still. `at` is the one it goes to. */
  #stops: number[];
  #at = 0;
  #leaves: Leaf[] = [];
  #held: Held | null = null;
  #peek: Leaf | null = null;
  #frame = 0;
  #last = 0;
  /** Leaves for the next move, printed ahead, by the view on their right side. */
  readonly #spares = new Map<number, Leaf>();
  #high = false;
  #print = 0;
  #idles = false;
  #prints = 0;
  /** A leaf was made in this frame, which is enough for one. */
  #made = false;
  /** Views that a riffle still has to pass. */
  #queue: {
    path: number[];
    ready: (view: number) => boolean;
    /** Milliseconds since the last leaf. */
    since: number;
    /** The view whose pages were there in the frame before this one. */
    seen?: number;
    corner: number;
  } | null = null;
  constructor(start: number, o: PageTurnerOptions) {
    this.o = o;
    this.#stops = [start];
  }
  get view() {
    return this.#queue?.path.at(-1) ?? this.#stops[this.#at] ?? 0;
  }
  get moving() {
    return this.#leaves.length > 0 || this.#queue !== null;
  }
  /** On its way through several views. */
  get riffling() {
    return this.#queue !== null;
  }
  get holding() {
    return this.#held !== null;
  }
  get stops(): readonly number[] {
    return this.#stops;
  }
  #leaf(from: number, to: number, p: number, corner: number): Leaf {
    this.o.onMoment?.("lift");
    this.#high = corner < -0.15;
    const spare = this.#spares.get(from);
    this.#spares.delete(from);
    // One that is ready is better than one that would have to be printed first, even if it bends from the other corner.
    if (spare?.to === to && (spare.high === this.#high || spare.sheet.whole))
      return Object.assign(spare, { p, v: 0, curl: 0, curlV: 0, fresh: true });
    spare?.sheet.remove();
    return this.#make(from, to, p, corner);
  }
  #make(from: number, to: number, p: number, corner: number): Leaf {
    const { front, back, rigid = false } = this.o.faces(from, to);
    const [w, h] = [front.offsetWidth, front.offsetHeight];
    const n = rigid ? 1 : (this.o.pieces ?? 11);
    // `corner` is -1 at the top, 1 at the bottom: the further from the middle, the nearer the folds meet.
    const near = h * (1.35 + (1 - Math.abs(corner)) * 6);
    const sheet = new Sheet(this.o.host, {
      w,
      h,
      folds: pageFolds(w, h, n, corner < 0 ? h + near : -near),
      front,
      back,
      dark: rigid ? 0.34 : 0.5,
      // The page underneath shows until it is printed.
      patient: true,
      left: () => this.#prints-- > 0,
    });
    sheet.el.style.top = `${front.offsetTop}px`;
    sheet.el.style.width = `${w}px`;
    sheet.el.style.height = `${h}px`;
    this.#made = true;
    const print = this.#print;
    const high = corner < -0.15;
    return {
      sheet,
      from,
      to,
      high,
      print,
      folds: n,
      w,
      p,
      v: 0,
      curl: 0,
      curlV: 0,
      rigid,
      fresh: true,
    };
  }
  /** Puts a leaf that lies away until it is turned again: it is printed already. */
  #keep(l: Leaf) {
    this.#spares.get(l.from)?.sheet.remove();
    this.#spares.set(l.from, l);
    l.sheet.rest(leafAngles(l.p, 0, l.folds));
  }
  /**
   * Prints the leaves to the views beside this one ahead, a piece at a time while the browser has nothing to do, so the
   * next pull moves at once. `there` says whether the pages of a view are in the document.
   */
  prepare(there: (view: number) => boolean) {
    if (this.#idles) return;
    this.#idles = true;
    const more = () => {
      this.#idles = false;
      // It is asked again when all lie down.
      if (this.moving || this.#gone) return;
      const v = this.view;
      for (const [from, l] of this.#spares)
        if (from !== v && from !== v - 1) {
          l.sheet.remove();
          this.#spares.delete(from);
        }
      for (const from of [v, v - 1]) {
        if (!there(from) || !there(from + 1)) continue;
        const l = this.#spares.get(from);
        if (l?.high === this.#high ? l.sheet.print(1) : false) continue;
        if (l?.high !== this.#high) {
          l?.sheet.remove();
          this.#spares.delete(from);
          this.#keep(this.#make(from, from + 1, from === v ? 0 : 1, this.#high ? -0.8 : 0.8));
        }
        return this.prepare(there);
      }
    };
    idle(more);
  }
  /** Where the mouse is over the book says which corner will be pulled. */
  lean(high: boolean) {
    if (this.#high === high || this.moving) return false;
    this.#high = high;
    return true;
  }
  /** What is on the pages changed: what was printed ahead is old. */
  forget() {
    this.#print++;
    for (const l of this.#spares.values()) l.sheet.remove();
    this.#spares.clear();
  }
  /** Turns to the view beside, from wherever the last leaf is. `corner`: -1 lifts the top, 1 the bottom. */
  turn(dir: 1 | -1, corner = 0.8) {
    if (this.#queue) this.land();
    this.#go(this.view + dir, corner);
    this.#run();
  }
  #go(next: number, corner: number) {
    const now = this.#stops[this.#at] ?? 0;
    const dir = next > now ? 1 : -1;
    if (this.#stops[this.#at + dir] === next) {
      this.#at += dir;
    } else {
      if (this.#stops[this.#at + dir] !== undefined) this.#lie(now);
      if (this.#leaves.length >= MOST) this.#drop(dir > 0);
      if (dir > 0) {
        this.#leaves.push(this.#leaf(now, next, 0, corner));
        this.#stops.push(next);
        this.#at++;
      } else {
        this.#leaves.unshift(this.#leaf(next, now, 1, corner));
        this.#stops.unshift(next);
      }
    }
    this.#peek = null;
  }
  /**
   * Goes through some views to the last of them, a leaf for each, one shortly after the other. A leaf waits until `ready`
   * says that the pages of its view are there.
   */
  riffle(path: readonly number[], ready: (view: number) => boolean = () => true) {
    this.land();
    this.#queue = { path: [...path], ready, since: APART, corner: 0.8 };
    this.#run();
  }
  /**
   * The view beside the one it goes to, for a button that may be pressed faster than the leaves can follow. At once when its
   * leaf is there, or else as soon as it can be.
   */
  press(dir: 1 | -1, ready: (view: number) => boolean, corner = 0.8) {
    const next = this.view + dir;
    const q = this.#queue;
    if (q) {
      q.ready = ready;
      const before = q.path.at(-2) ?? this.#stops[this.#at];
      // Back again before it was turned.
      if (before === next) q.path.pop();
      else q.path.push(next);
      if (!q.path.length) this.#queue = null;
    } else if (
      this.#stops[this.#at + dir] === next ||
      (!this.moving && this.#spares.has(Math.min(next, this.view)) && ready(next))
    )
      this.#go(next, corner);
    else this.#queue = { path: [next], ready, since: APART, corner };
    this.#run();
  }
  /** A corner that comes up a little when the mouse is near. */
  peek(on: boolean, corner = 1) {
    if (!on) {
      if (this.#peek) this.#run();
      this.#peek = null;
      return;
    }
    if (this.moving) return;
    this.#leaves = [this.#leaf(this.view, this.view + 1, 0, corner)];
    this.#stops = [this.view, this.view + 1];
    this.#peek = this.#leaves[0] ?? null;
    this.#run();
  }
  /**
   * The hand has a leaf. `s` is the point it holds (0 bound, 1 loose) and `at` says where that is from the spine for a
   * finger at x.
   */
  hold(dir: 1 | -1, s: number, corner: number, at: (x: number) => number, x: number) {
    this.turn(dir, corner);
    const leaf = this.#leaves[dir > 0 ? this.#at - 1 : this.#at];
    if (leaf) this.#held = { leaf, dir, s, at, x };
  }
  follow(x: number) {
    if (this.#held) this.#held.x = x;
    this.#run();
  }
  /** Lets go. It goes on when it was far enough or fast enough. Says whether it does. */
  release(cancel = false) {
    const held = this.#held;
    if (!held) return false;
    this.#held = null;
    const { p, v } = held.leaf;
    const gone = (held.dir > 0 ? p : 1 - p) + v * held.dir * 0.22;
    const on = !cancel && gone > 0.36;
    if (!on) this.#at -= held.dir;
    this.#run();
    return on;
  }
  /** Everything lies down now. */
  land(view = this.view) {
    this.#queue = null;
    this.#lie(view);
  }
  #lie(view: number) {
    for (const l of this.#leaves) l.sheet.remove();
    this.#leaves = [];
    this.#stops = [view];
    this.#at = 0;
    this.#held = this.#peek = null;
    this.#show();
  }
  #gone = false;
  stop() {
    this.#gone = true;
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
    this.#queue = null;
    this.forget();
    for (const l of this.#leaves) l.sheet.remove();
    this.#leaves = [];
  }
  /** Takes the first or the last leaf away. The page it lies on looks the same, so nobody sees it go. */
  #drop(first: boolean) {
    const leaf = first ? this.#leaves.shift() : this.#leaves.pop();
    if (first) {
      this.#stops.shift();
      this.#at--;
    } else this.#stops.pop();
    this.#show();
    // One that lies on its side is the next to be turned back.
    if (
      leaf?.to === (leaf?.from ?? 0) + 1 &&
      leaf.p === (first ? 1 : 0) &&
      leaf.print === this.#print
    )
      this.#keep(leaf);
    else leaf?.sheet.remove();
    this.o.onMoment?.("land");
  }
  #run() {
    this.#show();
    if (this.#frame) return;
    this.#last = performance.now();
    this.#frame = requestAnimationFrame(this.#tick);
  }
  readonly #tick = (now: number) => {
    const ms = between(now - this.#last, 0, 50);
    this.#last = now;
    const q = this.#queue;
    if (q) {
      q.since += ms;
      const next = q.path[0];
      const there = next !== undefined && q.ready(next);
      // One after the other, each only when the one before it is off the page, and a frame after its pages came: first the
      // browser lays them out, then they are copied.
      if (next === undefined) this.#queue = null;
      else if (there && q.seen === next && q.since >= APART && !this.#leaves.some((l) => l.fresh)) {
        q.since = 0;
        q.path.shift();
        this.#go(next, q.corner);
        if (!q.path.length) this.#queue = null;
      }
      q.seen = there ? next : undefined;
    }
    this.#leaves.forEach((l, i) => {
      // What it covers goes away in the frame after it was painted.
      if (l.fresh) l.fresh = !l.sheet.ready;
      else this.#step(l, i, ms / 1000);
    });
    const still = (l: Leaf | undefined, goal: 0 | 1) =>
      !!l &&
      l !== this.#held?.leaf &&
      l !== this.#peek &&
      l.p === goal &&
      Math.abs(l.curl) < 0.045 &&
      Math.abs(l.curlV) < 0.5;
    while (this.#at > 0 && still(this.#leaves[0], 1)) this.#drop(true);
    while (this.#at < this.#leaves.length && still(this.#leaves.at(-1), 0)) this.#drop(false);
    this.#show();
    const rests =
      !this.#queue &&
      this.#leaves.every(
        (l) => l === this.#peek && Math.abs(l.v) < 0.002 && Math.abs(l.p - PEEK) < 0.001,
      );
    this.#frame = rests ? 0 : requestAnimationFrame(this.#tick);
  };
  #step(l: Leaf, i: number, dt: number) {
    const goal = this.#at > i ? 1 : 0;
    const held = this.#held?.leaf === l ? this.#held : null;
    const lead = (p: number) =>
      l.rigid || !held ? 0 : held.dir * 1.15 * Math.sin(PI * between(p, 0, 1)) ** 0.8;
    // Past its side, so that it comes down with speed and does not float the last bit.
    let [to, k, c] = [goal ? 1.07 : -0.07, l.rigid ? 38 : 56, l.rigid ? 10.5 : 12.5];
    if (held) [to, k, c] = [overAt(held.at(held.x), held.s, l.w, lead, l.folds), 900, 54];
    else if (this.#peek === l) [to, k, c] = [PEEK, 130, 17];
    const steps = Math.max(1, Math.ceil(dt / 0.004));
    const h = dt / steps;
    for (let n = 0; n < steps; n++) {
      l.v += (k * (to - l.p) - c * l.v) * h;
      l.p += l.v * h;
      if (l.p < 0 || l.p > 1) {
        l.p = between(l.p, 0, 1);
        l.v = 0;
      }
      if (l.rigid) continue;
      const gone = goal ? l.p : 1 - l.p;
      // The loose edge is picked up first, and then trails in the air.
      const picked =
        gone > 0 && gone < 0.34 ? Math.sin((PI * gone) / 0.34) * 0.8 * (goal ? 1 : -1) : 0;
      const wants = held ? lead(l.p) - l.v * 0.06 : this.#peek === l ? 0.62 : picked - l.v * 0.4;
      l.curlV += (240 * (wants - l.curl) - 21 * l.curlV) * h;
      l.curl += l.curlV * h;
    }
  }
  #show() {
    const shadows = { left: { reach: 0, dark: 0 }, right: { reach: 0, dark: 0 } };
    const last = this.#leaves.length;
    this.#prints = this.#made ? 0 : PRINTS;
    this.#made = false;
    this.#leaves.forEach((l, i) => {
      const angles = leafAngles(l.p, l.curl, l.folds);
      l.sheet.bend(angles);
      // Leaves that lie on each other keep their order.
      l.sheet.el.style.transform = `translateZ(${((l.p * i + (1 - l.p) * (last - i)) * 0.35).toFixed(2)}px)`;
      const [x, z] = leafPoint(angles, 1, l.w);
      const high = Math.min(1, z / (l.w * 0.3));
      const throws = (to: Shadow, reach: number, dark: number) => {
        to.reach = Math.max(to.reach, between(reach, 0, 1.12));
        to.dark = Math.max(to.dark, dark);
      };
      // The light comes a little from the left, so the shadow falls further on the right page.
      throws(shadows.right, (x + z * 0.34) / l.w + 0.08, high * between(1.25 - l.p, 0, 1));
      throws(shadows.left, (z * 0.1 - x) / l.w + 0.05, high * between(l.p * 1.6 - 0.6, 0, 1));
    });
    // A leaf that is not printed yet lies on its own page.
    let [a, z] = [0, last];
    while (a < last && this.#leaves[a]?.fresh && this.#leaves[a]?.p === 1) a++;
    while (z > 0 && this.#leaves[z - 1]?.fresh && this.#leaves[z - 1]?.p === 0) z--;
    this.o.show({
      left: this.#stops[a] ?? 0,
      right: this.#stops[z] ?? 0,
      stops: this.#stops,
      over: this.#leaves.map((l) => l.p),
      shadows,
    });
  }
}
