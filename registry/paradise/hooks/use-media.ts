"use client";
import * as React from "react";

/** Whether the page fits a media query, such as `(max-width: 767px)`. False on a server. */
export function useMedia(query: string) {
  return React.useSyncExternalStore(
    (tell) => {
      const m = matchMedia(query);
      m.addEventListener("change", tell);
      return () => m.removeEventListener("change", tell);
    },
    () => matchMedia(query).matches,
    () => false,
  );
}
