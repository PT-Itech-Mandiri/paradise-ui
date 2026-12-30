"use client";
import { AlertDialog as Primitive } from "@base-ui/react/alert-dialog";
import { cn } from "cn";
import type * as React from "react";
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
  return (
    <Primitive.Portal>
      <Primitive.Backdrop className={backdrop} />
      <Primitive.Popup
        data-slot="alert-dialog-content"
        className={cn(
          modal,
          "top-1/2 left-1/2 w-[calc(100%-2rem)] -translate-1/2 gap-4 p-6 sm:max-w-md",
          className,
        )}
        {...props}
      >
        <div className="flex gap-4">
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
          <div className="flex min-w-0 flex-col gap-1.5">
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
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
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
