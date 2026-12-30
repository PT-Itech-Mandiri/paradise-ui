"use client";
import { Collapsible as Primitive } from "@base-ui/react/collapsible";
import { IconChevronRight } from "@tabler/icons-react";
import { cn } from "cn";
import { focus } from "@/registry/paradise/lib/look";

export const Collapsible = Primitive.Root;
export function CollapsibleTrigger({ className, children, ...props }: Primitive.Trigger.Props) {
  return (
    <Primitive.Trigger
      data-slot="collapsible-trigger"
      className={cn(
        "group/collapsible inline-flex min-h-(--h-sm) cursor-pointer items-center gap-1.5 rounded-(--r-item) pr-2 text-(length:--fs-control) font-semibold hover:text-link pointer-coarse:min-h-11",
        focus,
        className,
      )}
      {...props}
    >
      <IconChevronRight
        aria-hidden
        className="size-4.5 text-muted-foreground transition-[rotate] duration-(--t-pop) ease-(--ease) group-data-panel-open/collapsible:rotate-90 motion-reduce:transition-none"
      />
      {children}
    </Primitive.Trigger>
  );
}
export function CollapsibleContent({ className, ...props }: Primitive.Panel.Props) {
  return (
    <Primitive.Panel
      data-slot="collapsible-content"
      className={cn(
        "pt-2 transition-[opacity,translate] duration-(--t-pop) ease-(--ease) data-starting-style:-translate-y-1.5 data-starting-style:opacity-0 motion-reduce:translate-none!",
        className,
      )}
      {...props}
    />
  );
}
