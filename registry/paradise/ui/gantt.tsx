"use client";
import { mergeProps } from "@base-ui/react/merge-props";
import { addDays, differenceInCalendarDays, format, startOfDay } from "date-fns";
import { cn } from "cn";
import * as React from "react";
import { useDrag } from "@/registry/paradise/lib/drag";
import { focus } from "@/registry/paradise/lib/look";

export type Task = {
  id: string;
  name: string;
  start: Date;
  /** The last day it takes, so a task of one day ends where it starts. */
  end: Date;
  tone?: "primary" | "success" | "warning" | "info" | "destructive";
};
export type TaskMove = { id: string; start: Date; end: Date; days: number };
const TONE = {
  primary: "bg-primary text-primary-foreground border-(--fill-line)",
  success: "bg-success-soft text-success border-success",
  warning: "bg-warning-soft text-warning border-warning",
  info: "bg-info-soft text-info border-info",
  destructive: "bg-destructive-soft text-destructive border-destructive",
} as const;
/** Days before the first task and after the last one. */
const AIR = 7;

export function moveTask(task: Task, days: number): Task {
  return { ...task, start: addDays(task.start, days), end: addDays(task.end, days) };
}
/** The first and the last day shown. */
export function range(tasks: readonly Task[], today: Date) {
  const at = tasks.length
    ? tasks.flatMap((t) => [t.start.getTime(), t.end.getTime()])
    : [today.getTime()];
  return {
    from: startOfDay(addDays(Math.min(...at), -AIR)),
    to: startOfDay(addDays(Math.max(...at), AIR)),
  };
}
const span = (t: Task) => `${format(t.start, "d MMM")} to ${format(t.end, "d MMM yyyy")}`;

function Bar({
  task,
  from,
  width,
  disabled,
  onMove,
}: {
  task: Task;
  from: Date;
  width: number;
  disabled: boolean;
  onMove: (days: number) => void;
}) {
  const [by, setBy] = React.useState(0);
  const [held, setHeld] = React.useState(false);
  const dropped = React.useRef(false);
  const ref = React.useRef<HTMLButtonElement>(null);
  const follow = React.useRef(false);
  const left = differenceInCalendarDays(task.start, from) * width;
  React.useLayoutEffect(() => {
    if (!follow.current) return;
    follow.current = false;
    ref.current?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [left]);
  const drag = useDrag({
    disabled,
    start: () => {
      dropped.current = false;
      setHeld(true);
    },
    move: (d) => {
      if (!dropped.current && d.moved) setBy(Math.round(d.dx / width));
    },
    end: (d) => {
      const days = Math.round(d.dx / width);
      setHeld(false);
      setBy(0);
      if (!dropped.current && d.moved && days) onMove(days);
    },
  });
  const drop = () => {
    dropped.current = true;
    setBy(0);
  };
  const moved = moveTask(task, by);
  const length = differenceInCalendarDays(task.end, task.start) + 1;
  return (
    <button
      ref={ref}
      type="button"
      {...mergeProps<"button">(drag, {
        // Runs before the drag's own, which ends it: a cancelled pointer moves nothing.
        onPointerCancel: drop,
        onKeyDown: (e) => {
          if (e.key === "Escape" && held) return drop();
          const days = { ArrowLeft: -1, ArrowRight: 1, PageUp: -7, PageDown: 7 }[e.key];
          if (days === undefined || disabled) return;
          e.preventDefault();
          follow.current = true;
          onMove(days);
        },
      })}
      data-slot="gantt-bar"
      data-held={held || undefined}
      aria-label={`${task.name}, ${span(moved)}`}
      aria-disabled={disabled || undefined}
      aria-roledescription="task bar"
      style={{ translate: `${left + by * width}px 0`, width: Math.max(length, 1) * width }}
      className={cn(
        "absolute top-1.5 bottom-1.5 left-0 flex scroll-ml-(--names) items-center overflow-hidden rounded-(--r-item) border px-2 text-(length:--fs-small) font-semibold whitespace-nowrap select-none",
        TONE[task.tone ?? "primary"],
        !disabled && "cursor-grab touch-none",
        held
          ? "cursor-grabbing shadow-(--sh-lift)"
          : "transition-[translate] duration-(--m-glide) ease-(--ease-glide)",
        focus,
      )}
    >
      <span className="truncate">{by ? span(moved) : task.name}</span>
    </button>
  );
}

/**
 * Tasks over days. A bar is moved by dragging it, or with the arrows a day and with Page Up and Page Down a week. The names stay
 * while the days scroll.
 */
export function Gantt({
  tasks,
  onTasksChange,
  label,
  dayWidth = 32,
  today,
  disabled = false,
  className,
}: {
  tasks: readonly Task[];
  onTasksChange?: (tasks: Task[], move: TaskMove) => void;
  label: string;
  /** Pixels of one day. */
  dayWidth?: number;
  today?: Date;
  disabled?: boolean;
  className?: string;
}) {
  const now = startOfDay(today ?? new Date());
  const wanted = range(tasks, now);
  // It only grows. A bar moved to the edge makes more room and does not pull the others along.
  const [kept, setKept] = React.useState(wanted);
  if (wanted.from < kept.from || wanted.to > kept.to)
    setKept({
      from: wanted.from < kept.from ? wanted.from : kept.from,
      to: wanted.to > kept.to ? wanted.to : kept.to,
    });
  const { from, to } = kept;
  const days = Array.from({ length: differenceInCalendarDays(to, from) + 1 }, (_, i) =>
    addDays(from, i),
  );
  const at = differenceInCalendarDays(now, from);
  const box = React.useRef<HTMLDivElement>(null);
  const first = React.useRef<Date>(null);
  React.useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    // On the first picture today is in sight; later, days that are added at the start push nothing out of place.
    if (!first.current) el.scrollLeft = Math.max(0, (at - 2) * dayWidth);
    else el.scrollLeft += differenceInCalendarDays(first.current, from) * dayWidth;
    first.current = from;
  }, [from.getTime()]);
  const [said, setSaid] = React.useState("");
  const move = (task: Task, by: number) => {
    const next = moveTask(task, by);
    setSaid(`${task.name}, ${span(next)}`);
    onTasksChange?.(
      tasks.map((t) => (t.id === task.id ? next : t)),
      { id: task.id, start: next.start, end: next.end, days: by },
    );
  };
  const name =
    "sticky left-0 z-2 flex w-(--names) shrink-0 items-center border-r border-border bg-card px-3";
  return (
    <div
      data-slot="gantt"
      className={cn(
        "w-full min-w-0 overflow-hidden rounded-(--r-field) border border-edge bg-card text-(length:--fs-control) text-card-foreground [--names:11rem] max-sm:[--names:7rem]",
        className,
      )}
    >
      <div
        ref={box}
        role="region"
        aria-label={label}
        tabIndex={0}
        className={cn("overflow-x-auto", focus, "focus-visible:-outline-offset-2")}
      >
        <div className="w-max min-w-full">
          <div aria-hidden className="flex border-b border-border">
            <div className={name} />
            {days.map((day, i) => (
              <div
                key={day.getTime()}
                style={{ width: dayWidth }}
                className={cn(
                  "flex shrink-0 flex-col items-center py-1 text-[11px] leading-tight text-muted-foreground tabular-nums",
                  (day.getDay() === 0 || day.getDay() === 6) && "bg-muted",
                  i === at && "font-extrabold text-link",
                )}
              >
                <span className="h-3.5 whitespace-nowrap">
                  {(i === 0 || day.getDate() === 1) && format(day, "MMM")}
                </span>
                {day.getDate()}
              </div>
            ))}
          </div>
          <ul className="relative m-0 list-none p-0">
            {tasks.map((task) => (
              <li key={task.id} className="flex h-11 border-border not-first:border-t">
                <span className={name}>
                  <span title={task.name} className="truncate">
                    {task.name}
                  </span>
                </span>
                <div className="relative shrink-0" style={{ width: days.length * dayWidth }}>
                  {at >= 0 && at < days.length && (
                    <span
                      aria-hidden
                      data-slot="gantt-today"
                      style={{ left: (at + 0.5) * dayWidth - 1 }}
                      className="pointer-events-none absolute inset-y-0 w-0.5 bg-link"
                    />
                  )}
                  <Bar
                    task={task}
                    from={from}
                    width={dayWidth}
                    disabled={disabled}
                    onMove={(by) => move(task, by)}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p role="status" className="sr-only">
        {said}
      </p>
    </div>
  );
}
