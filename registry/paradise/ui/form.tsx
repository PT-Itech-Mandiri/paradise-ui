"use client";
import { Form as Primitive } from "@base-ui/react/form";
import { cn } from "cn";
import type * as React from "react";

/** Checks its fields, moves to the first wrong one and takes errors from the server through `errors`. */
export function Form({ className, ...props }: Primitive.Props) {
  return (
    <Primitive
      data-slot="form"
      className={cn("flex flex-col gap-(--gap-box)", className)}
      {...props}
    />
  );
}
export function FormActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="form-actions"
      className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}
