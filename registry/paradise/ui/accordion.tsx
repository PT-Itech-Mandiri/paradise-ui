"use client";
import { Accordion as Primitive } from "@base-ui/react/accordion";
import { IconChevronDown } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { focus } from "@/registry/paradise/lib/look";

export function Accordion<Value>({ className, ...props }: Primitive.Root.Props<Value>) {
  return (
    <Primitive.Root
      data-slot="accordion"
      className={cn("w-full divide-y divide-border border-y border-border", className)}
      {...props}
    />
  );
}
export const AccordionItem = Primitive.Item;
export function AccordionTrigger({
  className,
  children,
  icon,
  ...props
}: Primitive.Trigger.Props & { icon?: React.ReactNode }) {
  return (
    <Primitive.Header className="m-0">
      <Primitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/accordion flex min-h-(--h-row) w-full cursor-pointer items-center gap-3 rounded-(--r-item) px-1 py-2 text-left text-(length:--fs-control) font-semibold hover:text-link data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg]:size-4.5 [&_svg]:shrink-0",
          focus,
          "focus-visible:-outline-offset-2",
          className,
        )}
        {...props}
      >
        {icon}
        <span className="flex-1">{children}</span>
        <IconChevronDown
          aria-hidden
          className="text-muted-foreground transition-[rotate] duration-(--t-pop) ease-(--ease) group-data-panel-open/accordion:rotate-180 motion-reduce:transition-none"
        />
      </Primitive.Trigger>
    </Primitive.Header>
  );
}
/** The room opens at once and the words come in after it, so nothing under it is moved for longer than one frame. */
const reveal =
  "transition-[opacity,translate] duration-(--t-pop) ease-(--ease) data-starting-style:-translate-y-1.5 data-starting-style:opacity-0 motion-reduce:translate-none!";
export function AccordionContent({ className, ...props }: Primitive.Panel.Props) {
  return (
    <Primitive.Panel
      data-slot="accordion-content"
      className={cn(
        reveal,
        "px-1 pb-4 text-(length:--fs-control) leading-relaxed text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}
