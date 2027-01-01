"use client";
import * as React from "react";

/** How wide an element is inside, in whole pixels, and whenever that changes. 0 until it was measured. */
export function useWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = React.useState(0);
  React.useLayoutEffect(() => {
    const e = ref.current;
    if (!e) return;
    const read = () => setWidth(Math.round(e.clientWidth));
    read();
    if (typeof ResizeObserver === "undefined") return;
    const o = new ResizeObserver(read);
    o.observe(e);
    return () => o.disconnect();
  }, [ref]);
  return width;
}
