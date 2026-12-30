import { IconCheck } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";

/** Where someone is in a task with a fixed order. */
export function Stepper({
  steps,
  current,
  onStep,
  className,
  ...props
}: Omit<React.ComponentProps<"ol">, "children"> & {
  steps: readonly { label: string; note?: string }[];
  /** Counted from 0. As many as there are steps means all are done. */
  current: number;
  /** Lets people go back to a step that is done. */
  onStep?: (at: number) => void;
}) {
  return (
    <ol data-slot="stepper" className={cn("flex w-full items-start", className)} {...props}>
      {steps.map((s, i) => {
        const done = i < current;
        const now = i === current;
        const face = (
          <>
            <span
              className={cn(
                "flex size-[calc(var(--h-sm)*0.92)] shrink-0 items-center justify-center rounded-[max(var(--r-control),var(--r-check))] border-2 text-(length:--fs-small) font-bold tabular-nums [&_svg]:size-4",
                done && "border-primary bg-primary text-primary-foreground",
                now && "border-link bg-card text-link",
                !done && !now && "border-input bg-card text-muted-foreground",
              )}
            >
              {done ? <IconCheck aria-hidden stroke={3} /> : i + 1}
            </span>
            <span className={cn("flex min-w-0 flex-col leading-tight", !now && "max-sm:sr-only")}>
              <span
                className={cn(
                  "truncate text-(length:--fs-control) font-semibold",
                  !now && !done && "text-muted-foreground",
                )}
              >
                {s.label}
                {done && <span className="sr-only"> (done)</span>}
              </span>
              {s.note && (
                <span className="text-(length:--fs-small) text-muted-foreground">{s.note}</span>
              )}
            </span>
          </>
        );
        const look = "flex min-w-0 items-center gap-2.5 rounded-(--r-item) text-left";
        return (
          <li
            key={s.label}
            aria-current={now ? "step" : undefined}
            className="flex min-w-0 items-center not-last:flex-1"
          >
            {done && onStep ? (
              <button
                type="button"
                onClick={() => onStep(i)}
                className={cn(
                  look,
                  "cursor-pointer outline-ring hover:text-link focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:min-h-11",
                )}
              >
                {face}
              </button>
            ) : (
              <span className={look}>{face}</span>
            )}
            {i < steps.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  "mx-3 h-0.5 min-w-4 flex-1 rounded-full",
                  done ? "bg-primary" : "bg-border",
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
