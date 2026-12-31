"use client";
import { Collapsible as Primitive } from "@base-ui/react/collapsible";
import { IconChevronRight } from "@tabler/icons-react";
import { cn } from "cn";
import { focus, room } from "@/registry/paradise/lib/look";

export const Collapsible = Primitive.Root;
export function CollapsibleTrigger({ className, children, ...props }: Primitive.Trigger.Props) {
  return (
    <Primitive.Trigger
      data-slot="collapsible-trigger"
      className={cn(
        "group/collapsible inline-flex min-h-(--h-sm) cursor-pointer items-center gap-1.5 rounded-(--r-item) pr-2 text-(length:--fs-control) font-semibold transition-colors duration-(--m-fast) hover:text-link pointer-coarse:min-h-11",
        focus,
        className,
      )}
      {...props}
    >
      <IconChevronRight
        aria-hidden
        className="size-4.5 text-muted-foreground transition-[rotate] duration-(--m-glide) ease-(--ease-glide) group-data-panel-open/collapsible:rotate-90"
      />
      {children}
    </Primitive.Trigger>
  );
}
export function CollapsibleContent({
  className,
  children,
  ...props
}: Primitive.Panel.Props & { className?: string }) {
  return (
    <Primitive.Panel
      data-slot="collapsible-content"
      className={cn(room, "h-(--collapsible-panel-height)")}
      {...props}
    >
      <div className={cn("pt-2", className)}>{children}</div>
    </Primitive.Panel>
  );
}
