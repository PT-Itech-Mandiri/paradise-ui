"use client";
import * as React from "react";
import { confetti, type ConfettiOptions } from "@/registry/paradise/lib/confetti";

/**
 * A little feast for something that went well. Give `ref` to what it comes from and call `celebrate` once the thing is done:
 * elbows, tees and flanges fly up from it, or cut paper with `kind: "paper"`. With reduced motion nothing flies, so say it in
 * words too.
 */
export function useCelebrate<T extends Element = HTMLElement>(
  options: ConfettiOptions & { onHit?: (hard: number) => void } = {},
) {
  const ref = React.useRef<T>(null);
  const latest = React.useRef(options);
  React.useLayoutEffect(() => {
    latest.current = options;
  });
  const celebrate = React.useCallback(
    (from?: Element | { x: number; y: number } | null) =>
      confetti(from ?? ref.current, latest.current),
    [],
  );
  return { ref, celebrate };
}
