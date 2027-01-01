"use client";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { IconChevronRight } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { focus } from "@/registry/paradise/lib/look";
import { FieldHelp, FieldItem, FieldLabel } from "@/registry/paradise/ui/field";

/** Rows with a line between them. Put it in a `Card`, or straight on the page. */
export function List({ className, children, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="list"
      className={cn("m-0 min-w-0 list-none p-0", className)}
      {...props}
    >
      {React.Children.map(children, (row) =>
          row && <li className="border-border not-first:border-t-(length:--row-line)">{row}</li>,
      )}
    </ul>
  );
}
const line =
  "flex min-h-(--h-row) w-full min-w-0 items-center gap-3 px-(--box-x) py-[max(6px,calc(var(--pad-cell)*0.6))] text-left pointer-coarse:min-h-11";
const words = "text-[calc(var(--fs-control)+1px)] leading-snug font-semibold";
/** One line of a list. With `onClick` or a link in `render` it leads somewhere, with `control` its words belong to a switch or a checkbox. */
export function ListRow({
  className,
  title,
  text,
  leading,
  trailing,
  control,
  render,
  onClick,
  chevron = Boolean(onClick ?? render),
  disabled = false,
  ...props
}: Omit<useRender.ComponentProps<"button">, "title"> & {
  title: string;
  text?: string;
  /** An icon, an avatar or a picture. */
  leading?: React.ReactNode;
  /** A few words, a badge or a number. */
  trailing?: React.ReactNode;
  /** A `Switch` or a `Checkbox`. The whole row presses it. */
  control?: React.ReactElement;
  chevron?: boolean;
}) {
  const leads = Boolean(onClick ?? render);
  const front = leading && (
    <span className="flex shrink-0 text-muted-foreground [&_svg:not([class*='size-'])]:size-5.5">
      {leading}
    </span>
  );
  const back = trailing != null && trailing !== false && (
    <span className="shrink-0 text-(length:--fs-small) text-muted-foreground">{trailing}</span>
  );
  const row = useRender({
    defaultTagName: leads ? "button" : "div",
    render,
    enabled: !control,
    props: mergeProps<"button">(
      {
        className: cn(
          line,
          leads &&
            "cursor-pointer transition-colors duration-(--m-fast) hover:bg-accent active:bg-accent disabled:cursor-not-allowed disabled:hover:bg-transparent",
          leads && focus,
          leads && "focus-visible:-outline-offset-2",
          disabled && "opacity-50",
          className,
        ),
        ...(leads && !render ? { type: "button" as const, disabled } : {}),
        ...(onClick ? { onClick } : {}),
        children: (
          <>
            {front}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className={words}>{title}</span>
              {text && (
                <span className="text-(length:--fs-small) text-muted-foreground">{text}</span>
              )}
            </span>
            {back}
            {chevron && (
              <IconChevronRight
                aria-hidden
                className="size-4.5 shrink-0 text-muted-foreground rtl:-scale-x-100"
              />
            )}
          </>
        ),
      },
      props,
    ),
    state: { slot: "list-row" },
  });
  if (!control) return row;
  return (
    <FieldItem
      disabled={disabled}
      data-slot="list-row"
      className={cn("relative", line, disabled && "opacity-50", className)}
    >
      {front}
      <span className="flex min-w-0 flex-1 flex-col">
        {/* The label lies over the whole row, so a press beside the words counts too. */}
        <FieldLabel className={cn(words, "cursor-pointer after:absolute after:inset-0")}>
          {title}
        </FieldLabel>
        {text && <FieldHelp>{text}</FieldHelp>}
      </span>
      {back}
      <span className="relative z-1 flex">{control}</span>
    </FieldItem>
  );
}
