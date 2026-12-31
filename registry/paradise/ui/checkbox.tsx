"use client";
import { Checkbox as Primitive } from "@base-ui/react/checkbox";
import { CheckboxGroup as Group } from "@base-ui/react/checkbox-group";
import { IconCheck, IconMinus } from "@tabler/icons-react";
import { cn } from "cn";
import { focus, touch } from "@/registry/paradise/lib/look";

export function Checkbox({ className, ...props }: Primitive.Root.Props) {
  return (
    <Primitive.Root
      data-slot="checkbox"
      className={cn(
        "group/check inline-flex size-[calc(var(--fs-control)*1.35)] shrink-0 cursor-pointer items-center justify-center rounded-(--r-check) border-(length:--bw-control) border-input bg-card shadow-(--sh-well) transition-[background-color,border-color,scale] duration-(--m-fast) ease-(--ease) active:not-data-disabled:scale-90 hover:not-data-disabled:border-foreground data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary data-invalid:border-destructive data-readonly:cursor-default data-disabled:cursor-not-allowed data-disabled:opacity-50",
        focus,
        touch,
        className,
      )}
      {...props}
    >
      <Primitive.Indicator
        keepMounted
        className="flex text-primary-foreground transition-[opacity,scale] duration-(--m-pop) ease-(--ease-mark) data-unchecked:scale-(--m-tick) data-unchecked:opacity-0 data-unchecked:duration-(--m-out)"
      >
        <IconCheck
          stroke={3.2}
          className="size-[calc(var(--fs-control)*1.05)] group-data-indeterminate/check:hidden"
        />
        <IconMinus
          stroke={3.2}
          className="hidden size-[calc(var(--fs-control)*1.05)] group-data-indeterminate/check:block"
        />
      </Primitive.Indicator>
    </Primitive.Root>
  );
}
export function CheckboxGroup({ className, ...props }: Group.Props) {
  return (
    <Group
      data-slot="checkbox-group"
      className={cn("flex flex-col gap-2.5", className)}
      {...props}
    />
  );
}
