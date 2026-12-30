"use client";
import { Input as Primitive } from "@base-ui/react/input";
import { cn } from "cn";
import { field, fieldText, focus } from "@/registry/paradise/lib/look";

export function Input({ className, ...props }: Primitive.Props) {
  return (
    <Primitive
      data-slot="input"
      data-control=""
      className={cn(
        field,
        fieldText,
        focus,
        "h-(--h-md) w-full min-w-0 px-(--pad-field) focus-visible:outline-offset-1 [&::-webkit-search-cancel-button]:hidden",
        className,
      )}
      {...props}
    />
  );
}
