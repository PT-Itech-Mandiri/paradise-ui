"use client";
import { cn } from "cn";
import {
  Group,
  type GroupProps,
  Panel,
  Separator,
  type SeparatorProps,
} from "react-resizable-panels";

/** Panels whose border can be pulled, with the mouse or the arrow keys. */
export function ResizableGroup({ className, ...props }: GroupProps) {
  return (
    <Group data-slot="resizable-group" className={cn("flex size-full", className)} {...props} />
  );
}
export const ResizablePanel = Panel;
export function ResizableHandle({
  className,
  label = "Resize",
  ...props
}: SeparatorProps & { label?: string }) {
  return (
    <Separator
      data-slot="resizable-handle"
      aria-label={label}
      className={cn(
        "group/handle relative flex shrink-0 items-center justify-center bg-border outline-none after:absolute aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:after:inset-x-0 aria-[orientation=horizontal]:after:h-4 aria-[orientation=vertical]:w-px aria-[orientation=vertical]:after:inset-y-0 aria-[orientation=vertical]:after:w-4",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className="z-1 shrink-0 rounded-full bg-input transition-colors group-hover/handle:bg-primary group-focus-visible/handle:bg-primary group-focus-visible/handle:outline-2 group-focus-visible/handle:outline-offset-2 group-focus-visible/handle:outline-ring group-aria-[orientation=horizontal]/handle:h-1 group-aria-[orientation=horizontal]/handle:w-8 group-aria-[orientation=vertical]/handle:h-8 group-aria-[orientation=vertical]/handle:w-1"
      />
    </Separator>
  );
}
