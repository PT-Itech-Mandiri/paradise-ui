"use client";
import { Accordion as Primitive } from "@base-ui/react/accordion";
import { IconChevronDown } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { focus, room } from "@/registry/paradise/lib/look";

export function Accordion<Value>({ className, ...props }: Primitive.Root.Props<Value>) {
  return (
    <Primitive.Root
      data-slot="accordion"
      className={cn("w-full border-y border-border", className)}
      {...props}
    />
  );
}
export function AccordionItem({ className, ...props }: Primitive.Item.Props) {
  return (
    <Primitive.Item
      data-slot="accordion-item"
      className={cn("border-border not-last:border-b", className)}
      {...props}
    />
  );
}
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
          "group/accordion flex min-h-(--h-row) w-full cursor-pointer items-center gap-3 rounded-(--r-item) px-1 py-2 text-left text-(length:--fs-control) font-semibold transition-colors duration-(--m-fast) hover:text-link data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg]:size-4.5 [&_svg]:shrink-0",
          focus,
          "focus-visible:-outline-offset-2",
          className,
        )}
        {...props}
      >
        {icon}
        <span className="min-w-0 flex-1 wrap-anywhere">{children}</span>
        <IconChevronDown
          aria-hidden
          className="text-muted-foreground transition-[rotate] duration-(--m-glide) ease-(--ease-glide) group-data-panel-open/accordion:rotate-180"
        />
      </Primitive.Trigger>
    </Primitive.Header>
  );
}
/** The room opens and closes with the words in it, so what is under it glides along. */
export function AccordionContent({
  className,
  children,
  ...props
}: Primitive.Panel.Props & { className?: string }) {
  return (
    <Primitive.Panel
      data-slot="accordion-content"
      className={cn(room, "h-(--accordion-panel-height)")}
      {...props}
    >
      <div
        className={cn(
          "px-1 pt-0.5 pb-4 text-(length:--fs-control) leading-relaxed text-muted-foreground",
          className,
        )}
      >
        {children}
      </div>
    </Primitive.Panel>
  );
}
