"use client";
import * as React from "react";

export type Drag = {
  /** Way from where it was taken, in pixels, and how fast it goes now, in pixels a second. */
  dx: number;
  dy: number;
  vx: number;
  vy: number;
  /** Where the finger is, from the middle of the element. */
  x: number;
  y: number;
  /** It went further than a shaky tap. */
  moved: boolean;
};
type Options = {
  disabled?: boolean;
  /** Taken in hand. Say `false` to leave it. */
  start?: (d: Drag, e: React.PointerEvent<HTMLElement>) => void | false;
  move?: (d: Drag, e: React.PointerEvent<HTMLElement>) => void;
  end?: (d: Drag) => void;
};
/**
 * A thing that follows the finger. It keeps the pointer when the hand leaves the part, knows the speed at which it is let
 * go, and swallows the click that a browser sends after a real drag.
 */
export function useDrag(options: Options) {
  const latest = React.useRef(options);
  React.useLayoutEffect(() => {
    latest.current = options;
  });
  const [on] = React.useState(() => {
    let held: {
      id: number;
      x: number;
      y: number;
      trail: { t: number; x: number; y: number }[];
      d: Drag;
    } | null = null;
    let swallow = false;
    const end = (e: { timeStamp: number }) => {
      if (!held) return;
      const { d, trail } = held;
      // Held still first, it is let go and not thrown.
      if (e.timeStamp - (trail.at(-1)?.t ?? 0) > 80) d.vx = d.vy = 0;
      held = null;
      swallow = d.moved;
      latest.current.end?.(d);
    };
    return {
      onPointerDown(e: React.PointerEvent<HTMLElement>) {
        swallow = false;
        if (latest.current.disabled || held || e.button !== 0) return;
        const r = e.currentTarget.getBoundingClientRect();
        const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
        const d = { dx: 0, dy: 0, vx: 0, vy: 0, x: e.clientX - x, y: e.clientY - y, moved: false };
        if (latest.current.start?.(d, e) === false) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        held = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          trail: [{ t: e.timeStamp, x: e.clientX, y: e.clientY }],
          d,
        };
      },
      onPointerMove(e: React.PointerEvent<HTMLElement>) {
        if (!held || held.id !== e.pointerId) return;
        const { d, trail } = held;
        d.x += e.clientX - held.x - d.dx;
        d.y += e.clientY - held.y - d.dy;
        d.dx = e.clientX - held.x;
        d.dy = e.clientY - held.y;
        d.moved ||= Math.hypot(d.dx, d.dy) > 4;
        trail.push({ t: e.timeStamp, x: e.clientX, y: e.clientY });
        while (trail.length > 2 && e.timeStamp - (trail[0]?.t ?? 0) > 80) trail.shift();
        const from = trail[0];
        const s = from ? (e.timeStamp - from.t) / 1000 : 0;
        if (from && s > 0.004) {
          d.vx = (e.clientX - from.x) / s;
          d.vy = (e.clientY - from.y) / s;
        }
        latest.current.move?.(d, e);
      },
      onPointerUp: end,
      onPointerCancel: end,
      onLostPointerCapture: end,
      onClickCapture(e: React.MouseEvent) {
        if (!swallow || e.detail === 0) return;
        swallow = false;
        e.preventDefault();
        e.stopPropagation();
      },
    };
  });
  return on;
}
/** What the keys of a slider do to a value. `undefined` for any other key. */
export function byKey(
  key: string,
  value: number,
  { min, max, step, page = step * 5 }: { min: number; max: number; step: number; page?: number },
) {
  const to = {
    ArrowUp: value + step,
    ArrowRight: value + step,
    ArrowDown: value - step,
    ArrowLeft: value - step,
    PageUp: value + page,
    PageDown: value - page,
    Home: min,
    End: max,
  }[key];
  return to === undefined ? undefined : snap(to, { min, max, step });
}
/** The nearest step, without the crumbs of a sum of fractions. */
export const snap = (n: number, { min, max, step }: { min: number; max: number; step: number }) =>
  Number(Math.max(min, Math.min(max, min + Math.round((n - min) / step) * step)).toFixed(6));
/** Kept by the part itself, or from outside when `given` is there. */
export function useValue<T>(given: T | undefined, first: T, tell?: (value: T) => void) {
  const [own, setOwn] = React.useState(first);
  const value = given === undefined ? own : given;
  const now = React.useRef(value);
  const say = React.useRef(tell);
  React.useLayoutEffect(() => {
    now.current = value;
    say.current = tell;
  });
  /** Says whether it was a change. */
  const [set] = React.useState(() => (to: T) => {
    if (Object.is(to, now.current)) return false;
    now.current = to;
    setOwn(to);
    say.current?.(to);
    return true;
  });
  return [value, set, now] as const;
}
