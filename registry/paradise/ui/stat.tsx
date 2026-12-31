import { IconArrowDownRight, IconArrowUpRight } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { Turn } from "@/registry/paradise/lib/motion";
import { Card } from "@/registry/paradise/ui/card";

/** One number that matters. `good` says whether the change is a good one, since less is often better. */
export function Stat({
  label,
  value,
  unit,
  change,
  good = true,
  note,
  icon,
  className,
  children,
  ...props
}: React.ComponentProps<"section"> & {
  label: string;
  value: React.ReactNode;
  unit?: string;
  change?: number;
  good?: boolean;
  note?: string;
  icon?: React.ReactNode;
}) {
  // A long figure gets smaller, never broken in the middle.
  const long = typeof value === "object" ? 0 : String(value).length;
  const Arrow = (change ?? 0) < 0 ? IconArrowDownRight : IconArrowUpRight;
  return (
    <Card
      data-slot="stat"
      className={cn("gap-1 px-(--box-x) py-[calc(var(--pad-box)*0.85)]", className)}
      {...props}
    >
      <div className="flex items-center justify-between gap-2 text-(length:--fs-small) font-medium text-muted-foreground">
        <h3 className="truncate">{label}</h3>
        {icon && <span className="[&_svg]:size-4.5">{icon}</span>}
      </div>
      <div className={cn(long > 7 && "@container")}>
        <p
          style={{ "--long": long } as React.CSSProperties}
          className={cn(
            "text-[calc(var(--fs-control)*1.9)] leading-tight font-heading font-(weight:--w-title) tracking-(--track-title) tabular-nums",
            long > 7 &&
              "text-[clamp(var(--fs-control),calc(100cqi/(var(--long)*0.64)),calc(var(--fs-control)*1.9))]",
            !long && "wrap-anywhere",
          )}
        >
          <Turn
            on={long ? value : null}
            className={cn("inline-block", long && "whitespace-nowrap")}
          >
            {value}
          </Turn>
          {unit && " "}
          {unit && (
            <span className="text-(length:--fs-control) font-medium tracking-normal text-muted-foreground">
              {unit}
            </span>
          )}
        </p>
      </div>
      {(change !== undefined || note) && (
        <p className="flex flex-wrap items-center gap-x-1.5 text-(length:--fs-small) text-muted-foreground">
          {change !== undefined && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 font-semibold tabular-nums transition-colors duration-(--m-fast)",
                good ? "text-success" : "text-destructive",
              )}
            >
              <Arrow aria-hidden className="size-4" />
              <span className="sr-only">{change < 0 ? "down" : "up"}</span>
              {Math.abs(change)}%
            </span>
          )}
          {note}
        </p>
      )}
      {children}
    </Card>
  );
}
