"use client";
import { IconChevronDown, IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { DayPicker, useDayPicker } from "react-day-picker";
import { focus, pressSmall } from "@/registry/paradise/lib/look";
import { Turn } from "@/registry/paradise/lib/motion";

const arrow = cn(
  "flex size-(--h-sm) cursor-pointer items-center justify-center rounded-(--r-control) text-muted-foreground hover:bg-accent hover:text-foreground aria-disabled:pointer-events-none aria-disabled:opacity-35 pointer-coarse:size-11 [&_svg]:size-4.5",
  focus,
  pressSmall,
);
/** The next month comes from the right, the one before from the left. */
function MonthGrid(props: React.ComponentProps<"table">) {
  const first = useDayPicker().months[0]?.date;
  return (
    <Turn as="div" way="side" on={first && first.getFullYear() * 12 + first.getMonth()}>
      <table {...props} />
    </Turn>
  );
}
/** Days as a grid: arrows go a day, Page Up and Page Down a month. `mode` is single, multiple or range. */
export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      data-slot="calendar"
      showOutsideDays={showOutsideDays}
      weekStartsOn={1}
      labels={{
        // The number stands in the name as it stands on the button, so someone who speaks to the computer can say it.
        labelDayButton: (day, { today, selected }) =>
          `${today ? "Today, " : ""}${day.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}${selected ? ", selected" : ""}`,
      }}
      className={cn(
        "w-fit text-(length:--fs-control) [--day:calc(var(--h-sm)+4px)] pointer-coarse:[--day:2.75rem]",
        className,
      )}
      classNames={{
        months: "relative flex flex-col gap-5 sm:flex-row",
        month: "flex flex-col gap-2",
        month_caption:
          "flex h-(--h-sm) items-center justify-center font-heading font-(weight:--w-title) pointer-coarse:h-11",
        nav: "absolute inset-x-0 top-0 z-1 flex items-center justify-between pointer-events-none *:pointer-events-auto",
        button_previous: arrow,
        button_next: arrow,
        month_grid: "border-separate border-spacing-y-0.5 border-spacing-x-0",
        weekday: "size-(--day) text-(length:--fs-small) font-medium text-muted-foreground",
        day: "group/day size-(--day) p-0 text-center",
        day_button: cn(
          "size-(--day) cursor-pointer rounded-(--r-control) tabular-nums transition-colors duration-(--m-fast) hover:bg-accent disabled:cursor-not-allowed disabled:text-muted-foreground disabled:line-through disabled:opacity-60",
          focus,
          "focus-visible:-outline-offset-2",
        ),
        today:
          "[&>button]:font-extrabold [&>button]:text-link [&>button]:underline [&>button]:underline-offset-4",
        selected: "[&>button]:bg-primary! [&>button]:font-bold [&>button]:text-primary-foreground!",
        range_start: "rounded-l-(--r-control) bg-accent",
        range_end: "rounded-r-(--r-control) bg-accent",
        range_middle:
          "bg-accent [&&>button]:rounded-none [&&>button]:bg-transparent! [&&>button]:font-medium! [&&>button]:text-foreground!",
        outside: "text-muted-foreground",
        hidden: "invisible",
        disabled: "",
        ...classNames,
      }}
      components={{
        MonthGrid,
        Chevron: ({ orientation }) => {
          const Icon =
            orientation === "left"
              ? IconChevronLeft
              : orientation === "right"
                ? IconChevronRight
                : IconChevronDown;
          return <Icon aria-hidden />;
        },
      }}
      {...props}
    />
  );
}
