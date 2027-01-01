import { cn } from "cn";
import * as React from "react";

/** The box scrolls, not the page. Give it a height and the head stays. `label` names it for a screen reader. */
export function Table({
  className,
  label,
  boxClassName,
  ...props
}: React.ComponentProps<"table"> & { label: string; boxClassName?: string }) {
  return (
    <div
      data-slot="table-frame"
      className={cn(
        "relative isolate flex w-full min-w-0 flex-col first:rounded-t-[inherit] last:rounded-b-[inherit]",
        boxClassName,
      )}
    >
      {/* A box that scrolls has to be reachable with the keys. */}
      <section
        aria-label={label}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        data-slot="table-box"
        // In a style without room at the sides the box is 4 px wider, or it cuts off the line round what stands there.
        className="peer -mx-[max(0px,4px-var(--box-x))] min-h-0 grow overflow-auto rounded-[inherit] px-[max(0px,4px-var(--box-x))] outline-none"
      >
        <table
          data-slot="table"
          aria-label={label}
          className={cn(
            "w-full border-separate border-spacing-0 text-(length:--fs-control) tabular-nums",
            className,
          )}
          {...props}
        />
      </section>
      {/* The line of the keyboard lies over the head, which stays in place and would cover it. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-11 rounded-[inherit] peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-2 peer-focus-visible:outline-ring"
      />
    </div>
  );
}
export function TableHead({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-head" className={cn("sticky top-0 z-10", className)} {...props} />;
}
export function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn(
        "[&>tr:where(:nth-child(even_of_:not([data-detail])))]:bg-(--row-alt) [&>tr:last-child>td]:border-b-0 [&>tr[data-selected]]:bg-[color-mix(in_oklab,var(--link)_9%,var(--card))] [&>tr:hover]:bg-accent",
        className,
      )}
      {...props}
    />
  );
}
export function TableRow({
  className,
  selected = false,
  ...props
}: React.ComponentProps<"tr"> & { selected?: boolean }) {
  return (
    <tr
      data-slot="table-row"
      data-selected={selected ? "" : undefined}
      className={cn("transition-colors duration-(--m-fast) has-focus-visible:bg-accent", className)}
      {...props}
    />
  );
}
type Align = { align?: "start" | "center" | "end" };
const ALIGN = { start: "text-left", center: "text-center", end: "text-right" };
const cell =
  "border-border px-(--pad-cell) not-last:border-r-(length:--cell-line) first:pl-(--box-x) last:pr-(--box-x)";
export function TableHeader({
  className,
  align = "start",
  ...props
}: Omit<React.ComponentProps<"th">, "align"> & Align) {
  return (
    <th
      scope="col"
      data-slot="table-header"
      className={cn(
        cell,
        "h-[calc(var(--h-row)*0.88)] border-b-(length:--row-line) bg-[linear-gradient(var(--th-bg),var(--th-bg))] bg-card text-(length:--fs-small) font-semibold whitespace-nowrap text-(--th-ink)",
        ALIGN[align],
        className,
      )}
      {...props}
    />
  );
}
const words = (node: React.ReactNode): string =>
  typeof node === "string" || typeof node === "number"
    ? String(node)
    : Array.isArray(node)
      ? node.map(words).join("")
      : React.isValidElement<{ children?: React.ReactNode }>(node)
        ? words(node.props.children)
        : "";
/** A number, a date or a code such as SO-1034: it is read as one piece and never goes on in a second line. */
export function onePiece(node: React.ReactNode): boolean {
  const text = words(node).trim();
  return /\d/.test(text) && text.length <= (/\s/.test(text) ? 16 : 32);
}
export function TableCell({
  className,
  align = "start",
  children,
  ...props
}: Omit<React.ComponentProps<"td">, "align"> & Align) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        cell,
        "h-(--h-row) border-b py-1",
        ALIGN[align],
        onePiece(children) && "whitespace-nowrap",
        className,
      )}
      {...props}
    >
      {children}
    </td>
  );
}
export function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("font-semibold [&_td]:border-t [&_th]:border-t", className)}
      {...props}
    />
  );
}
export function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn(
        "caption-bottom py-3 text-(length:--fs-small) text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}
