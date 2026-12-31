import { Easing, type SharedValue, withSpring, withTiming } from "react-native-reanimated";

export type SpringSet = { stiffness: number; damping: number };
/** Ready ones, as on the web. `press` answers at once, `pop` goes a little too far, `roll` turns heavy things. */
export const SPRINGS = {
  press: { stiffness: 1400, damping: 62 },
  pop: { stiffness: 620, damping: 20 },
  roll: { stiffness: 260, damping: 25 },
  follow: { stiffness: 520, damping: 34 },
} as const satisfies Record<string, SpringSet>;
/** Goes there like something on a spring. With less movement asked for it is there at once. */
export function bounce(
  to: number,
  set: SpringSet,
  still: boolean,
  velocity = 0,
  done?: (finished?: boolean) => void,
) {
  "worklet";
  return still
    ? withTiming(to, { duration: 0 }, done)
    : withSpring(to, { ...set, mass: 1, velocity }, done);
}
/**
 * How fast a finger was when it let go. One that held still first throws nothing, though a browser still tells the speed it had
 * before. `last` is when it moved last: `last.set(Date.now())` with every move.
 */
export function thrown(velocity: number, last: SharedValue<number>) {
  "worklet";
  return Date.now() - last.get() > 80 ? 0 : velocity;
}
export const OUT = Easing.bezier(0.23, 1, 0.32, 1);
/** The nearest step, without the crumbs of a sum of fractions. */
export function snap(n: number, min: number, max: number, step: number) {
  "worklet";
  const to = Math.max(min, Math.min(max, min + Math.round((n - min) / step) * step));
  return Math.round(to * 1e6) / 1e6;
}
