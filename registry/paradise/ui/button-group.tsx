import { cn } from "cn";
import type * as React from "react";

/** Buttons that belong together, with one line between them. */
export function ButtonGroup({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<"div"> & { orientation?: "horizontal" | "vertical" }) {
  return (
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
    <div
      data-slot="button-group"
      role="group"
      data-orientation={orientation}
      className={cn(
        "inline-flex w-fit isolate rounded-(--r-control) shadow-[0_var(--wall)_0_color-mix(in_oklab,var(--raise)_72%,black),var(--sh-control)] [&>a]:shadow-none! [&>button]:shadow-none! [&>a]:translate-0! [&>button]:translate-0! [&>a]:scale-100! [&>button]:scale-100! [&>a]:focus-visible:z-10 [&>button]:focus-visible:z-10",
        orientation === "vertical"
          ? "flex-col [&>a]:not-first:rounded-t-none [&>button]:not-first:rounded-t-none [&>a]:not-last:rounded-b-none [&>button]:not-last:rounded-b-none [&>a]:not-first:-mt-(--bw-control) [&>button]:not-first:-mt-(--bw-control)"
          : "[&>a]:not-first:rounded-l-none [&>button]:not-first:rounded-l-none [&>a]:not-last:rounded-r-none [&>button]:not-last:rounded-r-none [&>a]:not-first:-ml-(--bw-control) [&>button]:not-first:-ml-(--bw-control)",
        className,
      )}
      {...props}
    />
  );
}
