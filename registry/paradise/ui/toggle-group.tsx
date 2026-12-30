"use client";
import { ToggleGroup as Primitive } from "@base-ui/react/toggle-group";
import { cn } from "cn";

/** Toggles in a row. `multiple` lets more than one be on. */
export function ToggleGroup<Value extends string>({ className, ...props }: Primitive.Props<Value>) {
  return (
    <Primitive
      data-slot="toggle-group"
      className={cn(
        "inline-flex w-fit items-center gap-0.5 rounded-[calc(var(--r-control)+3px)] border-(length:--bw-control) border-edge bg-card p-0.5 data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    />
  );
}
