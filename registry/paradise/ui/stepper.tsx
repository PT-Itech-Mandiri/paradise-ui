import { IconCheck } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { Turn } from "@/registry/paradise/lib/motion";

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
                "flex size-[calc(var(--h-sm)*0.92)] shrink-0 items-center justify-center rounded-[max(var(--r-control),var(--r-check))] border-2 text-(length:--fs-small) font-bold tabular-nums transition-colors duration-(--m-fast) [&_svg]:size-4",
                done && "border-primary bg-primary text-primary-foreground",
                now && "border-link bg-card text-link",
                !done && !now && "border-input bg-card text-muted-foreground",
              )}
            >
              <Turn on={done} way="pop" className="flex">
                {done ? <IconCheck aria-hidden stroke={3} /> : i + 1}
              </Turn>
            </span>
            <span
              className={cn(
                "flex min-w-0 flex-col pt-[calc((var(--h-sm)*0.92-1.25*var(--fs-control))/2)] leading-tight",
                !now && "max-sm:sr-only",
              )}
            >
              <span
                className={cn(
                  "line-clamp-2 text-(length:--fs-control) font-semibold hyphens-auto wrap-break-word transition-colors duration-(--m-fast)",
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
        const look = "flex min-w-0 items-start gap-2.5 rounded-(--r-item) text-left";
        return (
          <li
            key={s.label}
            aria-current={now ? "step" : undefined}
            className={cn(
              "flex min-w-0 items-start not-last:flex-1",
              now ? "max-sm:not-last:grow-4" : "max-sm:min-w-fit",
            )}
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
                className="mx-3 max-sm:mx-2 mt-[calc(var(--h-sm)*0.46-1px)] h-0.5 min-w-4 flex-1 overflow-hidden rounded-full bg-border"
              >
                <span
                  className={cn(
                    "block h-full origin-left bg-primary transition-[scale] duration-(--m-glide) ease-(--ease-glide)",
                    !done && "scale-x-0",
                  )}
                />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
