"use client";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import {
  addDays,
  addMonths,
  addWeeks,
  differenceInCalendarMonths,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { cn } from "cn";
import * as React from "react";
import { useValue } from "@/registry/paradise/lib/drag";
import { focus, pressSmall } from "@/registry/paradise/lib/look";
import { Turn } from "@/registry/paradise/lib/motion";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/paradise/ui/popover";

export type CalendarEvent = {
  id: string;
  title: string;
  date: Date;
  /** The last day, for one that takes more than a day. */
  end?: Date;
  tone?: "primary" | "success" | "warning" | "info" | "destructive";
};
const TONE = {
  primary: "bg-primary text-primary-foreground",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  info: "bg-info-soft text-info",
  destructive: "bg-destructive-soft text-destructive",
} as const;
export type WeekStart = "monday" | "sunday";

/** The whole weeks that hold a month. */
export function monthWeeks(month: Date, weekStart: WeekStart = "monday") {
  const weekStartsOn = weekStart === "monday" ? 1 : 0;
  const last = endOfWeek(endOfMonth(month), { weekStartsOn });
  const weeks: Date[][] = [];
  for (let day = startOfWeek(startOfMonth(month), { weekStartsOn }); day <= last;)
    weeks.push(Array.from({ length: 7 }, () => ((day = addDays(day, 1)), addDays(day, -1))));
  return weeks;
}
export function eventsOn(events: readonly CalendarEvent[], day: Date) {
  const at = day.getTime();
  return events.filter(
    (e) => startOfDay(e.date).getTime() <= at && startOfDay(e.end ?? e.date).getTime() >= at,
  );
}
/** Where a key takes the day. `undefined` for any other key. */
export function moveDay(day: Date, key: string, weekStart: WeekStart, shift = false) {
  const weekStartsOn = weekStart === "monday" ? 1 : 0;
  if (key === "ArrowLeft") return addDays(day, -1);
  if (key === "ArrowRight") return addDays(day, 1);
  if (key === "ArrowUp") return addWeeks(day, -1);
  if (key === "ArrowDown") return addWeeks(day, 1);
  if (key === "Home") return startOfDay(startOfWeek(day, { weekStartsOn }));
  if (key === "End") return startOfDay(endOfWeek(day, { weekStartsOn }));
  if (key === "PageUp") return addMonths(day, shift ? -12 : -1);
  if (key === "PageDown") return addMonths(day, shift ? 12 : 1);
  return undefined;
}

const dayKey = (day: Date) => format(day, "yyyy-MM-dd");
const chip = cn(
  "block w-full truncate rounded-(--r-tag) px-1.5 text-left text-(length:--fs-small) leading-5 font-semibold",
  focus,
);

/**
 * A month with what happens in it. The arrows go a day or a week, Home and End to the ends of the week, Page Up and Page Down a
 * month, with Shift a year. Tab goes through the events of the day you are on.
 */
export function MonthCalendar({
  events = [],
  month,
  defaultMonth,
  onMonthChange,
  weekStart = "monday",
  max = 3,
  today,
  onDaySelect,
  onEventSelect,
  label = "Calendar",
  className,
}: {
  events?: readonly CalendarEvent[];
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  weekStart?: WeekStart;
  /** Events shown in a day before the rest goes behind "+n". */
  max?: number;
  today?: Date;
  onDaySelect?: (day: Date) => void;
  onEventSelect?: (event: CalendarEvent) => void;
  label?: string;
  className?: string;
}) {
  const now = startOfDay(today ?? new Date());
  const [shown, setShown] = useValue(month, startOfMonth(defaultMonth ?? now), onMonthChange);
  const [picked, setPicked] = React.useState(now);
  // The day that Tab comes to: the one last gone to, or the same number in the month that is shown now.
  const active = isSameMonth(picked, shown)
    ? picked
    : isSameMonth(now, shown)
      ? now
      : startOfMonth(shown);
  const grid = React.useRef<HTMLDivElement>(null);
  const follow = React.useRef(false);
  React.useLayoutEffect(() => {
    if (!follow.current) return;
    follow.current = false;
    grid.current?.querySelector<HTMLElement>(`[data-day="${dayKey(active)}"]`)?.focus();
  });
  const go = (by: number) => setShown(startOfMonth(addMonths(shown, by)));
  const weeks = monthWeeks(shown, weekStart);
  const title = format(shown, "MMMM yyyy");

  const event = (e: CalendarEvent, tab: boolean) => (
    <button
      key={e.id}
      type="button"
      tabIndex={tab ? 0 : -1}
      data-event=""
      onClick={() => onEventSelect?.(e)}
      className={cn(chip, pressSmall, "cursor-pointer", TONE[e.tone ?? "primary"])}
    >
      {e.title}
    </button>
  );
  const rest = (
    day: Date,
    all: CalendarEvent[],
    words: string,
    tab: boolean,
    className: string,
  ) => (
    <Popover>
      <PopoverTrigger
        tabIndex={tab ? 0 : -1}
        aria-label={`All ${all.length} events on ${format(day, "d MMMM")}`}
        className={cn(
          chip,
          pressSmall,
          "cursor-pointer text-muted-foreground hover:bg-accent",
          className,
        )}
      >
        {words}
      </PopoverTrigger>
      <PopoverContent className="w-60 p-2">
        <PopoverTitle className="px-1.5 text-(length:--fs-small)">
          {format(day, "EEEE d MMMM")}
        </PopoverTitle>
        <div className="flex flex-col gap-1">{all.map((e) => event(e, true))}</div>
      </PopoverContent>
    </Popover>
  );

  return (
    <div data-slot="month-calendar" className={cn("flex w-full min-w-0 flex-col gap-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <IconButton label="Previous month" size="icon-sm" onClick={() => go(-1)}>
          <IconChevronLeft aria-hidden />
        </IconButton>
        <h3
          aria-live="polite"
          className="m-0 font-heading text-(length:--fs-control) font-(weight:--w-title)"
        >
          {title}
        </h3>
        <IconButton label="Next month" size="icon-sm" onClick={() => go(1)}>
          <IconChevronRight aria-hidden />
        </IconButton>
      </div>
      <Turn as="div" way="side" on={differenceInCalendarMonths(shown, new Date(0))}>
        <div
          ref={grid}
          role="grid"
          aria-label={`${label}, ${title}`}
          className="overflow-hidden rounded-(--r-field) border border-edge bg-card text-card-foreground"
        >
          <div role="row" className="grid grid-cols-7">
            {weeks[0]!.map((day) => (
              <div
                key={day.getDay()}
                role="columnheader"
                aria-label={format(day, "EEEE")}
                className="py-1.5 text-center text-(length:--fs-small) font-medium text-muted-foreground"
              >
                {format(day, "EEEEEE")}
              </div>
            ))}
          </div>
          {weeks.map((week) => (
            <div key={dayKey(week[0]!)} role="row" className="grid grid-cols-7">
              {week.map((day) => {
                const all = eventsOn(events, day);
                const here = isSameDay(day, active);
                // One more line for "+n" costs the room of an event, so a day that is over by one shows all of them.
                const fits = all.length <= max ? all.length : Math.max(0, max - 1);
                return (
                  <div
                    key={dayKey(day)}
                    role="gridcell"
                    onKeyDown={(e) => {
                      // Only the day itself: its events and their popup answer their own keys.
                      if (e.target !== e.currentTarget) return;
                      const to = moveDay(day, e.key, weekStart, e.shiftKey);
                      if (to) {
                        follow.current = true;
                        setPicked(to);
                        if (!isSameMonth(to, shown)) setShown(startOfMonth(to));
                      } else if (e.key === "Enter" || e.key === " ") onDaySelect?.(day);
                      else return;
                      e.preventDefault();
                    }}
                    data-day={dayKey(day)}
                    tabIndex={here ? 0 : -1}
                    aria-label={`${format(day, "EEEE d MMMM yyyy")}${isSameDay(day, now) ? ", today" : ""}${all.length ? `, ${all.length} ${all.length === 1 ? "event" : "events"}` : ""}`}
                    aria-current={isSameDay(day, now) ? "date" : undefined}
                    onClick={(e) => {
                      // A press in a popup of this day comes here too, through React, though it stands elsewhere.
                      const at = e.target as HTMLElement;
                      if (!e.currentTarget.contains(at) || at.closest("button")) return;
                      setPicked(day);
                      onDaySelect?.(day);
                    }}
                    className={cn(
                      "flex min-h-16 min-w-0 cursor-pointer flex-col gap-0.5 border-t border-border p-1 not-first:border-l sm:min-h-24",
                      !isSameMonth(day, shown) && "bg-muted text-muted-foreground",
                      focus,
                      "focus-visible:-outline-offset-2",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "flex size-6 items-center justify-center self-end rounded-full text-(length:--fs-small) tabular-nums",
                        isSameDay(day, now) && "bg-primary font-bold text-primary-foreground",
                      )}
                    >
                      {day.getDate()}
                    </span>
                    {all.length > 0 && (
                      <>
                        <div className="flex min-w-0 flex-col gap-0.5 max-sm:hidden">
                          {all.slice(0, fits).map((e) => event(e, here))}
                          {all.length > fits && rest(day, all, `+${all.length - fits}`, here, "")}
                        </div>
                        {/* A phone has no room for names: the number opens them. */}
                        {rest(day, all, String(all.length), here, "bg-tag text-center sm:hidden")}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </Turn>
    </div>
  );
}
