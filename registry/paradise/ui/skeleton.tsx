import { cn } from "cn";
import type * as React from "react";

/** Holds the place of what is loading, in its size. Its tone breathes; nothing runs across it. */
export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden
      className={cn(
        "h-4 animate-pulse rounded-(--r-item) bg-[color-mix(in_oklab,var(--foreground)_11%,transparent)] motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  );
}
