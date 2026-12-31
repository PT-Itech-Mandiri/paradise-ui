"use client";
import { Meter as Primitive } from "@base-ui/react/meter";
import { cn } from "cn";

const TONE = {
  default: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
};
/** How full something is: a rack, a budget. */
export function Meter({
  className,
  label,
  value,
  min = 0,
  max = 100,
  tone = "default",
  valueText,
  ...props
}: Omit<Primitive.Root.Props, "children"> & {
  label: string;
  tone?: keyof typeof TONE;
  valueText?: string;
}) {
  return (
    <Primitive.Root
      data-slot="meter"
      value={value}
      min={min}
      max={max}
      aria-valuetext={valueText}
      className={cn("grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5", className)}
      {...props}
    >
      <Primitive.Label className="truncate text-(length:--fs-small) font-medium">
        {label}
      </Primitive.Label>
      <Primitive.Value className="text-(length:--fs-small) text-muted-foreground tabular-nums">
        {(shown) => valueText ?? shown}
      </Primitive.Value>
      <Primitive.Track className="col-span-2 h-2 overflow-hidden rounded-(--r-bar) bg-[color-mix(in_oklab,var(--foreground)_13%,transparent)] shadow-(--sh-well)">
        <Primitive.Indicator
          style={{ width: undefined, translate: `${((value - min) / (max - min) - 1) * 100}%` }}
          className={cn(
            "h-full w-full rounded-(--r-bar) transition-[translate] duration-300 ease-(--ease) motion-reduce:transition-none",
            TONE[tone],
          )}
        />
      </Primitive.Track>
    </Primitive.Root>
  );
}
