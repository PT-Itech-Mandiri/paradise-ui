import { cn } from "cn";
import type * as React from "react";

/** The bar over a page. It stays when the page moves and has a ground of its own, so nothing shows through. */
export function TopBar({ className, ...props }: React.ComponentProps<"header">) {
  return (
    <header
      data-slot="top-bar"
      className={cn(
        "sticky top-0 z-20 flex h-[calc(var(--h-md)+1.25rem)] shrink-0 items-center gap-3 border-b border-border bg-background px-4 sm:px-6",
        className,
      )}
      {...props}
    />
  );
}
/** Pushes what follows to the other end. */
export function TopBarSpace() {
  return <span aria-hidden className="flex-1" />;
}
/** Title of a page with its buttons. On a phone the buttons go under it. */
export function PageHeader({
  title,
  note,
  children,
  className,
}: {
  title: string;
  note?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      data-slot="page-header"
      className={cn("flex flex-wrap items-end justify-between gap-x-4 gap-y-3", className)}
    >
      <div className="min-w-0">
        <h1 className="text-[clamp(1.4rem,1.1rem+1.2vw,1.85rem)] leading-tight font-heading font-(weight:--w-title) tracking-(--track-title) text-balance">
          {title}
        </h1>
        {note && (
          <div className="mt-0.5 text-(length:--fs-control) text-muted-foreground">{note}</div>
        )}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
