import { cn } from "cn";
import type * as React from "react";

/** Pipo in one of the poses of `@/lib/pipo-poses`. Only the poses you import are in your bundle. */
export function Pipo({
  pose,
  className,
  alt = "",
  ...props
}: Omit<React.ComponentProps<"img">, "src"> & { pose: string }) {
  return (
    <img
      data-slot="pipo"
      src={`data:image/svg+xml,${encodeURIComponent(pose)}`}
      alt={alt}
      className={cn("h-32 w-auto select-none", className)}
      draggable={false}
      {...props}
    />
  );
}
