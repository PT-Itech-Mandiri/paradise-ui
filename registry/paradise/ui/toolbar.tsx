"use client";
import { Toolbar as Primitive } from "@base-ui/react/toolbar";
import { cn } from "cn";
import { focus, press, touch } from "@/registry/paradise/lib/look";

/** Tools in a row that count as one stop for Tab. The arrows go between them. */
export function Toolbar({ className, ...props }: Primitive.Root.Props) {
  return (
    <Primitive.Root
      data-slot="toolbar"
      className={cn(
        "flex w-fit max-w-full flex-wrap items-center gap-0.5 rounded-[calc(var(--r-control)+3px)] border-(length:--bw-control) border-edge bg-card p-1",
        className,
      )}
      {...props}
    />
  );
}
export function ToolbarButton({ className, ...props }: Primitive.Button.Props) {
  return (
    <Primitive.Button
      data-slot="toolbar-button"
      className={cn(
        "inline-flex h-(--h-sm) min-w-(--h-sm) cursor-pointer items-center justify-center gap-1.5 rounded-(--r-control) px-2 text-(length:--fs-control) font-semibold text-muted-foreground hover:not-data-disabled:bg-accent hover:not-data-disabled:text-foreground data-disabled:cursor-not-allowed data-disabled:opacity-45 data-popup-open:bg-accent data-pressed:bg-accent data-pressed:text-link [&_svg]:size-4.5",
        focus,
        press,
        touch,
        className,
      )}
      {...props}
    />
  );
}
export function ToolbarSeparator({ className, ...props }: Primitive.Separator.Props) {
  return (
    <Primitive.Separator
      data-slot="toolbar-separator"
      className={cn("mx-1 h-5 w-px bg-border", className)}
      {...props}
    />
  );
}
export const ToolbarGroup = Primitive.Group;
