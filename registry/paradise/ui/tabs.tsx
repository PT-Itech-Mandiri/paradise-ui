"use client";
import { Tabs as Primitive } from "@base-ui/react/tabs";
import { cn } from "cn";
import * as React from "react";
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
/** Says on which side there is more to scroll to, so that side can fade. */
function useMore() {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const look = () => {
      const at = Math.abs(el.scrollLeft);
      el.toggleAttribute("data-before", at > 1);
      el.toggleAttribute("data-after", el.scrollWidth - el.clientWidth - at > 1);
    };
    const size = new ResizeObserver(look);
    for (const e of [el, el.firstElementChild]) if (e) size.observe(e);
    el.addEventListener("scroll", look, { passive: true });
    return () => {
      size.disconnect();
      el.removeEventListener("scroll", look);
    };
  }, []);
  return ref;
}
/** The mark behind or under the chosen tab moves to the next one. A long list scrolls sideways, and fades where it goes on. */
export function TabsList({ className, children, ...props }: Primitive.List.Props) {
  const box = useMore();
  return (
    <div
      ref={box}
      className="max-w-full scroll-px-9 overflow-x-auto [scrollbar-width:none] data-after:[mask-image:linear-gradient(to_left,transparent,#000_2rem)] data-before:[mask-image:linear-gradient(to_right,transparent,#000_2rem)] data-before:data-after:[mask-image:linear-gradient(to_right,transparent,#000_2rem,#000_calc(100%-2rem),transparent)]"
    >
      <Primitive.List
        data-slot="tabs-list"
        className={cn(
          "relative isolate flex w-max min-w-full items-stretch gap-(--tab-gap) rounded-(--tab-list-r) border-(length:--tab-line) border-solid border-edge bg-(--tab-list) p-(--tab-pad) shadow-(--sh-well) sm:min-w-0",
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
