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
        "inline-flex w-fit isolate rounded-(--r-control) shadow-[0_var(--wall)_0_color-mix(in_oklab,var(--raise)_72%,black),var(--sh-control)] *:shadow-none! *:translate-0! *:scale-100! *:focus-visible:z-10",
        orientation === "vertical"
          ? "flex-col *:not-first:rounded-t-none *:not-last:rounded-b-none *:not-first:-mt-(--bw-control)"
          : "*:not-first:rounded-l-none *:not-last:rounded-r-none *:not-first:-ml-(--bw-control)",
        className,
      )}
      {...props}
    />
  );
}
