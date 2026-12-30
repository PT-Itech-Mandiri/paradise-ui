import { cn } from "cn";
import type * as React from "react";

const TONE = {
  default: "bg-muted text-foreground",
  primary: "bg-primary text-primary-foreground",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  destructive: "bg-destructive-soft text-destructive",
};
/** What happened, the newest first or last, on one line. */
export function Timeline({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="timeline"
      className={cn("flex flex-col text-(length:--fs-control)", className)}
      {...props}
    />
  );
}
export function TimelineItem({
  className,
  icon,
  title,
  time,
  tone = "default",
  children,
  ...props
}: Omit<React.ComponentProps<"li">, "title"> & {
  icon?: React.ReactNode;
  title: React.ReactNode;
  time?: string;
  tone?: keyof typeof TONE;
}) {
  return (
    <li
      data-slot="timeline-item"
      className={cn(
        "relative grid grid-cols-[1.75rem_1fr] gap-x-3 pb-4 last:pb-0 not-last:before:absolute not-last:before:top-7 not-last:before:bottom-0 not-last:before:left-[calc(0.875rem-1px)] not-last:before:w-0.5 not-last:before:bg-border",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "flex size-7 items-center justify-center rounded-full border border-(--fill-line) [&_svg]:size-4",
          TONE[tone],
        )}
      >
        {icon ?? <span className="size-2 rounded-full bg-current" />}
      </span>
      <div className="min-w-0 pt-0.5">
        <p className="leading-snug font-semibold">{title}</p>
        {time && (
          <p className="text-(length:--fs-small) text-muted-foreground tabular-nums">{time}</p>
        )}
        {children && <div className="mt-1.5 text-muted-foreground">{children}</div>}
      </div>
    </li>
  );
}
