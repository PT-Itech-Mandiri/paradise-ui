"use client";
import { Progress as Primitive } from "@base-ui/react/progress";
import { cn } from "cn";

/** How far a task is. `value={null}` when nobody knows. */
export function Progress({
  className,
  label,
  showValue = true,
  value,
  min = 0,
  max = 100,
  ...props
}: Omit<Primitive.Root.Props, "children"> & { label: string; showValue?: boolean }) {
  return (
    <Primitive.Root
      data-slot="progress"
      value={value}
      min={min}
      max={max}
      className={cn("grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5", className)}
      {...props}
    >
      <Primitive.Label
        className={cn(
          "min-w-0 text-(length:--fs-small) font-medium wrap-anywhere",
          !showValue && "sr-only",
        )}
      >
        {label}
      </Primitive.Label>
      {showValue && (
        <Primitive.Value className="text-(length:--fs-small) text-muted-foreground tabular-nums" />
      )}
      <Primitive.Track className="col-span-2 h-2 overflow-hidden rounded-(--r-bar) bg-[color-mix(in_oklab,var(--foreground)_13%,transparent)] shadow-(--sh-well)">
        <Primitive.Indicator
          style={{
            width: undefined,
            translate: value === null ? undefined : `${((value - min) / (max - min) - 1) * 100}%`,
          }}
          className="h-full w-full rounded-(--r-bar) bg-primary transition-[translate] duration-(--m-box) ease-(--ease-glide) data-indeterminate:w-1/3 data-indeterminate:animate-[paradise-slide_1.4s_ease-in-out_infinite] motion-reduce:data-indeterminate:w-full motion-reduce:data-indeterminate:animate-pulse"
        />
      </Primitive.Track>
    </Primitive.Root>
  );
}
