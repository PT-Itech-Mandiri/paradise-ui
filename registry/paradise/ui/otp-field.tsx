"use client";
import { OTPField as Primitive } from "@base-ui/react/otp-field";
import { cn } from "cn";
import * as React from "react";
import { field, focus } from "@/registry/paradise/lib/look";

/** The code from a message. It can be pasted whole, and a phone offers it by itself. */
export function OtpField({
  className,
  length = 6,
  split,
  ...props
}: Omit<Primitive.Root.Props, "children" | "length"> & { length?: number; split?: number }) {
  return (
    <Primitive.Root
      data-slot="otp-field"
      length={length}
      className={cn("flex items-center gap-2", className)}
      {...props}
    >
      {Array.from({ length }, (_, i) => (
        // oxlint-disable-next-line react/no-array-index-key
        <React.Fragment key={i}>
          {split !== undefined && i > 0 && i % split === 0 && (
            <Primitive.Separator className="h-0.5 w-2.5 shrink-0 rounded-full bg-input" />
          )}
          <Primitive.Input
            aria-label={i ? `Character ${i + 1} of ${length}` : undefined}
            className={cn(
              field,
              focus,
              "h-[calc(var(--h-lg)*1.05)] w-full max-w-12 min-w-0 text-center text-lg font-bold tabular-nums focus-visible:outline-offset-1",
            )}
          />
        </React.Fragment>
      ))}
    </Primitive.Root>
  );
}
