import { cn } from "cn";
import type * as React from "react";

/** Facts with their names. `columns` puts them beside each other where there is room. */
export function DescriptionList({
  items,
  columns = 1,
  className,
  ...props
}: Omit<React.ComponentProps<"dl">, "children"> & {
  items: readonly { term: string; value: React.ReactNode }[];
  columns?: 1 | 2 | 3;
}) {
  return (
    <dl
      data-slot="description-list"
      className={cn(
        "text-(length:--fs-control)",
        columns === 1
          ? "divide-y divide-border *:grid *:min-h-(--h-item) *:grid-cols-[minmax(7rem,2fr)_3fr] *:content-center *:items-baseline *:gap-3 *:py-1.5"
          : "grid gap-x-6 gap-y-4 sm:grid-cols-2",
        columns === 3 && "lg:grid-cols-3",
        className,
      )}
      {...props}
    >
      {items.map((i) => (
        <div key={i.term}>
          <dt
            className={cn(
              "min-w-0 wrap-break-word text-muted-foreground hyphens-auto",
              columns > 1 && "text-(length:--fs-small)",
            )}
          >
            {i.term}
          </dt>
          <dd className="m-0 min-w-0 font-medium wrap-break-word tabular-nums">
            {i.value === "" || i.value == null ? (
              <span className="text-muted-foreground">–</span>
            ) : (
              i.value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
