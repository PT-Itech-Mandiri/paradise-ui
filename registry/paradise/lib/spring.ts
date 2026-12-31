"use client";
import * as React from "react";

export type SpringSet = { stiffness?: number; damping?: number; mass?: number };
/** Ready ones. `press` answers at once, `pop` goes a little too far, `roll` turns heavy things. */
export const SPRINGS = {
  press: { stiffness: 1400, damping: 62 },
  pop: { stiffness: 620, damping: 20 },
  roll: { stiffness: 260, damping: 25 },
  follow: { stiffness: 520, damping: 34 },
} as const satisfies Record<string, SpringSet>;
/** One step of a spring. Short steps keep a stiff one from blowing up when a frame is late. */
export function step(
  at: number,
  speed: number,
  target: number,
  dt: number,
  { stiffness = 400, damping = 30, mass = 1 }: SpringSet,
) {
  let [x, v] = [at, speed];
  const n = Math.max(1, Math.ceil(dt / 0.002));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    v += ((-stiffness * (x - target) - damping * v) / mass) * h;
    x += v * h;
  }
  return [x, v] as const;
}
export const calm = () =>
  typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/**
 * A number that goes to its target like something on a spring. A new target on the way keeps the speed, so nothing jumps
 * when a finger changes its mind. It draws through `paint` and not through React.
 */
export class Spring {
  at: number;
  target: number;
  set: SpringSet;
  readonly paint: (at: number, speed: number) => void;
  speed = 0;
  #frame = 0;
  #last = 0;
  constructor(start: number, set: SpringSet, paint: (at: number, speed: number) => void) {
    this.set = set;
    this.paint = paint;
    this.at = this.target = start;
  }
  /** `set` changes the spring from here on, `kick` gives it a push, `now` skips the way. */
  to(
    target: number,
    { now = false, kick = 0, set }: { now?: boolean; kick?: number; set?: SpringSet } = {},
  ) {
    this.target = target;
    if (set) this.set = set;
    if (now || calm()) {
      this.stop();
      this.at = target;
      this.speed = 0;
      this.paint(target, 0);
      return;
    }
    this.speed += kick;
    if (this.#frame) return;
    this.#last = performance.now();
    this.#frame = requestAnimationFrame(this.#tick);
  }
  stop() {
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
  }
  readonly #tick = (now: number) => {
    // A tab that was away does not leap.
    const dt = Math.min((now - this.#last) / 1000, 0.05) || 1 / 120;
    this.#last = now;
    [this.at, this.speed] = step(this.at, this.speed, this.target, dt, this.set);
    const still = Math.abs(this.at - this.target) < 0.0008 && Math.abs(this.speed) < 0.004;
    if (still) {
      this.at = this.target;
      this.speed = 0;
    }
    this.paint(this.at, this.speed);
    this.#frame = still ? 0 : requestAnimationFrame(this.#tick);
  };
}
/** A spring that lives as long as the component. `paint` may change from draw to draw. */
export function useSpring(
  start: number,
  set: SpringSet,
  paint: (at: number, speed: number) => void,
) {
  const latest = React.useRef(paint);
  React.useLayoutEffect(() => {
    latest.current = paint;
  });
  const [spring] = React.useState(
    () => new Spring(start, set, (at, speed) => latest.current(at, speed)),
  );
  React.useLayoutEffect(() => {
    latest.current(spring.at, 0);
    return () => spring.stop();
  }, [spring]);
  return spring;
}
