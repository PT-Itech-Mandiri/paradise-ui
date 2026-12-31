"use client";
import { Tabs as Primitive } from "@base-ui/react/tabs";
import { cn } from "cn";
import { focus } from "@/registry/paradise/lib/look";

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
          "relative isolate flex w-max min-w-full items-stretch gap-(--tab-gap) rounded-(--tab-list-r) border-(length:--tab-line) border-solid border-edge bg-(--tab-list) p-(--tab-pad) shadow-(--sh-well) sm:min-w-0",
          className,
        )}
        {...props}
      >
        {children}
        <Primitive.Indicator className="absolute bottom-(--active-tab-bottom) left-0 -z-1 h-[min(var(--active-tab-height),var(--tab-mark-h))] w-(--active-tab-width) translate-x-(--active-tab-left) rounded-(--tab-mark-r) border-(length:--tab-mark-line) border-edge bg-(--tab-mark) shadow-(--tab-mark-sh) transition-[translate] duration-(--t-pop) ease-(--ease) motion-reduce:transition-none" />
      </Primitive.List>
    </div>
  );
}
export function Tab({ className, ...props }: Primitive.Tab.Props) {
  return (
    <Primitive.Tab
      data-slot="tab"
      className={cn(
        "flex h-[calc(var(--h-md)-var(--tab-pad)*2)] flex-1 cursor-pointer items-center justify-center gap-2 rounded-(--tab-mark-r) px-(--pad-control) text-(length:--fs-control) font-semibold whitespace-nowrap text-muted-foreground transition-colors duration-(--t-fast) select-none hover:text-foreground data-active:text-(--tab-on) data-disabled:cursor-not-allowed data-disabled:opacity-45 pointer-coarse:min-h-11 sm:flex-none [&_svg]:size-4.5",
        focus,
        "focus-visible:-outline-offset-2",
        className,
      )}
      {...props}
    />
  );
}
export function TabPanel({ className, ...props }: Primitive.Panel.Props) {
  return (
    <Primitive.Panel
      data-slot="tab-panel"
      className={cn("min-w-0 rounded-(--r-item)", focus, className)}
      {...props}
    />
  );
}
