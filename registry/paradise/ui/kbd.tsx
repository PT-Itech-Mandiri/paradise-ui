import { cn } from "cn";
import type * as React from "react";

export function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-[min(var(--r-item),5px)] border border-b-2 border-edge bg-card px-1.5 font-sans text-[11px] leading-none font-semibold text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}
/** Keys pressed together. */
export function KbdGroup({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  );
}
