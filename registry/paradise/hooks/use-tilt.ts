"use client";
import * as React from "react";
import { calm, Spring } from "@/registry/paradise/lib/spring";

export type TiltOptions = {
  /** Degrees at the edge. */
  max?: number;
  /** How much it grows while a hand is on it. */
  scale?: number;
  /** Follows the way a phone is held. On an iPhone the first touch asks for leave. */
  lean?: boolean;
  disabled?: boolean;
  /** Called for every frame: x and y from -1 to 1, and how far it is from lying flat, 0 to 1. */
  onTilt?: (x: number, y: number, lift: number) => void;
};
/** A heavy card: it goes with the hand at once, and swings a little when it is let go. */
const HAND = { stiffness: 260, damping: 24 };
const FREE = { stiffness: 120, damping: 11 };
type Asks = { requestPermission?: () => Promise<string> };

/**
 * Tilts any element under the mouse or a finger, as if it were pressed down where the hand is. Give `ref` to what tilts.
 * Give `area` to a parent that stays still and it is that which feels the hand, so the edge cannot turn away from it.
 * Only `transform` changes. With reduced motion it lies still.
 */
export function useTilt<
  T extends HTMLElement = HTMLDivElement,
  A extends HTMLElement = HTMLDivElement,
>(options: TiltOptions = {}) {
  const ref = React.useRef<T>(null);
  const area = React.useRef<A>(null);
  const latest = React.useRef(options);
  React.useLayoutEffect(() => {
    latest.current = options;
  });
  const { disabled = false, lean = false } = options;
  React.useEffect(() => {
    const card = ref.current;
    const feels = area.current ?? card;
    if (!card || !feels || disabled) return;
    let frame = 0;
    let box: DOMRect | null = null;
    let touched = false;
    const draw = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        const { max = 11, scale = 1.03, onTilt } = latest.current;
        const [tx, ty, up] = [x.at, y.at, lift.at];
        card.style.transform = `perspective(900px) rotateX(${(-ty * max).toFixed(3)}deg) rotateY(${(tx * max).toFixed(3)}deg) scale(${(1 + (scale - 1) * up).toFixed(4)})`;
        onTilt?.(tx, ty, up);
      });
    };
    const x = new Spring(0, HAND, draw);
    const y = new Spring(0, HAND, draw);
    const lift = new Spring(0, HAND, draw);
    const to = (nx: number, ny: number, up: number, set = HAND) => {
      x.to(nx, { set });
      y.to(ny, { set });
      lift.to(up, { set });
    };
    const at = (e: PointerEvent) => {
      if (calm()) return;
      // Measured once, while it lies flat.
      box ??= feels.getBoundingClientRect();
      const part = (v: number) => Math.max(-1, Math.min(1, v * 2 - 1));
      // A finger or a button presses harder.
      const hard = e.buttons ? 1.25 : 1;
      to(
        part((e.clientX - box.left) / box.width) * hard,
        part((e.clientY - box.top) / box.height) * hard,
        e.buttons ? 0.55 : 1,
      );
    };
    const enter = () => {
      box = null;
    };
    const down = (e: PointerEvent) => {
      touched = true;
      if (e.pointerType !== "mouse") box = null;
      at(e);
    };
    const leave = () => {
      touched = false;
      box = null;
      to(0, 0, 0, FREE);
    };
    const up = (e: PointerEvent) => (e.pointerType === "mouse" ? at(e) : leave());
    const moved = () => {
      box = null;
    };
    const list = [["pointerenter", enter], ["pointermove", at], ["pointerdown", down], ["pointerup", up], ["pointerleave", leave], ["pointercancel", leave]] as const; // prettier-ignore
    for (const [name, f] of list) feels.addEventListener(name, f as EventListener);
    addEventListener("scroll", moved, { passive: true, capture: true });

    // The way it was held at first is flat, and slowly follows how it is held now.
    let rest: [number, number] | null = null;
    const turned = (e: DeviceOrientationEvent) => {
      if (touched || calm() || e.beta === null || e.gamma === null) return;
      const [g, b] = [e.gamma, e.beta];
      rest ??= [g, b];
      rest = [rest[0] + (g - rest[0]) * 0.012, rest[1] + (b - rest[1]) * 0.012];
      const part = (v: number) => Math.max(-1, Math.min(1, v / 20));
      to(part(g - rest[0]), part(b - rest[1]), 0.3);
    };
    const Orientation =
      typeof DeviceOrientationEvent === "undefined"
        ? undefined
        : (DeviceOrientationEvent as unknown as Asks);
    const ask = () => {
      Orientation?.requestPermission?.().then(
        (answer) => answer === "granted" && addEventListener("deviceorientation", turned),
        () => undefined,
      );
    };
    const leans = lean && matchMedia("(pointer: coarse)").matches;
    if (leans && Orientation?.requestPermission)
      feels.addEventListener("pointerup", ask, { once: true });
    else if (leans) addEventListener("deviceorientation", turned);
    return () => {
      for (const [name, f] of list) feels.removeEventListener(name, f as EventListener);
      feels.removeEventListener("pointerup", ask);
      removeEventListener("deviceorientation", turned);
      removeEventListener("scroll", moved, { capture: true });
      for (const s of [x, y, lift]) s.stop();
      cancelAnimationFrame(frame);
      card.style.transform = "";
      latest.current.onTilt?.(0, 0, 0);
    };
  }, [disabled, lean]);
  return { ref, area };
}
