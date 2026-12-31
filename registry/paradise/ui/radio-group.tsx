"use client";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup as Primitive } from "@base-ui/react/radio-group";
import { cn } from "cn";
import type * as React from "react";
import { focus, touch } from "@/registry/paradise/lib/look";

export function RadioGroup<Value>({ className, ...props }: Primitive.Props<Value>) {
  return (
    <Primitive
      data-slot="radio-group"
      className={cn("flex flex-col gap-2.5", className)}
      {...props}
    />
  );
}
export function RadioItem<Value>({ className, ...props }: Radio.Root.Props<Value>) {
  return (
    <Radio.Root
      data-slot="radio-item"
      className={cn(
        "inline-flex size-[calc(var(--fs-control)*1.35)] shrink-0 cursor-pointer items-center justify-center rounded-full border-(length:--bw-control) border-input bg-card shadow-(--sh-well) transition-[background-color,border-color,scale] duration-(--m-fast) ease-(--ease) active:not-data-disabled:scale-90 hover:not-data-disabled:border-foreground data-checked:border-primary data-checked:bg-primary data-invalid:border-destructive data-disabled:cursor-not-allowed data-disabled:opacity-50",
        focus,
        touch,
        className,
      )}
      {...props}
    >
      <Radio.Indicator
        keepMounted
        className="size-[42%] rounded-full bg-primary-foreground transition-[opacity,scale] duration-(--m-pop) ease-(--ease-mark) data-unchecked:scale-(--m-tick) data-unchecked:opacity-0 data-unchecked:duration-(--m-out)"
      />
    </Radio.Root>
  );
}
/** A choice as a whole card, for two to four that need a line of explanation. */
export function RadioCard<Value>({
  className,
  title,
  children,
  icon,
  ...props
}: Omit<Radio.Root.Props<Value>, "title"> & { title: string; icon?: React.ReactNode }) {
  return (
    <Radio.Root
      data-slot="radio-card"
      className={cn(
        "group/card flex cursor-pointer items-start gap-3 rounded-[min(var(--r-box),14px)] border-(length:--bw-control) border-edge bg-card p-3.5 text-left transition-[background-color,border-color,box-shadow,scale] duration-(--m-fast) active:not-data-disabled:scale-(--m-press-scale) hover:not-data-disabled:bg-accent data-checked:border-link data-checked:shadow-[inset_0_0_0_1px_var(--link)] data-disabled:cursor-not-allowed data-disabled:opacity-50",
        focus,
        className,
      )}
      {...props}
    >
      {icon && (
        <span className="mt-0.5 text-muted-foreground transition-colors duration-(--m-fast) group-data-checked/card:text-link [&_svg]:size-5.5">
          {icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-(length:--fs-control) font-semibold">{title}</span>
        {children && (
          <span className="text-(length:--fs-small) text-muted-foreground">{children}</span>
        )}
      </span>
      <span
        aria-hidden
        className="mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full border border-input transition-colors duration-(--m-fast) group-data-checked/card:border-link group-data-checked/card:bg-link after:size-1.5 after:rounded-full after:scale-(--m-tick) after:bg-card after:opacity-0 after:transition-[opacity,scale] after:duration-(--m-pop) after:ease-(--ease-mark) group-data-checked/card:after:scale-100 group-data-checked/card:after:opacity-100"
      />
    </Radio.Root>
  );
}
