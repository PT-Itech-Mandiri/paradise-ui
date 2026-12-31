"use client";
import { AlertDialog as Primitive } from "@base-ui/react/alert-dialog";
import { cn } from "cn";
import * as React from "react";
import { actions, beat } from "@/registry/paradise/lib/look";
import { nudge } from "@/registry/paradise/lib/motion";
import { Button } from "@/registry/paradise/ui/button";
import { backdrop, modal } from "@/registry/paradise/ui/dialog";

/** Asks before something that cannot be undone. A click beside it does not close it. */
export const AlertDialog = Primitive.Root;
export const AlertDialogTrigger = Primitive.Trigger;
export function AlertDialogContent({
  className,
  title,
  children,
  cancel = "Cancel",
  action,
  onAction,
  danger = false,
  icon,
  ...props
}: Omit<Primitive.Popup.Props, "title"> & {
  title: string;
  cancel?: string;
  /** Say what happens: "Delete order", not "Yes". */
  action: string;
  onAction?: () => void;
  danger?: boolean;
  icon?: React.ReactNode;
}) {
  const box = React.useRef<HTMLDivElement>(null);
  return (
    <Primitive.Portal>
      <Primitive.Backdrop
        className={backdrop}
        onPointerDown={() => box.current && nudge(box.current)}
      />
      <Primitive.Popup
        ref={box}
        data-slot="alert-dialog-content"
        className={cn(
          modal,
          "top-1/2 left-1/2 w-[calc(100%-2rem)] -translate-1/2 gap-4 overflow-y-auto p-6 data-starting-style:-translate-y-[calc(50%-var(--m-box-shift))] sm:max-w-md",
          className,
        )}
        {...props}
      >
        <div className={cn("flex gap-4", beat)}>
          {icon && (
            <span
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-(--r-control) [&_svg]:size-6",
                danger ? "bg-destructive-soft text-destructive" : "bg-info-soft text-info",
              )}
            >
              {icon}
            </span>
          )}
          <div className="flex min-w-0 flex-col gap-1.5 wrap-anywhere">
            <Primitive.Title className="text-lg leading-tight font-heading font-(weight:--w-title) tracking-(--track-title)">
              {title}
            </Primitive.Title>
            <Primitive.Description
              className="text-(length:--fs-control) leading-relaxed text-muted-foreground"
              render={<div />}
            >
              {children}
            </Primitive.Description>
          </div>
        </div>
        <div className={cn(actions, beat, "delay-[calc(var(--m-beat)*2)]")}>
          <Primitive.Close render={<Button variant="outline" />}>{cancel}</Primitive.Close>
          <Primitive.Close
            render={<Button variant={danger ? "destructive" : "default"} />}
            onClick={onAction}
          >
            {action}
          </Primitive.Close>
        </div>
      </Primitive.Popup>
    </Primitive.Portal>
  );
}
