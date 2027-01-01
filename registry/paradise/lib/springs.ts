import { calm, type SpringSet, step } from "@/registry/paradise/lib/spring";

/** Pixels and degrees. Nobody sees a tenth of one; of a size or a share one does. */
const COARSE: readonly string[] = ["x", "y", "turn", "lean"];
type Numbers<K extends string> = Record<K, number>;
/**
 * Several numbers of one thing on springs: where it is, how it is turned, how large it is. They move in one frame and are
 * drawn once. A new goal on the way keeps the speed, so a thing can change its mind at any point. With reduced motion, or
 * when the app wants no movement, everything is at its goal at once.
 */
export class Springs<K extends string> {
  readonly at: Numbers<K>;
  readonly goal: Numbers<K>;
  readonly speed: Numbers<K>;
  #set: SpringSet;
  readonly #own: Partial<Record<K, SpringSet>> = {};
  readonly #keys: K[];
  readonly #paint: (at: Numbers<K>, speed: Numbers<K>) => void;
  #rest: (() => void) | undefined;
  #frame = 0;
  #last = 0;
  constructor(
    start: Numbers<K>,
    set: SpringSet,
    paint: (at: Numbers<K>, speed: Numbers<K>) => void,
  ) {
    this.#keys = Object.keys(start) as K[];
    this.at = { ...start };
    this.goal = { ...start };
    this.speed = { ...start };
    for (const k of this.#keys) this.speed[k] = 0;
    this.#set = set;
    this.#paint = paint;
  }
  get moving() {
    return this.#frame !== 0;
  }
  /**
   * Goes to `goal`. `set` is the spring for all of these numbers, or one for each. `rest` is called once when everything
   * lies still, unless something else is asked before. `now` skips the way.
   */
  to(
    goal: Partial<Numbers<K>>,
    {
      set,
      kick,
      rest,
      now = false,
    }: {
      set?: SpringSet | Partial<Record<K, SpringSet>>;
      kick?: Partial<Numbers<K>>;
      rest?: () => void;
      now?: boolean;
    } = {},
  ) {
    for (const k of this.#keys) {
      const to = goal[k];
      if (to === undefined) continue;
      this.goal[k] = to;
      if (set) {
        const own = k in set ? (set as Partial<Record<K, SpringSet>>)[k] : (set as SpringSet);
        this.#own[k] = own && ("stiffness" in own || "damping" in own) ? own : undefined;
      }
    }
    for (const k of this.#keys) this.speed[k] += kick?.[k] ?? 0;
    this.#rest = rest;
    if (now || (!this.#frame && calm())) {
      this.stop();
      for (const k of this.#keys) {
        this.at[k] = this.goal[k];
        this.speed[k] = 0;
      }
      this.#draw();
      return this.#still();
    }
    if (this.#frame) return;
    this.#last = performance.now();
    this.#frame = requestAnimationFrame(this.#tick);
  }
  /** Draws it where it is, for something that was just put in the page. */
  draw() {
    this.#draw();
  }
  stop() {
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
  }
  #draw() {
    this.#paint(this.at, this.speed);
  }
  #still() {
    const rest = this.#rest;
    this.#rest = undefined;
    rest?.();
  }
  readonly #tick = (now: number) => {
    // A tab that was away does not leap, and a frame that began before we asked does not run backwards.
    const dt = Math.max(0, Math.min((now - this.#last) / 1000, 0.05)) || 1 / 120;
    this.#last = now;
    let still = true;
    for (const k of this.#keys) {
      const goal = this.goal[k];
      const [x, v] = step(this.at[k], this.speed[k], goal, dt, this.#own[k] ?? this.#set);
      const fine = COARSE.includes(k) ? 0.08 : 0.0015;
      const there = Math.abs(x - goal) < fine && Math.abs(v) < fine * 12;
      this.at[k] = there ? goal : x;
      this.speed[k] = there ? 0 : v;
      still &&= there;
    }
    this.#frame = still ? 0 : requestAnimationFrame(this.#tick);
    this.#draw();
    if (still) this.#still();
  };
}
/** A number from -1 to 1 that is always the same for the same word: how one card lies a little askew. */
export function askew(word: string, more = 0): number {
  let h = 2166136261 ^ more;
  for (let i = 0; i < word.length; i++) h = Math.imul(h ^ word.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return ((h >>> 0) / 4294967295) * 2 - 1;
}
