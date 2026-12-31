"use client";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { cn } from "cn";
import type * as React from "react";
import { focus } from "@/registry/paradise/lib/look";

/** One of two to five short choices, all in sight. The segments are equally wide, so the mark only has to slide. */
export function SegmentedControl<Value extends string>({
  options,
  value,
  onValueChange,
  label,
  size = "default",
  className,
  disabled,
  name,
}: {
  options: readonly {
    value: Value;
    label: string;
    icon?: React.ReactNode;
    iconOnly?: boolean;
    disabled?: boolean;
  }[];
  value: Value;
  onValueChange: (value: Value) => void;
  label: string;
  size?: "sm" | "default";
  className?: string;
  disabled?: boolean;
  name?: string;
}) {
  const at = options.findIndex((o) => o.value === value);
  return (
    <RadioGroup
      data-slot="segmented-control"
      aria-label={label}
      value={value}
      onValueChange={(v) => onValueChange(v)}
      disabled={disabled}
      name={name}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      className={cn(
        "relative isolate grid w-fit rounded-[calc(var(--r-control)+1px)] border-(length:--bw-control) border-edge bg-muted p-[3px] shadow-(--sh-well)",
        size === "sm" ? "h-(--h-sm)" : "h-(--h-md)",
        disabled && "opacity-50",
        className,
      )}
    >
      <span
        aria-hidden
        style={{
          width: `calc((100% - 6px) / ${options.length})`,
          translate: `${Math.max(at, 0) * 100}%`,
        }}
        className={cn(
          "absolute inset-y-[3px] left-[3px] -z-1 rounded-[calc(var(--r-control)-3px)] bg-(--raise) shadow-(--sh-key) ring-1 ring-edge transition-[translate] duration-(--t-pop) ease-(--ease) motion-reduce:transition-none",
          at < 0 && "opacity-0",
        )}
      />
      {options.map((o) => (
        <Radio.Root
          key={o.value}
          value={o.value}
          disabled={o.disabled}
          aria-label={o.label}
          className={cn(
            "flex cursor-pointer items-center justify-center gap-1.5 rounded-[calc(var(--r-control)-3px)] px-3 text-(length:--fs-small) font-semibold whitespace-nowrap text-muted-foreground transition-colors duration-(--t-fast) select-none hover:text-foreground data-checked:text-foreground data-disabled:cursor-not-allowed data-disabled:opacity-45 [&_svg]:size-4",
            focus,
            "focus-visible:-outline-offset-1",
            o.iconOnly && "px-2",
          )}
        >
          {o.icon}
          {!o.iconOnly && o.label}
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}
