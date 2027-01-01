"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { useValue } from "@/registry/paradise/lib/drag";
import { hand, housing, paint, ring, TONE, tray } from "@/registry/paradise/lib/paint";
import { useSpring } from "@/registry/paradise/lib/spring";

export type SpringTabOption = {
  value: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
};
/** The end of the cap in front of the move is on a stiff spring, the one behind on a soft one: it stretches and catches up. */
const FRONT = { stiffness: 900, damping: 56 };
const BACK = { stiffness: 420, damping: 40 };
const END = 14;

/**
 * Tabs in a tray with one painted cap that is pulled from tab to tab. It is drawn as two ends and a middle, so only
 * transforms move and no corner is pulled out of shape.
 */
export function SpringTabs({
  label,
  options,
  value: given,
  defaultValue,
  onValueChange,
  tone = "navy",
  className,
}: {
  label: string;
  options: readonly SpringTabOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  tone?: "navy" | "red" | "teal" | "yellow";
  className?: string;
}) {
  const [value, set] = useValue(given, defaultValue ?? options[0]?.value ?? "", onValueChange);
  const list = React.useRef<HTMLDivElement>(null);
  const left = React.useRef<HTMLSpanElement>(null);
  const right = React.useRef<HTMLSpanElement>(null);
  const middle = React.useRef<HTMLSpanElement>(null);
  const at = React.useRef({ l: 0, r: 0 });
  const play = useFeel();
  const draw = () => {
    // Held inside the tray, also when it is sent back half way with all its speed.
    const pad = 4;
    const wide = list.current?.clientWidth || Number.POSITIVE_INFINITY;
    const l = Math.max(pad, Math.min(at.current.l, wide - pad - END * 2));
    const r = Math.max(l + END * 2, Math.min(at.current.r, wide - pad));
    if (left.current) left.current.style.transform = `translate3d(${l.toFixed(2)}px, 0, 0)`;
    if (right.current)
      right.current.style.transform = `translate3d(${(r - END).toFixed(2)}px, 0, 0)`;
    if (middle.current)
      middle.current.style.transform = `translate3d(${(l + END - 1).toFixed(2)}px, 0, 0) scaleX(${Math.max(0, r - l - END * 2 + 2).toFixed(2)})`;
  };
  const sl = useSpring(0, FRONT, (x) => {
    at.current.l = x;
    draw();
  });
  const sr = useSpring(0, FRONT, (x) => {
    at.current.r = x;
    draw();
  });
  const first = React.useRef(true);
  React.useLayoutEffect(() => {
    const go = (now: boolean) => {
      const tab = list.current?.querySelector<HTMLElement>("[aria-selected=true]");
      if (!tab) return;
      const [l, r] = [tab.offsetLeft, tab.offsetLeft + tab.offsetWidth];
      const onward = l > sl.target;
      // A list that has wrapped: to another row it goes at once, not across the words.
      now ||= left.current?.style.top !== `${tab.offsetTop}px`;
      sl.to(l, { now, set: onward ? BACK : FRONT });
      sr.to(r, { now, set: onward ? FRONT : BACK });
      for (const end of [left, middle, right])
        if (end.current) {
          end.current.style.top = `${tab.offsetTop}px`;
          end.current.style.height = `${tab.offsetHeight}px`;
        }
    };
    go(first.current);
    first.current = false;
    // The first report comes at once and would skip the way.
    let seen = false;
    const watch = new ResizeObserver(() => {
      if (seen) go(true);
      seen = true;
    });
    if (list.current) watch.observe(list.current);
    return () => watch.disconnect();
  }, [value, sl, sr]);
  const choose = (to: string) => {
    const i = options.findIndex((o) => o.value === to);
    if (set(to)) play("notch", { at: options.length > 1 ? i / (options.length - 1) : 0.5 });
  };
  const piece = "pointer-events-none absolute left-0 bg-(--cap) will-change-transform";
  return (
    <div
      ref={list}
      data-slot="spring-tabs"
      data-feel=""
      role="tablist"
      aria-label={label}
      className={cn(
        housing,
        tray,
        hand,
        TONE[tone],
        paint,
        "relative inline-flex w-fit max-w-full flex-wrap items-center gap-1 rounded-[max(4px,min(var(--r-control)*1.3,16px))] p-[4px] pb-[7px]",
        className,
      )}
    >
      <span
        ref={left}
        aria-hidden
        className={cn(
          piece,
          "w-[14px] rounded-l-[max(3px,min(var(--r-control),11px))] shadow-[inset_0_1px_0_var(--rim),0_3px_0_var(--wall)]",
        )}
      />
      <span
        ref={middle}
        aria-hidden
        className={cn(
          piece,
          "w-px origin-left shadow-[inset_0_1px_0_var(--rim),0_3px_0_var(--wall)]",
        )}
      />
      <span
        ref={right}
        aria-hidden
        className={cn(
          piece,
          "w-[14px] rounded-r-[max(3px,min(var(--r-control),11px))] shadow-[inset_0_1px_0_var(--rim),0_3px_0_var(--wall)]",
        )}
      />
      {options.map((o, i) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => choose(o.value)}
            onKeyDown={(e) => {
              const n = options.length;
              const to = {
                ArrowRight: (i + 1) % n,
                ArrowLeft: (i - 1 + n) % n,
                Home: 0,
                End: n - 1,
              }[e.key];
              const next = to === undefined ? undefined : options[to];
              if (!next) return;
              e.preventDefault();
              choose(next.value);
              e.currentTarget.parentElement
                ?.querySelectorAll<HTMLElement>("[role=tab]")
                [to ?? 0]?.focus();
            }}
            className={cn(
              ring,
              "relative z-1 inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[max(3px,min(var(--r-control),11px))] px-3.5 py-1.5 text-sm font-extrabold transition-colors duration-(--m-fast) focus-visible:outline-offset-1 active:[&>span]:translate-y-px pointer-coarse:min-h-11",
              active ? "text-(--on)" : "text-foreground/80 hover:text-foreground",
            )}
          >
            {o.icon && <span className="[&_svg]:size-4">{o.icon}</span>}
            <span>{o.label}</span>
            {o.badge !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] leading-none font-extrabold tabular-nums",
                  active ? "bg-(--wall) text-(--on)" : "bg-(--body) text-foreground",
                  active && tone === "yellow" && "bg-(--dim)",
                )}
              >
                {o.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
