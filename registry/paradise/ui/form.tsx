"use client";
import { Form as Primitive } from "@base-ui/react/form";
import { cn } from "cn";
import * as React from "react";
import { shake } from "@/registry/paradise/lib/motion";

/** Checks its fields, moves to the first wrong one and takes errors from the server through `errors`. */
export function Form({ className, errors, onSubmitCapture, ...props }: Primitive.Props) {
  const form = React.useRef<HTMLFormElement>(null);
  // The fields know it a moment later. Those that are wrong shake, whether the form or the server found out.
  const wrong = React.useCallback(() => {
    const frame = requestAnimationFrame(() =>
      form.current?.querySelectorAll("[data-slot=field][data-invalid]").forEach(shake),
    );
    return () => cancelAnimationFrame(frame);
  }, []);
  React.useEffect(
    () => (errors && Object.keys(errors).length ? wrong() : undefined),
    [errors, wrong],
  );
  return (
    <Primitive
      ref={form}
      errors={errors}
      onSubmitCapture={(e) => {
        wrong();
        onSubmitCapture?.(e);
      }}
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
