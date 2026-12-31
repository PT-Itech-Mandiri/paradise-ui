"use client";
import { Tabs as Primitive } from "@base-ui/react/tabs";
import { cn } from "cn";
import type * as React from "react";
import { focus } from "@/registry/paradise/lib/look";
import { Room } from "@/registry/paradise/lib/motion";

export function Tabs({ className, ...props }: Primitive.Root.Props) {
  return (
    <Primitive.Root
      data-slot="tabs"
      className={cn("flex min-w-0 flex-col gap-(--gap-box)", className)}
      {...props}
    />
  );
}
/** The mark behind or under the chosen tab moves to the next one. A long list scrolls sideways. */
export function TabsList({ className, children, ...props }: Primitive.List.Props) {
  return (
    <div className="max-w-full overflow-x-auto [scrollbar-width:none]">
      <Primitive.List
        data-slot="tabs-list"
        className={cn(
          "relative isolate flex w-max min-w-full items-stretch gap-(--tab-gap) rounded-(--tab-list-r) border-(length:--tab-line) border-solid border-edge bg-(--tab-list) p-(--tab-pad) sm:min-w-0",
          className,
        )}
        {...props}
      >
        {children}
        <Primitive.Indicator className="absolute bottom-(--active-tab-bottom) left-0 -z-1 h-[min(var(--active-tab-height),var(--tab-mark-h))] w-(--active-tab-width) translate-x-(--active-tab-left) rounded-(--tab-mark-r) border-(length:--tab-mark-line) border-edge bg-(--tab-mark) shadow-(--tab-mark-sh) transition-[translate,width] duration-(--m-glide) ease-(--ease-mark)" />
      </Primitive.List>
    </div>
  );
}
export function Tab({ className, ...props }: Primitive.Tab.Props) {
  return (
    <Primitive.Tab
      data-slot="tab"
      className={cn(
        "flex h-[calc(var(--h-md)-var(--tab-pad)*2)] flex-1 cursor-pointer items-center justify-center gap-2 rounded-(--tab-mark-r) px-(--pad-control) text-(length:--fs-control) font-semibold whitespace-nowrap text-muted-foreground transition-colors duration-(--m-fast) active:not-data-disabled:text-foreground select-none hover:text-foreground data-active:text-(--tab-on) data-disabled:cursor-not-allowed data-disabled:opacity-45 pointer-coarse:min-h-11 sm:flex-none [&_svg]:size-4.5",
        focus,
        "focus-visible:-outline-offset-2",
        className,
      )}
      {...props}
    />
  );
}
/** Round the panels, when what is under them should glide along with their height. */
export function TabPanels({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="tab-panels"
      className={cn("relative min-w-0 data-moving:overflow-x-clip", className)}
      {...props}
    >
      {children}
      <Room clip={false} />
    </div>
  );
}
/** The next one comes from the side it lies on. The one before is gone at once, so nothing lies over the other. */
export function TabPanel({ className, ...props }: Primitive.Panel.Props) {
  return (
    <Primitive.Panel
      data-slot="tab-panel"
      className={cn(
        "min-w-0 rounded-(--r-item) transition-[opacity,translate] duration-(--m-pop) ease-(--ease-glide) data-starting-style:opacity-0 data-starting-style:data-[activation-direction=left]:-translate-x-(--m-slide) data-starting-style:data-[activation-direction=right]:translate-x-(--m-slide) data-ending-style:hidden",
        focus,
        className,
      )}
      {...props}
    />
  );
}
