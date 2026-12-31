import { cn } from "cn";
import type * as React from "react";
import {
  MASCOT_POSES,
  type MascotName,
  type MascotPoseId,
} from "@/registry/paradise/lib/mascot-poses";

const MASCOT_META: Record<MascotName, { name: string; ring: string; badge: string }> = {
  pipo: {
    name: "Pipo",
    ring: "bg-[#dc1920]/12 dark:bg-[#ff5a55]/16",
    badge: "bg-[#dc1920] text-white",
  },
  flo: {
    name: "Flo",
    ring: "bg-[#e4ea35]/28 dark:bg-[#e4ea35]/18",
    badge: "bg-[#e4ea35] text-[#15181e]",
  },
  flavo: {
    name: "Flavo",
    ring: "bg-[#f26a14]/16 dark:bg-[#ff9a4d]/18",
    badge: "bg-[#f26a14] text-[#15181e]",
  },
};

/**
 * Lobby-art empty state featuring Pipo, Flo or Flavo standing on a cel-shaded studio plinth.
 */
export function MascotEmpty({
  mascot = "pipo",
  pose = "think",
  title,
  description,
  action,
  showBadge = false,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  mascot?: MascotName;
  pose?: MascotPoseId;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  showBadge?: boolean;
}) {
  const meta = MASCOT_META[mascot];
  const svg = MASCOT_POSES[mascot][pose];
  return (
    <div
      data-slot="mascot-empty"
      data-mascot={mascot}
      className={cn(
        "flex flex-col items-center rounded-[22px] border-2 border-border bg-card px-6 py-8 text-center shadow-[0_6px_0_rgb(44_30_82/0.08)]",
        className,
      )}
      {...props}
    >
      <div className="relative mb-3 flex items-end justify-center pt-2">
        {/* Soft cel-shaded studio backdrop disc and floor shadow */}
        <span aria-hidden className={cn("absolute bottom-2 size-28 rounded-full", meta.ring)} />
        <span
          aria-hidden
          className="absolute bottom-1 h-4 w-28 rounded-full bg-[#2c1e52]/18 dark:bg-black/45"
        />
        <img
          src={`data:image/svg+xml,${encodeURIComponent(svg)}`}
          alt={`${meta.name} illustration`}
          draggable={false}
          className="relative z-1 h-34 w-auto select-none"
        />
        {showBadge && (
          <span
            className={cn(
              "absolute -top-1 -right-2 z-2 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold shadow-[inset_0_-2px_0_rgb(20_16_38/0.2)]",
              meta.badge,
            )}
          >
            {meta.name}
          </span>
        )}
      </div>
      <h3 className="font-heading text-lg font-extrabold tracking-tight text-foreground">
        {title}
      </h3>
      {description && (
        <p className="mt-1 max-w-[38ch] text-sm leading-relaxed text-pretty text-muted-foreground">
          {description}
        </p>
      )}
      {action && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">{action}</div>
      )}
    </div>
  );
}
