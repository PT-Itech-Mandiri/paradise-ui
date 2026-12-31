"use client";
import { Drawer as Primitive } from "@base-ui/react/drawer";
import { IconX } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { beat, more } from "@/registry/paradise/lib/look";
import { Button } from "@/registry/paradise/ui/button";

type Side = "right" | "left" | "bottom";
const SideContext = React.createContext<Side>("right");
/** A panel from the side, or from below on a phone. It can be swiped away. */
export function Drawer({
  side = "right",
  ...props
}: Omit<Primitive.Root.Props, "swipeDirection"> & { side?: Side }) {
  return (
    <SideContext value={side}>
      <Primitive.Root swipeDirection={side === "bottom" ? "down" : side} {...props} />
    </SideContext>
  );
}
export const DrawerTrigger = Primitive.Trigger;
export const DrawerClose = Primitive.Close;
const PLACE: Record<Side, { view: string; panel: string }> = {
  right: {
    view: "items-stretch justify-end",
    panel:
      "h-full w-[calc(100%-2.5rem)] max-w-md rounded-l-(--r-box) border-l-(length:--bw-pop) translate-x-(--drawer-swipe-movement-x) data-starting-style:translate-x-(--m-away) data-ending-style:translate-x-(--m-away)",
  },
  left: {
    view: "items-stretch justify-start",
    panel:
      "h-full w-[calc(100%-2.5rem)] max-w-80 rounded-r-(--r-box) border-r-(length:--bw-pop) translate-x-(--drawer-swipe-movement-x) data-starting-style:-translate-x-(--m-away) data-ending-style:-translate-x-(--m-away)",
  },
  bottom: {
    view: "items-end justify-center",
    panel:
      "max-h-[88dvh] w-full max-w-xl rounded-t-(--r-box) border-t-(length:--bw-pop) translate-y-(--drawer-swipe-movement-y) data-starting-style:translate-y-(--m-away) data-ending-style:translate-y-(--m-away) pb-[env(safe-area-inset-bottom)]",
  },
};
export function DrawerContent({
  className,
  children,
  closeLabel = "Close",
  showClose = true,
  ...props
}: Primitive.Popup.Props & { closeLabel?: string; showClose?: boolean }) {
  const side = React.use(SideContext);
  return (
    <Primitive.Portal>
      <Primitive.Backdrop className="fixed inset-0 z-50 min-h-dvh data-ending-style:pointer-events-none bg-[rgb(20_18_30/0.5)] opacity-[calc(1-var(--drawer-swipe-progress))] transition-opacity duration-[calc(var(--m-box)*1.2)] ease-(--ease-glide) data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--m-out)*1.7*var(--drawer-swipe-strength,1))] data-starting-style:opacity-0 data-swiping:duration-0" />
      <Primitive.Viewport
        className={cn(
          "fixed inset-0 z-50 flex data-ending-style:pointer-events-none",
          PLACE[side].view,
        )}
      >
        <Primitive.Popup
          data-slot="drawer-content"
          className={cn(
            "relative flex flex-col data-ending-style:pointer-events-none border-solid border-edge bg-popover text-popover-foreground shadow-[0_0_40px_rgb(20_18_30/0.25)] outline-none transition-[translate,opacity] duration-[calc(var(--m-box)*1.2)] ease-(--ease-glide) data-starting-style:opacity-(--m-stay) data-ending-style:opacity-(--m-stay) data-ending-style:duration-[calc(var(--m-out)*1.7*var(--drawer-swipe-strength,1))] data-swiping:duration-0 data-swiping:select-none",
            PLACE[side].panel,
            className,
          )}
          {...props}
        >
          {side === "bottom" && (
            <span
              aria-hidden
              className="mx-auto mt-2.5 h-1.5 w-11 shrink-0 rounded-full bg-input/50"
            />
          )}
          <Primitive.Content className="flex min-h-0 flex-1 flex-col">{children}</Primitive.Content>
          {showClose && (
            <Primitive.Close
              render={<Button variant="ghost" size="icon-sm" />}
              aria-label={closeLabel}
              className="absolute top-3.5 right-3.5 text-muted-foreground"
            >
              <IconX aria-hidden />
            </Primitive.Close>
          )}
        </Primitive.Popup>
      </Primitive.Viewport>
    </Primitive.Portal>
  );
}
export function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn("flex flex-col gap-1 p-5 pr-14 pb-3", beat, className)}
      {...props}
    />
  );
}
export function DrawerTitle({ className, ...props }: Primitive.Title.Props) {
  return (
    <Primitive.Title
      data-slot="drawer-title"
      className={cn(
        "text-lg leading-tight font-heading font-(weight:--w-title) tracking-(--track-title)",
        className,
      )}
      {...props}
    />
  );
}
export function DrawerDescription({ className, ...props }: Primitive.Description.Props) {
  return (
    <Primitive.Description
      data-slot="drawer-description"
      className={cn("text-(length:--fs-control) text-muted-foreground", className)}
      {...props}
    />
  );
}
export function DrawerBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-body"
      className={cn(
        "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-2",
        more,
        beat,
        className,
      )}
      {...props}
    />
  );
}
export function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("flex gap-2 border-t border-border p-5 *:flex-1", beat, className)}
      {...props}
    />
  );
}
