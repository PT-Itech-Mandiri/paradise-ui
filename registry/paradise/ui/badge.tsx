import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type * as React from "react";
import { Turn } from "@/registry/paradise/lib/motion";

export const badgeVariants = cva(
  "inline-flex h-[1.75em] w-fit shrink-0 items-center gap-1 rounded-(--r-tag) border border-(--fill-line) px-[0.65em] text-(length:--fs-small) leading-none font-semibold whitespace-nowrap transition-colors duration-(--m-fast) [&_svg]:size-[1.15em]",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        neutral: "bg-muted text-foreground",
        outline: "border-edge bg-transparent text-foreground",
        success: "bg-success-soft text-success",
        warning: "bg-warning-soft text-warning",
        info: "bg-info-soft text-info",
        destructive: "bg-destructive-soft text-destructive",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);
export type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;
/** A short state. `dot` puts the colour in a point, so the word is not alone in telling. */
export function Badge({
  className,
  variant,
  dot = false,
  children,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { dot?: boolean }) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && <span aria-hidden className="size-[0.5em] rounded-full bg-current" />}
      {children}
    </span>
  );
}
/** A number on something else: unread, waiting. Above 99 it says 99+. */
export function CountBadge({
  count,
  label,
  className,
}: {
  count: number;
  label: string;
  className?: string;
}) {
  return (
    <span
      data-slot="count-badge"
      className={cn(
        "inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[11px] leading-none font-bold text-primary-foreground tabular-nums",
        className,
      )}
    >
      <Turn aria-hidden on={count} className="inline-block">
        {count > 99 ? "99+" : count}
      </Turn>
      <span className="sr-only">{`${count} ${label}`}</span>
    </span>
  );
}
