"use client";
import * as React from "react";

/** Whether an element has come into sight. Once it has, it stays true. `part` of it has to be there, 0 to 1. */
export function useSeen(ref: React.RefObject<HTMLElement | null>, part = 0.35) {
  const [seen, setSeen] = React.useState(false);
  React.useEffect(() => {
    const e = ref.current;
    if (!e || typeof IntersectionObserver === "undefined") return setSeen(true);
    const o = new IntersectionObserver(
      ([x]) => {
        if (!x?.isIntersecting) return;
        setSeen(true);
        o.disconnect();
      },
      { threshold: part },
    );
    o.observe(e);
    return () => o.disconnect();
  }, [ref, part]);
  return seen;
}
