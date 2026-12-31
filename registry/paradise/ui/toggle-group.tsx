"use client";
import { ToggleGroup as Primitive } from "@base-ui/react/toggle-group";
import { cn } from "cn";
import { Glide } from "@/registry/paradise/lib/motion";

/** Toggles in a row. `multiple` lets more than one be on. */
export function ToggleGroup<Value extends string>({
  className,
  children,
  ...props
}: Primitive.Props<Value>) {
  return (
    <Primitive
      data-slot="toggle-group"
      className={cn(
        "relative isolate inline-flex w-fit max-w-full items-center gap-0.5 rounded-[calc(var(--r-control)+3px)] border-(length:--bw-control) border-edge bg-card p-0.5 data-[orientation=vertical]:flex-col data-glides:[&_[data-pressed]]:border-transparent data-glides:[&_[data-pressed]]:bg-transparent data-glides:[&_[data-pressed]]:shadow-none",
        className,
      )}
      {...props}
    >
      {children}
      <Glide
        to="[data-pressed]"
        className="rounded-(--r-control) border-(length:--bw-control) border-link bg-accent shadow-(--sh-well)"
      />
    </Primitive>
  );
}
