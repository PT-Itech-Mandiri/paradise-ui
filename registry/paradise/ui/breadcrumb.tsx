import { IconChevronRight } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { Link } from "@/registry/paradise/ui/link";

/** Where this page is. The last one is the page itself. */
export function Breadcrumb({
  items,
  className,
  ...props
}: Omit<React.ComponentProps<"nav">, "children"> & {
  items: readonly { label: string; href?: string; render?: React.ReactElement }[];
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      data-slot="breadcrumb"
      className={cn("min-w-0 text-(length:--fs-small)", className)}
      {...props}
    >
      <ol className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
        {items.map((i, at) => (
          <li
            key={i.label}
            className={cn(
              "flex min-w-0 items-center gap-1.5",
              // A short one stays whole, the long ones give way.
              i.label.length < 15 && "shrink-0",
              at < items.length - 2 && "max-sm:hidden",
            )}
          >
            {at > 0 && (
              <IconChevronRight
                aria-hidden
                className={cn(
                  "size-3.5 shrink-0 opacity-60",
                  at === items.length - 2 && "max-sm:hidden",
                )}
              />
            )}
            {at === items.length - 1 ? (
              <span aria-current="page" className="truncate font-semibold text-foreground">
                {i.label}
              </span>
            ) : (
              <Link
                quiet
                href={i.href}
                render={i.render}
                className="truncate text-inherit hover:text-foreground"
              >
                {i.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
