"use client";
import { IconCopy, IconTextWrap } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { useWork } from "@/registry/paradise/hooks/use-work";
import { focus } from "@/registry/paradise/lib/look";
import { useValue } from "@/registry/paradise/lib/drag";
import { IconButton } from "@/registry/paradise/ui/icon-button";

export type LineTone = "error" | "warning" | "success";
const TONE: Record<LineTone, string> = {
  error: "bg-destructive-soft",
  warning: "bg-warning-soft",
  success: "bg-success-soft",
};

/** The lines of a text, without the empty one after a last line break. */
export const linesOf = (text: string) => text.replace(/\r?\n$/, "").split(/\r?\n/);

/**
 * Code or a log, line by line. The numbers are not selected or copied with it. Long lines scroll, or break with the wrap key.
 * Give it a `max-h-*` in `className` and it scrolls in both ways.
 */
export function CodeBlock({
  code,
  label,
  lineNumbers = true,
  start = 1,
  lineTone,
  wrap,
  defaultWrap = false,
  onWrapChange,
  actions,
  className,
  ...props
}: Omit<React.ComponentProps<"figure">, "children"> & {
  code: string;
  /** The name of the file or of the log. */
  label: string;
  lineNumbers?: boolean;
  /** The number of the first line. */
  start?: number;
  lineTone?: (line: string, number: number) => LineTone | undefined;
  wrap?: boolean;
  defaultWrap?: boolean;
  onWrapChange?: (wrap: boolean) => void;
  /** More keys, before wrap and copy. */
  actions?: React.ReactNode;
}) {
  const [wrapped, setWrapped] = useValue(wrap, defaultWrap, onWrapChange);
  const copy = useWork(async () => navigator.clipboard.writeText(code));
  const lines = linesOf(code);
  const digits = String(start + lines.length - 1).length;
  return (
    <figure
      data-slot="code-block"
      className={cn(
        "m-0 flex min-w-0 flex-col overflow-hidden rounded-(--r-field) border border-edge bg-card text-card-foreground",
        className,
      )}
      {...props}
    >
      <figcaption className="flex items-center gap-1 border-b border-border py-1 pr-1.5 pl-3 text-(length:--fs-small) font-semibold">
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {actions}
        <IconButton
          label="Wrap long lines"
          size="icon-sm"
          aria-pressed={wrapped}
          onClick={() => setWrapped(!wrapped)}
          className="text-muted-foreground aria-pressed:bg-accent aria-pressed:text-link"
        >
          <IconTextWrap aria-hidden />
        </IconButton>
        <IconButton
          label="Copy"
          size="icon-sm"
          state={copy.state}
          stateLabel={{ done: "Copied", error: "Could not copy" }}
          onClick={() => void copy.run()}
          className="text-muted-foreground"
        >
          <IconCopy aria-hidden />
        </IconButton>
      </figcaption>
      <div
        role="region"
        aria-label={label}
        tabIndex={0}
        className={cn("min-h-0 overflow-auto", focus, "focus-visible:-outline-offset-2")}
      >
        <pre
          className={cn(
            "m-0 py-2 font-mono text-(length:--fs-small) leading-relaxed [tab-size:2]",
            !wrapped && "w-max min-w-full",
          )}
        >
          <code>
            {lines.map((line, i) => {
              const tone = lineTone?.(line, start + i);
              return (
                // oxlint-disable-next-line react/no-array-index-key
                <span key={i} data-tone={tone} className={cn("flex", tone && TONE[tone])}>
                  {lineNumbers && (
                    <span
                      aria-hidden
                      data-number=""
                      style={{ width: `calc(${digits}ch + 1.5rem)` }}
                      className={cn(
                        "sticky left-0 shrink-0 pr-3 text-right text-muted-foreground tabular-nums select-none",
                        tone ? TONE[tone] : "bg-card",
                      )}
                    >
                      {start + i}
                    </span>
                  )}
                  <span
                    className={cn(
                      "min-w-0 flex-1 pr-3",
                      !lineNumbers && "pl-3",
                      wrapped ? "whitespace-pre-wrap wrap-anywhere" : "whitespace-pre",
                    )}
                  >
                    {line || "\n"}
                  </span>
                </span>
              );
            })}
          </code>
        </pre>
      </div>
    </figure>
  );
}
