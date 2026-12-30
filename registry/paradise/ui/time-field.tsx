"use client";
import { IconClock } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/paradise/ui/input-group";

/** Hours and minutes. The browser's own field: typed on a computer, a wheel on a phone. */
export function TimeField({
  className,
  zone,
  ...props
}: Omit<React.ComponentProps<typeof InputGroupInput>, "type"> & { zone?: string }) {
  return (
    <InputGroup data-slot="time-field" className={cn("w-40", className)}>
      <InputGroupAddon>
        <IconClock aria-hidden />
      </InputGroupAddon>
      <InputGroupInput
        type="time"
        className="tabular-nums [&::-webkit-calendar-picker-indicator]:hidden"
        {...props}
      />
      {zone && <InputGroupAddon className="text-(length:--fs-small)">{zone}</InputGroupAddon>}
    </InputGroup>
  );
}
