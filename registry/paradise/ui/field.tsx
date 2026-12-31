"use client";
import { Field as Primitive } from "@base-ui/react/field";
import { Fieldset as Set } from "@base-ui/react/fieldset";
import { IconAlertCircle } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { Room } from "@/registry/paradise/lib/motion";

/** One question of a form: label, control, help and error, tied together for a screen reader. */
export function Field({
  className,
  children,
  ...props
}: Primitive.Root.Props & { children?: React.ReactNode }) {
  return (
    <Primitive.Root
      data-slot="field"
      className={cn("flex min-w-0 flex-col gap-1.5 data-moving:overflow-y-clip", className)}
      {...props}
    >
      {children}
      <Room />
    </Primitive.Root>
  );
}
export function FieldLabel({
  className,
  optional = false,
  children,
  ...props
}: Primitive.Label.Props & { optional?: boolean }) {
  return (
    <Primitive.Label
      data-slot="field-label"
      className={cn(
        "w-fit text-(length:--fs-control) font-semibold text-foreground data-disabled:opacity-60",
        className,
      )}
      {...props}
    >
      {children}
      {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
    </Primitive.Label>
  );
}
export function FieldHelp({ className, ...props }: Primitive.Description.Props) {
  return (
    <Primitive.Description
      data-slot="field-help"
      className={cn("text-(length:--fs-small) leading-normal text-muted-foreground", className)}
      {...props}
    />
  );
}
/** Shows by itself when the field is wrong. `reserve` keeps its line free, so nothing jumps. */
export function FieldError({
  className,
  reserve = false,
  children,
  ...props
}: Primitive.Error.Props & { reserve?: boolean }) {
  const text =
    "flex items-start gap-1.5 text-(length:--fs-small) font-medium leading-normal text-destructive transition-[opacity,translate] duration-(--m-pop) ease-(--ease) data-starting-style:-translate-y-[calc(var(--m-pop-shift)*0.5)] data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-(--m-out)";
  const error = (
    <Primitive.Error data-slot="field-error" className={cn(text, className)} {...props}>
      {children}
    </Primitive.Error>
  );
  return reserve ? <div className="min-h-[1.5em] text-(length:--fs-small)">{error}</div> : error;
}
export function FieldErrorIcon() {
  return <IconAlertCircle aria-hidden className="mt-[0.15em] size-[1.1em] shrink-0" />;
}
/** A checkbox, radio or switch with its words. */
export function FieldItem({ className, ...props }: Primitive.Root.Props) {
  return (
    <Primitive.Root
      data-slot="field-item"
      render={<Primitive.Item />}
      className={cn(
        "grid grid-cols-[auto_1fr] content-center items-start gap-x-2.5 gap-y-0.5 has-[[role=switch]]:items-center [&>[data-slot=field-label]]:leading-[1.35] [&>[data-slot=field-help]]:col-start-2 [&>[data-slot=field-label]]:font-medium pointer-coarse:min-h-11",
        className,
      )}
      {...props}
    />
  );
}
export function FieldSet({ className, ...props }: Set.Root.Props) {
  return (
    <Set.Root
      data-slot="field-set"
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...props}
    />
  );
}
export function FieldLegend({ className, ...props }: Set.Legend.Props) {
  return (
    <Set.Legend
      data-slot="field-legend"
      className={cn("text-(length:--fs-control) font-semibold", className)}
      {...props}
    />
  );
}
/** Fields beside each other where there is room. */
export function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        "grid grid-cols-1 items-start gap-(--gap-box) sm:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))]",
        className,
      )}
      {...props}
    />
  );
}
