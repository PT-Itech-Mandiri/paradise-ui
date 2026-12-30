import { IconLoader2 } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";

export function Spinner({
  className,
  label = "Loading",
  ...props
}: React.ComponentProps<"svg"> & { label?: string }) {
  return (
    <IconLoader2
      data-slot="spinner"
      role="status"
      aria-label={label}
      className={cn(
        "size-4.5 animate-spin motion-reduce:animate-[spin_3s_linear_infinite]",
        className,
      )}
      {...props}
      ref={undefined}
    />
  );
}
