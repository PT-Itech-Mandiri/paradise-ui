"use client";
import { IconCircle, IconCircleFilled, IconChecks } from "@tabler/icons-react";
import { differenceInCalendarDays, format, isValid, startOfDay } from "date-fns";
import { cn } from "cn";
import * as React from "react";
import { Button } from "@/registry/paradise/ui/button";
import { Empty } from "@/registry/paradise/ui/empty";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { ListRow } from "@/registry/paradise/ui/list-row";
import { Pagination } from "@/registry/paradise/ui/pagination";

export type Notice = {
  id: string;
  title: string;
  text?: string;
  at: Date;
  read?: boolean;
  icon?: React.ReactNode;
};
export function dayName(day: Date, now: Date) {
  const ago = differenceInCalendarDays(now, day);
  if (ago === 0) return "Today";
  if (ago === 1) return "Yesterday";
  return format(day, day.getFullYear() === now.getFullYear() ? "EEEE d MMMM" : "d MMMM yyyy");
}
/** Newest first, in groups of one day. */
export function byDay(items: readonly Notice[]) {
  const days = new Map<number, Notice[]>();
  for (const n of items) {
    const day = isValid(n.at) ? startOfDay(n.at).getTime() : 0;
    const group = days.get(day);
    if (group) group.push(n);
    else days.set(day, [n]);
  }
  return [...days];
}
const time = (n: Notice) => (isValid(n.at) ? n.at.getTime() : 0);

/** What happened, by day. A press on a line opens it and marks it read; the dot at its end does only the marking. */
export function NotificationList({
  items,
  onItemsChange,
  onOpen,
  label = "Notifications",
  size = 10,
  now,
  empty,
  className,
}: {
  items: readonly Notice[];
  onItemsChange: (items: Notice[]) => void;
  onOpen?: (item: Notice) => void;
  label?: string;
  /** Lines on a page. */
  size?: number;
  /** What counts as today. */
  now?: Date;
  empty?: React.ReactNode;
  className?: string;
}) {
  const [page, setPage] = React.useState(1);
  const sorted = [...items].sort((a, b) => time(b) - time(a));
  const pages = Math.max(1, Math.ceil(sorted.length / size));
  const at = Math.min(page, pages);
  if (at !== page) setPage(at);
  const unread = items.filter((n) => !n.read).length;
  const today = now ?? new Date();
  const mark = (id: string, read: boolean) =>
    onItemsChange(items.map((n) => (n.id === id ? { ...n, read } : n)));
  return (
    <section
      data-slot="notification-list"
      aria-label={label}
      className={cn("flex w-full min-w-0 flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-(length:--fs-small) font-semibold">
          {unread ? `${unread} unread` : "All read"}
        </p>
        <Button
          variant="ghost"
          size="sm"
          disabled={!unread}
          focusableWhenDisabled
          onClick={() => onItemsChange(items.map((n) => ({ ...n, read: true })))}
        >
          <IconChecks aria-hidden />
          Mark all as read
        </Button>
      </div>
      {!items.length && (empty ?? <Empty title="Nothing new">New notices show up here.</Empty>)}
      {byDay(sorted.slice((at - 1) * size, at * size)).map(([day, group]) => (
        <div key={day} className="flex flex-col gap-1.5">
          <h3 className="m-0 text-(length:--fs-small) font-semibold text-muted-foreground">
            {day ? dayName(new Date(day), today) : "No date"}
          </h3>
          <ul className="m-0 list-none overflow-hidden rounded-(--r-field) border border-edge bg-card p-0 text-card-foreground">
            {group.map((n) => (
              <li
                key={n.id}
                data-unread={n.read ? undefined : ""}
                className="flex items-center gap-1 border-border pr-1.5 not-first:border-t"
              >
                <ListRow
                  className={cn(
                    "flex-1 px-3 focus-visible:-outline-offset-2",
                    !n.read && "bg-accent",
                  )}
                  title={n.title}
                  text={n.text}
                  leading={n.icon}
                  chevron={false}
                  onClick={() => {
                    if (!n.read) mark(n.id, true);
                    onOpen?.(n);
                  }}
                  trailing={
                    <>
                      {!n.read && <span className="sr-only">Unread </span>}
                      {isValid(n.at) && (
                        <time dateTime={n.at.toISOString()} className="tabular-nums">
                          {format(n.at, "HH:mm")}
                        </time>
                      )}
                    </>
                  }
                />
                <IconButton
                  label={`Mark ${n.title} as ${n.read ? "unread" : "read"}`}
                  size="icon-sm"
                  onClick={() => mark(n.id, !n.read)}
                  className={n.read ? "text-muted-foreground" : "text-link"}
                >
                  {n.read ? (
                    <IconCircle aria-hidden className="size-2.5!" />
                  ) : (
                    <IconCircleFilled aria-hidden className="size-2.5!" />
                  )}
                </IconButton>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {sorted.length > size && (
        <Pagination
          page={at}
          total={sorted.length}
          size={size}
          noun="notifications"
          onPageChange={setPage}
        />
      )}
    </section>
  );
}
