import { IconArrowDownRight, IconArrowUpRight } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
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
      <p className="text-[calc(var(--fs-control)*1.9)] leading-tight font-heading font-(weight:--w-title) tracking-(--track-title) tabular-nums">
        {value}
        {unit && (
          <span className="ml-1 text-(length:--fs-control) font-medium tracking-normal text-muted-foreground">
            {unit}
          </span>
        )}
      </p>
      {(change !== undefined || note) && (
        <p className="flex flex-wrap items-center gap-x-1.5 text-(length:--fs-small) text-muted-foreground">
          {change !== undefined && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 font-semibold tabular-nums",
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
