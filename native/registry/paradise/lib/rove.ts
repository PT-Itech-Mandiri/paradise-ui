import * as React from "react";
import { Platform } from "react-native";

/**
 * In a browser a row of tools is one stop for Tab, and the arrows go between them. Every tool carries `data-rove`. A phone has
 * no keys, and this does nothing there.
 */
export function useRove(box: React.RefObject<unknown>, vertical: boolean, rtl: boolean) {
  const stop = React.useRef<HTMLElement | null>(null);
  React.useEffect(() => {
    if (Platform.OS !== "web") return;
    const el = box.current as unknown as HTMLElement | null;
    if (!el?.querySelectorAll) return;
    const items = () =>
      [...el.querySelectorAll<HTMLElement>("[data-rove]")].filter(
        (i) => i.getAttribute("aria-disabled") !== "true",
      );
    const only = (one: HTMLElement | undefined) => {
      stop.current = one ?? null;
      for (const i of items()) i.tabIndex = i === one ? 0 : -1;
    };
    const all = items();
    only(stop.current && all.includes(stop.current) ? stop.current : all[0]);
    const focus = (e: FocusEvent) => {
      const at = items().find((i) => i === e.target);
      if (at) only(at);
    };
    const key = (e: KeyboardEvent) => {
      const list = items();
      const at = list.indexOf(e.target as HTMLElement);
      const next = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
      const back = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
      const to =
        e.key === next
          ? (at + 1) % list.length
          : e.key === back
            ? (at - 1 + list.length) % list.length
            : e.key === "Home"
              ? 0
              : e.key === "End"
                ? list.length - 1
                : -1;
      if (at < 0 || to < 0) return;
      e.preventDefault();
      list[to]?.focus();
    };
    el.addEventListener("focusin", focus);
    el.addEventListener("keydown", key);
    return () => {
      el.removeEventListener("focusin", focus);
      el.removeEventListener("keydown", key);
    };
  });
}
