import { cn } from "cn";
import type * as React from "react";

/**
 * One subject on its own ground. Put rows and lines inside it, not another card. With a table somewhere in it the card cuts at
 * its own corners, so a coloured row follows them however many boxes (tabs, a panel) lie between.
 */
export function Card({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="card"
      className={cn(
        "flex min-w-0 flex-col rounded-(--r-box) border-(length:--bw-box) border-solid border-edge bg-card text-card-foreground shadow-(--sh-box) has-[[data-slot=table-box]]:[overflow:var(--box-clip)]",
        className,
      )}
      {...props}
    />
  );
}
export function CardHeader({ className, ...props }: React.ComponentProps<"header">) {
  return (
    <header
      data-slot="card-header"
      className={cn(
        "grid min-h-[calc(var(--h-sm)+var(--pad-box)*0.9)] grid-cols-[1fr_auto] items-center gap-x-3 rounded-t-[inherit] border-b-(length:--box-head-line) border-edge bg-(--box-head) px-(--box-x) py-[calc(var(--pad-box)*0.45)] [&:has(>[data-slot=card-text])>[data-slot=card-action]]:row-end-3 [&>[data-slot=card-text]]:col-start-1",
        className,
      )}
      {...props}
    />
  );
}
export function CardTitle({
  className,
  render: Tag = "h2",
  ...props
}: React.ComponentProps<"h2"> & { render?: "h1" | "h2" | "h3" | "h4" }) {
  return (
    <Tag
      data-slot="card-title"
      className={cn(
        "text-[calc(var(--fs-control)*1.12)] leading-tight font-heading font-(weight:--w-title) tracking-(--track-title)",
        className,
      )}
      {...props}
    />
  );
}
export function CardText({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="card-text"
      className={cn("text-(length:--fs-small) text-muted-foreground", className)}
      {...props}
    />
  );
}
/** Buttons at the end of the title. */
export function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-start-1 flex items-center gap-1.5", className)}
      {...props}
    />
  );
}
export function CardBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-body"
      className={cn(
        "min-w-0 flex-1 px-(--box-x) pt-[calc(var(--pad-box)*0.5)] pb-(--pad-box) first:pt-(--pad-box)",
        className,
      )}
      {...props}
    />
  );
}
export function CardFooter({ className, ...props }: React.ComponentProps<"footer">) {
  return (
    <footer
      data-slot="card-footer"
      className={cn(
        "flex items-center gap-2 border-t border-border px-(--box-x) py-[calc(var(--pad-box)*0.6)]",
        className,
      )}
      {...props}
    />
  );
}
