"use client";
import { Dialog as Primitive } from "@base-ui/react/dialog";
import { IconX } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { Button } from "@/registry/paradise/ui/button";

export const Dialog = Primitive.Root;
export const DialogTrigger = Primitive.Trigger;
export const DialogClose = Primitive.Close;
export const backdrop =
  "fixed inset-0 z-50 min-h-dvh bg-[rgb(20_18_30/0.5)] transition-opacity duration-(--t-pop) data-ending-style:opacity-0 data-starting-style:opacity-0";
export const modal =
  "fixed z-50 flex max-h-[calc(100dvh-2rem)] flex-col rounded-(--r-box) border-(length:--bw-pop) border-solid border-edge bg-popover text-popover-foreground shadow-(--sh-pop) outline-none transition-[opacity,scale,translate] duration-(--t-pop) ease-(--ease) data-ending-style:opacity-0 data-starting-style:scale-(--pop-scale) data-starting-style:opacity-0 motion-reduce:scale-100!";
const SIZE = { sm: "sm:max-w-sm", default: "sm:max-w-lg", lg: "sm:max-w-2xl", xl: "sm:max-w-4xl" };

export function DialogContent({
  className,
  children,
  size = "default",
  closeLabel = "Close",
  showClose = true,
  ...props
}: Primitive.Popup.Props & { size?: keyof typeof SIZE; closeLabel?: string; showClose?: boolean }) {
  return (
    <Primitive.Portal>
      <Primitive.Backdrop className={backdrop} />
      <Primitive.Popup
        data-slot="dialog-content"
        className={cn(
          modal,
          "top-1/2 left-1/2 w-[calc(100%-2rem)] -translate-1/2",
          SIZE[size],
          className,
        )}
        {...props}
      >
        {children}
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
    </Primitive.Portal>
  );
}
export function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-1 p-6 pr-14 pb-3", className)}
      {...props}
    />
  );
}
export function DialogTitle({ className, ...props }: Primitive.Title.Props) {
  return (
    <Primitive.Title
      data-slot="dialog-title"
      className={cn(
        "text-lg leading-tight font-heading font-(weight:--w-title) tracking-(--track-title)",
        className,
      )}
      {...props}
    />
  );
}
export function DialogDescription({ className, ...props }: Primitive.Description.Props) {
  return (
    <Primitive.Description
      data-slot="dialog-description"
      className={cn("text-(length:--fs-control) leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  );
}
/** The part that scrolls when the screen is short. */
export function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-2", className)}
      {...props}
    />
  );
}
export function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex flex-col-reverse gap-2 p-6 pt-4 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}
