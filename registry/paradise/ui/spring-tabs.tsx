"use client";
import { cn } from "cn";
import * as React from "react";
import { useFeel } from "@/registry/paradise/lib/click-sound";
import { SPRINGS, useSpring } from "@/registry/paradise/lib/spring";

export type SpringTabOption = {
  value: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
};

/**
 * Tactile spring-driven segmented tabs with a chunky 3D cel-shaded pill that overshoots
 * and settles beneath the chosen option. Supports full WAI-ARIA tablist keyboard navigation.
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
  const [own, setOwn] = React.useState(defaultValue ?? options[0]?.value ?? "");
  const value = given ?? own;
  const listRef = React.useRef<HTMLDivElement>(null);
  const pillRef = React.useRef<HTMLSpanElement>(null);
  const btns = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const play = useFeel();

  const xSpring = useSpring(0, SPRINGS.pop, (at) => {
    if (pillRef.current) pillRef.current.style.left = `${at.toFixed(2)}px`;
  });
  const wSpring = useSpring(0, SPRINGS.pop, (at) => {
    if (pillRef.current) pillRef.current.style.width = `${Math.max(0, at).toFixed(2)}px`;
  });

  const sync = React.useCallback(
    (now = false) => {
      const btn = btns.current[value];
      if (!btn) return;
      xSpring.to(btn.offsetLeft, { now, set: SPRINGS.pop });
      wSpring.to(btn.offsetWidth, { now, set: SPRINGS.pop });
    },
    [value, xSpring, wSpring],
  );

  React.useLayoutEffect(() => {
    sync(true);
  }, []);

  React.useEffect(() => {
    sync(false);
    const el = listRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => sync(true));
    ro.observe(el);
    return () => ro.disconnect();
  }, [sync]);

  const select = (next: string) => {
    if (next === value) return;
    play("notch");
    setOwn(next);
    onValueChange?.(next);
  };

  const pillTone = {
    navy: "bg-[#2a4f84] text-white shadow-[inset_0_-3px_0_#1c345e,0_3px_0_#2c1e5230]",
    red: "bg-[#dc1920] text-white shadow-[inset_0_-3px_0_#9b1634,0_3px_0_#2c1e5230]",
    teal: "bg-[#1f7672] text-white shadow-[inset_0_-3px_0_#165159,0_3px_0_#2c1e5230]",
    yellow: "bg-[#f5c400] text-[#15181e] shadow-[inset_0_-3px_0_#b88c12,0_3px_0_#2c1e5230]",
  }[tone];

  const activeText = tone === "yellow" ? "text-[#15181e]" : "text-white";

  return (
    <div
      ref={listRef}
      data-slot="spring-tabs"
      role="tablist"
      aria-label={label}
      className={cn(
        "relative inline-flex w-fit max-w-full flex-wrap items-center gap-1 rounded-[16px] bg-[#3a3452] p-[5px] shadow-[inset_0_3px_0_#241d3d] select-none dark:bg-[#0e0c18] dark:shadow-[inset_0_3px_0_#000,inset_0_0_0_1px_#5b5574]",
        className,
      )}
    >
      {/* Spring-driven 3D pill indicator */}
      <span
        ref={pillRef}
        aria-hidden
        className={cn("pointer-events-none absolute top-[5px] bottom-[5px] rounded-[11px]", pillTone)}
      >
        <span className="absolute top-[4px] left-[10px] h-[2.5px] w-8 rounded-full bg-white/40" />
      </span>
      {options.map((opt, idx) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              btns.current[opt.value] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => select(opt.value)}
            onKeyDown={(e) => {
              let nextIdx = -1;
              if (e.key === "ArrowRight") nextIdx = (idx + 1) % options.length;
              else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + options.length) % options.length;
              else if (e.key === "Home") nextIdx = 0;
              else if (e.key === "End") nextIdx = options.length - 1;
              if (nextIdx >= 0) {
                e.preventDefault();
                const target = options[nextIdx];
                if (target) {
                  select(target.value);
                  btns.current[target.value]?.focus();
                }
              }
            }}
            className={cn(
              "relative z-1 inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-[11px] px-4 py-1.5 text-sm font-extrabold outline-none transition-colors duration-140 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              active ? activeText : "text-[#d9d3e4] hover:text-white",
            )}
          >
            {opt.icon && <span className="[&_svg]:size-4">{opt.icon}</span>}
            <span>{opt.label}</span>
            {opt.badge !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] leading-none font-extrabold tabular-nums",
                  active ? "bg-black/20" : "bg-white/15",
                )}
              >
                {opt.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
