"use client";
import { cn } from "cn";
import type * as React from "react";
import { field, focusWithin } from "@/registry/paradise/lib/look";
import { Button } from "@/registry/paradise/ui/button";
import { Input } from "@/registry/paradise/ui/input";

/** A field with an icon, a unit or a button inside its line. */
export function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group"
      className={cn(
        field,
        focusWithin,
        "flex h-(--h-md) w-full min-w-0 items-center hover:border-foreground/70 has-[[data-control][data-invalid]]:border-destructive has-[[data-control]:disabled]:opacity-50 has-[input:read-only]:bg-muted",
        className,
      )}
      {...props}
    />
  );
}
export function InputGroupInput({ className, ...props }: React.ComponentProps<typeof Input>) {
  return (
    <Input
      className={cn(
        "h-full flex-1 border-0! bg-transparent! shadow-none outline-none! data-disabled:opacity-100",
        className,
      )}
      {...props}
    />
  );
}
/** Text or an icon at either end. */
export function InputGroupAddon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-addon"
      className={cn(
        "flex shrink-0 items-center gap-1 text-(length:--fs-control) text-muted-foreground select-none first:pl-(--pad-field) last:pr-(--pad-field) [&_svg:not([class*='size-'])]:size-4.5",
        className,
      )}
      {...props}
    />
  );
}
export function InputGroupButton({
  className,
  size = "icon-sm",
  variant = "ghost",
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      size={size}
      variant={variant}
      className={cn("mx-1 h-[calc(100%-8px)] rounded-(--r-item)", className)}
      {...props}
    />
  );
}
