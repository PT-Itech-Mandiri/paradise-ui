"use client";
import { Field } from "@base-ui/react/field";
import { cn } from "cn";
import type * as React from "react";
import { field, fieldText, focus } from "@/registry/paradise/lib/look";

/** Grows with what is typed, up to `max-h-*`. */
export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <Field.Control
      data-slot="textarea"
      data-control=""
      className={cn(
        field,
        fieldText,
        focus,
        "field-sizing-content block max-h-80 min-h-[calc(var(--h-md)*2.2)] w-full min-w-0 resize-y px-(--pad-field) py-2.5 leading-normal focus-visible:outline-offset-1",
        className,
      )}
      render={<textarea {...props} />}
    />
  );
}
