"use client";
import { Slider as Primitive } from "@base-ui/react/slider";
import { cn } from "cn";

/** One thumb, or two for a range when the value is a pair. */
export function Slider<Value extends number | readonly number[]>({
  className,
  label,
  showValue = true,
  thumbLabels = ["Least", "Most"],
  value,
  defaultValue,
  ...props
}: Omit<Primitive.Root.Props<Value>, "children"> & {
  label: string;
  showValue?: boolean;
  thumbLabels?: readonly [string, string];
}) {
  const range = Array.isArray(value ?? defaultValue);
  return (
    <Primitive.Root
      data-slot="slider"
      value={value}
      defaultValue={defaultValue}
      thumbAlignment="edge"
      className={cn("grid w-full grid-cols-[1fr_auto] gap-x-3 data-disabled:opacity-50", className)}
      {...props}
    >
      <Primitive.Label
        className={cn("text-(length:--fs-control) font-semibold", !showValue && "sr-only")}
      >
        {label}
      </Primitive.Label>
      {showValue && (
        <Primitive.Value className="text-(length:--fs-control) text-muted-foreground tabular-nums" />
      )}
      <Primitive.Control className="col-span-2 flex h-8 cursor-pointer touch-none items-center select-none pointer-coarse:h-11">
        <Primitive.Track className="h-1.5 w-full rounded-(--r-bar) bg-[color-mix(in_oklab,var(--foreground)_18%,transparent)] shadow-(--sh-well)">
          <Primitive.Indicator className="rounded-(--r-bar) bg-primary" />
          {(range ? thumbLabels : [label]).map((name, i) => (
            <Primitive.Thumb
              key={name}
              index={i}
              aria-label={name}
              className="h-(--knob-h) w-5 rounded-(--knob-r) border-(length:--knob-line) border-(--knob-edge) bg-(--knob) [background-image:var(--knob-mark)] shadow-(--sh-knob) transition-[scale] duration-(--t-fast) hover:scale-110 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring data-dragging:scale-115 motion-reduce:transition-none"
            />
          ))}
        </Primitive.Track>
      </Primitive.Control>
    </Primitive.Root>
  );
}
