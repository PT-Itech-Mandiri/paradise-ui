"use client";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { useSeen } from "@/registry/paradise/hooks/use-seen";
import { useWidth } from "@/registry/paradise/hooks/use-width";
import { focus } from "@/registry/paradise/lib/look";
import { IconButton } from "@/registry/paradise/ui/icon-button";

const DAY = 86_400_000;
const time = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
/** `n` days after a day, both as 2026-03-04. */
export const dayAfter = (day: string, n: number) => iso(time(day) + n * DAY);
/** Weeks that end with the one `end` is in, the oldest first. Each has seven days; those after `end` are null. */
export function weeksTo(end: string, n: number, weekStart = 1): (string | null)[][] {
  const t = time(end);
  const first = t - ((new Date(t).getUTCDay() - weekStart + 7) % 7) * DAY;
  return Array.from({ length: n }, (_, w) =>
    Array.from({ length: 7 }, (_d, d) => {
      const at = first + ((w - n + 1) * 7 + d) * DAY;
      return at > t ? null : iso(at);
    }),
  );
}
/** Days in a row: the run that reaches to `end`, and the longest there was. A day that is not over yet does not break a run. */
export function streaks(days: Readonly<Record<string, number>>, end: string) {
  const on = Object.keys(days)
    .filter((d) => (days[d] ?? 0) > 0 && d <= end)
    .sort();
  let [best, run, before] = [0, 0, ""];
  for (const d of on) {
    run = before && dayAfter(before, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    before = d;
  }
  const now = before === end || (before && dayAfter(before, 1) === end) ? run : 0;
  return { now, best };
}
/** 0 for nothing, then one more for every step that is reached. */
export const levelOf = (n: number, steps: readonly number[]) => steps.filter((s) => n >= s).length;
const CELL = 14;
const GAP = 3;
const SIDE = 34;

/**
 * A year of days. The more was done on a day, the larger and darker its square, so it reads without colour as well. Arrow keys
 * go from day to day, and the line below says what one is on. It shows the weeks there is room for and has a pager for the
 * others.
 */
export function Heatmap({
  label,
  days,
  end,
  weeks = 53,
  steps = [1, 3, 6, 10],
  unit = ["entry", "entries"],
  weekStart = 1,
  locale = "en-GB",
  onPick,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  label: string;
  /** How much on which day, by dates like 2026-03-04. */
  days: Readonly<Record<string, number>>;
  /** The last day, like 2026-12-31. */
  end: string;
  weeks?: number;
  /** From how many on a square gets its first, second, third and fourth size. */
  steps?: readonly [number, number, number, number];
  /** One and several of what is counted. */
  unit?: readonly [string, string];
  /** 0 for Sunday, 1 for Monday. */
  weekStart?: number;
  locale?: string;
  onPick?: (day: string, count: number) => void;
}) {
  const root = React.useRef<HTMLDivElement>(null);
  const grid = React.useRef<HTMLDivElement>(null);
  const seen = useSeen(root, 0.3);
  const width = useWidth(root);
  const all = React.useMemo(() => weeksTo(end, weeks, weekStart), [end, weeks, weekStart]);
  const fit = Math.max(4, Math.min(weeks, Math.floor(((width || 960) - SIDE) / (CELL + GAP))));
  const pages = Math.ceil(weeks / fit);
  // Page 0 is the newest.
  const [turned, setPage] = React.useState(0);
  const page = Math.min(turned, pages - 1);
  // The oldest page is as full as the others, even if some weeks stand on both.
  const start = Math.max(0, weeks - (page + 1) * fit);
  const shown = all.slice(start, start + fit);
  const [day, setDay] = React.useState(end);
  const [over, setOver] = React.useState<string | null>(null);
  const has = (d: string | null) => d !== null && shown.some((w) => w.includes(d));
  // There is always one day in the page that the keyboard comes to.
  const stop = has(day)
    ? day
    : (shown
        .at(-1)
        ?.filter((d) => d)
        .at(-1) ?? end);
  const move = React.useRef(false);
  React.useLayoutEffect(() => {
    if (!move.current) return;
    move.current = false;
    grid.current?.querySelector<HTMLElement>(`[data-day="${day}"]`)?.focus();
  }, [day, page]);
  const fmt = React.useMemo(() => {
    const f = (o: Intl.DateTimeFormatOptions) => {
      const d = new Intl.DateTimeFormat(locale, { ...o, timeZone: "UTC" });
      return (s: string) => d.format(time(s));
    };
    return {
      long: f({ weekday: "long", day: "numeric", month: "long", year: "numeric" }),
      month: f({ month: "short" }),
      week: f({ weekday: "short" }),
      span: f({ month: "short", year: "numeric" }),
    };
  }, [locale]);
  const say = (d: string) => {
    const n = days[d] ?? 0;
    return `${n ? `${n} ${unit[n === 1 ? 0 : 1]}` : `No ${unit[1]}`} on ${fmt.long(d)}`;
  };
  const run = React.useMemo(() => streaks(days, end), [days, end]);
  const go = (d: string) => {
    const oldest = all[0]?.[0] ?? end;
    const next = d < oldest ? oldest : d > end ? end : d;
    const week = all.findIndex((w) => w.includes(next));
    move.current = true;
    setDay(next);
    setPage(Math.floor((weeks - 1 - week) / fit));
    // The same day again still gets the keyboard.
    if (next === day) grid.current?.querySelector<HTMLElement>(`[data-day="${day}"]`)?.focus();
  };
  const first = shown[0]?.[0] ?? end;
  const final =
    shown
      .at(-1)
      ?.filter((d) => d)
      .at(-1) ?? end;
  const looked = over ?? (has(day) && day !== end ? day : null);
  const square = "absolute inset-0 m-auto size-full rounded-[3px]";
  return (
    <div
      ref={root}
      data-slot="heatmap"
      className={cn("flex w-full min-w-0 flex-col gap-3", className)}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-2">
        <p className="min-w-0 flex-1 font-semibold">
          {fmt.span(first)} to {fmt.span(final)}
        </p>
        {pages > 1 && (
          <>
            <IconButton
              variant="outline"
              size="icon-sm"
              label="Earlier weeks"
              disabled={page >= pages - 1}
              onClick={() => setPage(page + 1)}
            >
              <IconChevronLeft />
            </IconButton>
            <IconButton
              variant="outline"
              size="icon-sm"
              label="Later weeks"
              disabled={!page}
              onClick={() => setPage(page - 1)}
            >
              <IconChevronRight />
            </IconButton>
          </>
        )}
      </div>
      <div className="min-w-0 self-start" onPointerLeave={() => setOver(null)}>
        <div
          aria-hidden
          className="relative h-5 text-xs text-muted-foreground"
          style={{ marginLeft: SIDE }}
        >
          {shown.map((w, i) => {
            const d = w[0];
            const before = shown[i - 1]?.[0];
            if (!d || (before ? before.slice(0, 7) === d.slice(0, 7) : d.slice(8) > "14"))
              return null;
            if (i > shown.length - 2) return null;
            return (
              <span key={d} className="absolute top-0" style={{ left: i * (CELL + GAP) }}>
                {fmt.month(d)}
              </span>
            );
          })}
        </div>
        <div
          ref={grid}
          role="grid"
          aria-label={label}
          className="flex flex-col"
          style={{ gap: GAP }}
          onKeyDown={(e) => {
            const week = shown.find((w) => w.includes(stop));
            const d = {
              ArrowLeft: dayAfter(stop, -7),
              ArrowRight: dayAfter(stop, 7),
              ArrowUp: dayAfter(stop, -1),
              ArrowDown: dayAfter(stop, 1),
              PageUp: dayAfter(stop, -7 * fit),
              PageDown: dayAfter(stop, 7 * fit),
              Home: shown[0]?.[week?.indexOf(stop) ?? 0] ?? first,
              End: final,
            }[e.key];
            if (d) go(d);
            else if ((e.key === "Enter" || e.key === " ") && onPick) onPick(stop, days[stop] ?? 0);
            else return;
            e.preventDefault();
          }}
          onPointerOver={(e) =>
            setOver((e.target as Element).closest<HTMLElement>("[data-day]")?.dataset.day ?? null)
          }
          onClick={(e) => {
            const d = (e.target as Element).closest<HTMLElement>("[data-day]")?.dataset.day;
            if (!d) return;
            go(d);
            onPick?.(d, days[d] ?? 0);
          }}
        >
          {Array.from({ length: 7 }, (_, row) => (
            <div key={row} role="row" className="flex items-center" style={{ gap: GAP }}>
              <span
                role="rowheader"
                className="shrink-0 text-xs leading-none text-muted-foreground"
                style={{ width: SIDE - GAP }}
              >
                <span className={row % 2 ? "sr-only" : undefined}>
                  {fmt.week(dayAfter(first, row))}
                </span>
              </span>
              {shown.map((w, col) => {
                const d = w[row];
                if (!d)
                  return (
                    <span
                      key={col}
                      role="gridcell"
                      aria-label="Not yet"
                      style={{ width: CELL, height: CELL }}
                    />
                  );
                const level = levelOf(days[d] ?? 0, steps);
                return (
                  <span
                    key={col}
                    role="gridcell"
                    tabIndex={d === stop ? 0 : -1}
                    data-day={d}
                    aria-label={say(d)}
                    className={cn(
                      "relative block shrink-0 rounded-[3px] hover:outline-2 hover:outline-offset-1 hover:outline-foreground",
                      onPick && "cursor-pointer",
                      focus,
                    )}
                    style={{ width: CELL, height: CELL }}
                  >
                    <span className={cn(square, "bg-foreground/10")} />
                    <span
                      className={cn(
                        square,
                        "bg-[color-mix(in_oklab,var(--primary)_calc(var(--n)*16%+36%),var(--card))] transition-transform duration-[calc(var(--m-box)*1.5)] ease-(--ease) motion-reduce:transition-none",
                      )}
                      style={{
                        ["--n" as string]: level,
                        transform: `scale(${seen && level ? 0.34 + level * 0.165 : 0})`,
                        transitionDelay: `calc(var(--motion,1)*${col * 11 + row * 7}ms)`,
                      }}
                    />
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 text-(length:--fs-small) text-muted-foreground">
        <p className="min-h-[1lh] tabular-nums">
          {looked
            ? say(looked)
            : `${run.now} ${run.now === 1 ? "day" : "days"} in a row, ${run.best} at best`}
        </p>
        <p aria-hidden className="flex items-center gap-1">
          <span className="mr-1">Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <span key={level} className="relative" style={{ width: CELL, height: CELL }}>
              <span className={cn(square, "bg-foreground/10")} />
              <span
                className={cn(
                  square,
                  "bg-[color-mix(in_oklab,var(--primary)_calc(var(--n)*16%+36%),var(--card))]",
                )}
                style={{
                  ["--n" as string]: level,
                  transform: `scale(${level ? 0.34 + level * 0.165 : 0})`,
                }}
              />
            </span>
          ))}
          <span className="ml-1">More</span>
        </p>
      </div>
    </div>
  );
}
