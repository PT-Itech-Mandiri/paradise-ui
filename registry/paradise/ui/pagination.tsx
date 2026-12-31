"use client";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { cn } from "cn";
import { Glide } from "@/registry/paradise/lib/motion";
import { Button } from "@/registry/paradise/ui/button";
import { SelectField } from "@/registry/paradise/ui/select";

/** First, last, and those beside the current page. Always as many places, so the arrows stay under the mouse. */
export function pageList(page: number, pages: number): (number | "gap-start" | "gap-end")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "gap-end", pages];
  if (page >= pages - 3) return [1, "gap-start", pages - 4, pages - 3, pages - 2, pages - 1, pages];
  return [1, "gap-start", page - 1, page, page + 1, "gap-end", pages];
}
export function Pagination({
  page,
  total,
  size,
  onPageChange,
  onSizeChange,
  sizes = [10, 25, 50],
  noun = "rows",
  className,
}: {
  page: number;
  total: number;
  size: number;
  onPageChange: (page: number) => void;
  onSizeChange?: (size: number) => void;
  sizes?: readonly number[];
  noun?: string;
  className?: string;
}) {
  const pages = Math.max(1, Math.ceil(total / size));
  const from = (page - 1) * size + 1;
  return (
    <div
      data-slot="pagination"
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-(length:--fs-small) text-muted-foreground",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <span aria-live="polite" className="whitespace-nowrap tabular-nums">
          {total
            ? `${from.toLocaleString("en")}–${Math.min(page * size, total).toLocaleString("en")} of ${total.toLocaleString("en")} ${total === 1 ? noun.replace(/s$/, "") : noun}`
            : `No ${noun}`}
        </span>
        {onSizeChange && (
          <SelectField
            size="sm"
            aria-label={`${noun} on a page`}
            className="w-30 max-sm:hidden"
            value={String(size)}
            onValueChange={(v) => onSizeChange(Number(v))}
            options={[...new Set([...sizes, size])]
              .sort((a, b) => a - b)
              .map((s) => ({ value: String(s), label: `${s} / page` }))}
          />
        )}
      </div>
      <nav
        aria-label="Pages"
        className="relative isolate flex items-center gap-1 data-glides:[&_[aria-current=page]]:border-transparent data-glides:[&_[aria-current=page]]:bg-transparent data-glides:[&_[aria-current=page]]:shadow-none"
      >
        <Glide
          to="[aria-current=page]"
          className="rounded-(--r-control) border-(length:--bw-control) border-edge bg-secondary"
        />
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Previous page"
          disabled={page <= 1}
          focusableWhenDisabled
          onClick={() => onPageChange(page - 1)}
        >
          <IconChevronLeft aria-hidden />
        </Button>
        {pageList(page, pages).map((p) =>
          typeof p === "number" ? (
            <Button
              key={p}
              size="sm"
              variant={p === page ? "secondary" : "ghost"}
              aria-label={`Page ${p}`}
              aria-current={p === page ? "page" : undefined}
              onClick={() => onPageChange(p)}
              className={cn(
                "min-w-(--h-sm) px-1.5! tabular-nums",
                p !== page && "max-sm:hidden",
                p === page && "border-edge",
              )}
            >
              {p}
            </Button>
          ) : (
            <span key={p} aria-hidden className="w-(--h-sm) text-center max-sm:hidden">
              …
            </span>
          ),
        )}
        <span className="px-1 sm:hidden">of {pages}</span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Next page"
          disabled={page >= pages}
          focusableWhenDisabled
          onClick={() => onPageChange(page + 1)}
        >
          <IconChevronRight aria-hidden />
        </Button>
      </nav>
    </div>
  );
}
