"use client";
import { IconX } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { focus, pressSmall, touch } from "@/registry/paradise/lib/look";
import { Presence } from "@/registry/paradise/lib/motion";

/** Something a person put there and can take away. */
export function Tag({
  className,
  children,
  onRemove,
  removeLabel,
  icon,
  ...props
}: React.ComponentProps<"span"> & {
  onRemove?: () => void;
  removeLabel?: string;
  icon?: React.ReactNode;
}) {
  return (
    <span
      data-slot="tag"
      className={cn(
        "inline-flex h-[calc(var(--h-sm)*0.88)] w-fit max-w-full items-center gap-1.5 rounded-(--r-tag) border border-edge bg-card px-2.5 text-(length:--fs-small) font-medium [&_svg]:size-3.5",
        onRemove && "pr-1",
        className,
      )}
      {...props}
    >
      {icon}
      <span className="truncate">{children}</span>
      {onRemove && (
        <button
          type="button"
          aria-label={
            removeLabel ?? `Remove ${typeof children === "string" ? children : ""}`.trim()
          }
          onClick={onRemove}
          className={cn(
            "flex size-4.5 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground",
            focus,
            pressSmall,
            touch,
          )}
        >
          <IconX aria-hidden />
        </button>
      )}
    </span>
  );
}
/** Tags that come and go. The ones behind close up. Give each a key. */
export function TagList({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="tag-list"
      className={cn("flex max-w-full min-w-0 flex-wrap items-center gap-2 empty:hidden", className)}
      {...props}
    >
      <Presence row className="inline-flex max-w-full shrink-0">
        {children}
      </Presence>
    </div>
  );
}
