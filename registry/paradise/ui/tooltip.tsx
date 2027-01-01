"use client";
import { Tooltip as Primitive } from "@base-ui/react/tooltip";
import { cn } from "cn";
import type * as React from "react";
import { Neighbour } from "@/registry/paradise/lib/motion";

/** Once round the app: after the first tooltip the next ones open at once. */
export const TooltipProvider = Primitive.Provider;
/** Names a control. It is not read on a phone, so never the only place for something needed. */
export function Tooltip({
  label,
  keys,
  children,
  side = "top",
  delay = 350,
  ...props
}: Omit<Primitive.Root.Props, "children"> & {
  label: React.ReactNode;
  keys?: string;
  children: React.ReactElement;
  side?: Primitive.Positioner.Props["side"];
  delay?: number;
}) {
  return (
    <Primitive.Root {...props}>
      <Primitive.Trigger delay={delay} render={children} />
      <Primitive.Portal>
        <Primitive.Positioner side={side} sideOffset={8} className="isolate z-60">
          <Primitive.Popup
            data-slot="tooltip"
            className={cn(
              "flex max-w-64 origin-(--transform-origin) items-center gap-2 rounded-[min(var(--r-control),9px)] bg-foreground px-2.5 py-1.5 text-(length:--fs-small) leading-snug font-medium text-background transition-[opacity,scale]! duration-(--pop-time)! ease-(--ease)! [--pop-time:var(--m-fast)] data-closed:opacity-0 data-closed:[--pop-time:var(--m-out)] data-instant:[--pop-time:0ms]! starting:scale-(--m-pop-scale) starting:opacity-0 wrap-anywhere",
            )}
          >
            {label}
            {keys && <kbd className="font-sans opacity-70">{keys}</kbd>}
            <Neighbour group="tooltip" />
          </Primitive.Popup>
        </Primitive.Positioner>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
