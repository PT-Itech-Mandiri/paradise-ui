"use client";
import { NumberField as Primitive } from "@base-ui/react/number-field";
import { IconMinus, IconPlus } from "@tabler/icons-react";
import { cn } from "cn";
import { field, fieldText, focusWithin } from "@/registry/paradise/lib/look";

const step =
  "flex aspect-square h-full shrink-0 cursor-pointer items-center justify-center text-muted-foreground transition-colors duration-(--m-fast) hover:not-data-disabled:bg-accent hover:not-data-disabled:text-foreground active:not-data-disabled:bg-muted data-disabled:cursor-not-allowed data-disabled:opacity-40 pointer-coarse:min-w-11 [&_svg]:size-4 [&_svg]:transition-[scale] [&_svg]:duration-(--m-fast) active:not-data-disabled:[&_svg]:scale-80";
/** A number with steps. Arrows go by one, with Shift by ten. `unit` stands behind it. */
export function NumberField({
  className,
  unit,
  placeholder,
  "aria-label": label,
  ...props
}: Omit<Primitive.Root.Props, "children"> & { unit?: string; placeholder?: string }) {
  return (
    <Primitive.Root data-slot="number-field" className={cn("w-full", className)} {...props}>
      <Primitive.Group
        className={cn(
          field,
          fieldText,
          focusWithin,
          "flex h-(--h-md) items-center overflow-hidden",
        )}
      >
        <Primitive.Decrement className={step}>
          <IconMinus aria-hidden />
        </Primitive.Decrement>
        <Primitive.Input
          data-control=""
          aria-label={label}
          placeholder={placeholder}
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent px-1 text-center tabular-nums outline-none",
            unit && "text-right",
          )}
        />
        {unit && (
          <span aria-hidden className="flex-1 pl-1 text-(length:--fs-small) text-muted-foreground">
            {unit}
          </span>
        )}
        <Primitive.Increment className={step}>
          <IconPlus aria-hidden />
        </Primitive.Increment>
      </Primitive.Group>
    </Primitive.Root>
  );
}
