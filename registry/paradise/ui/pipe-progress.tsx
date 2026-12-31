"use client";
import { cn } from "cn";
import * as React from "react";
import { useSpring } from "@/registry/paradise/lib/spring";

type LiquidTone = "teal" | "red" | "yellow" | "navy";
const LIQUID: Record<LiquidTone, { base: string; shade: string; badge: string }> = {
  teal: { base: "#1f7672", shade: "#18515a", badge: "bg-[#1f7672] text-white" },
  red: { base: "#dc1920", shade: "#9c1634", badge: "bg-[#dc1920] text-white" },
  yellow: { base: "#f5c400", shade: "#bd8d14", badge: "bg-[#f5c400] text-[#15181e]" },
  navy: { base: "#2a4f84", shade: "#1b325c", badge: "bg-[#2a4f84] text-white" },
};

/**
 * A lobby-art steel pipe with bolted end flanges and a sight glass that fills smoothly as work progresses.
 * Pass `value={null}` for an indeterminate flow.
 */
export function PipeProgress({
  label,
  value,
  max = 100,
  tone = "teal",
  showValue = true,
  unit = "%",
  className,
}: {
  label: string;
  value: number | null;
  max?: number;
  tone?: LiquidTone;
  showValue?: boolean;
  unit?: string;
  className?: string;
}) {
  const ratio = value === null ? 0 : Math.max(0, Math.min(1, value / max));
  const fill = React.useRef<HTMLSpanElement>(null);
  const spring = useSpring(ratio, { stiffness: 260, damping: 28 }, (at) => {
    if (fill.current)
      fill.current.style.transform = `translate3d(${((at - 1) * 100).toFixed(2)}%, 0, 0)`;
  });
  React.useEffect(() => {
    if (value !== null) spring.to(ratio);
  }, [ratio, value, spring]);

  const paint = LIQUID[tone];
  const readout =
    value === null ? "Flowing" : unit === "%" ? `${Math.round(ratio * 100)}%` : `${value} ${unit}`;

  return (
    <div
      data-slot="pipe-progress"
      className={cn("flex w-full flex-col gap-2 select-none", className)}
    >
      <div className="flex items-center justify-between gap-3 text-sm font-bold">
        <span>{label}</span>
        {showValue && (
          <span
            className={cn(
              "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-extrabold tabular-nums shadow-[inset_0_-2px_0_rgb(44_30_82/0.24)]",
              paint.badge,
            )}
          >
            {readout}
          </span>
        )}
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value === null ? undefined : Math.round(Math.max(0, Math.min(max, value)))}
        aria-valuetext={readout}
        className="relative flex h-12 items-center"
      >
        {/* Soft cast shadow beneath the pipe */}
        <span
          aria-hidden
          className="absolute inset-x-3 bottom-[3px] h-3 rounded-full bg-[#2c1e52]/20 dark:bg-black/45"
        />
        {/* Left bolted steel flange */}
        <FlangeCap side="left" />
        {/* Main steel pipe barrel with cutaway sight glass */}
        <div className="relative z-1 flex h-8 flex-1 items-center overflow-hidden bg-[#9aa0a8] px-1.5 shadow-[inset_0_-5px_0_#7d7b91]">
          {/* Recessed dark glass channel */}
          <div className="relative h-5 w-full overflow-hidden rounded-full bg-[#2f2a44] shadow-[inset_0_3px_0_#1e1932]">
            {value === null ? (
              <span
                aria-hidden
                className="absolute inset-y-0 left-0 w-2/5 animate-[paradise-slide_1.5s_ease-in-out_infinite] rounded-full motion-reduce:w-full motion-reduce:animate-none"
                style={{ background: paint.base, boxShadow: `inset 0 -3px 0 ${paint.shade}` }}
              ></span>
            ) : (
              <span
                ref={fill}
                aria-hidden
                className="absolute inset-0 rounded-full will-change-transform"
                style={{
                  background: paint.base,
                  boxShadow: `inset 0 -3px 0 ${paint.shade}`,
                  transform: `translate3d(${((ratio - 1) * 100).toFixed(2)}%, 0, 0)`,
                }}
              ></span>
            )}
            {/* Sight-glass scale ticks */}
            <div aria-hidden className="pointer-events-none absolute inset-0 flex justify-evenly">
              {[1, 2, 3, 4].map((n) => (
                <span key={n} className="h-2 w-[2px] rounded-b-full bg-[#9aa0a8]" />
              ))}
            </div>
          </div>
        </div>
        {/* Right bolted steel flange */}
        <FlangeCap side="right" />
      </div>
    </div>
  );
}

function FlangeCap({ side }: { side: "left" | "right" }) {
  return (
    <span aria-hidden className="relative z-2 flex h-11 w-5 shrink-0 items-center">
      {/* Bolt nuts protruding outward */}
      <span
        className={cn(
          "absolute flex h-9 flex-col justify-between",
          side === "left" ? "-left-[3px]" : "-right-[3px]",
        )}
      >
        <span className="h-[6px] w-[6px] rounded-[2px] bg-[#6d6a86]" />
        <span className="h-[6px] w-[6px] rounded-[2px] bg-[#6d6a86]" />
      </span>
      {/* Twin flange plates */}
      <span className="relative flex h-full w-full gap-[2px]">
        <span className="h-full flex-1 rounded-[3px] bg-[#a9aeb6] shadow-[inset_0_-6px_0_#807e94]" />
        <span className="h-full flex-1 rounded-[3px] bg-[#9aa0a8] shadow-[inset_0_-6px_0_#76748b]" />
      </span>
    </span>
  );
}
