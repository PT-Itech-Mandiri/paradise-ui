import {
  IconFile,
  IconFileSpreadsheet,
  IconFileText,
  IconFileTypePdf,
  IconFileZip,
  IconPhoto,
  IconX,
} from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { Button } from "@/registry/paradise/ui/button";

const KIND: [RegExp, typeof IconFile, string][] = [
  [/\.pdf$/i, IconFileTypePdf, "text-destructive"],
  [/\.(xlsx?|csv)$/i, IconFileSpreadsheet, "text-success"],
  [/\.(png|jpe?g|webp|gif|svg)$/i, IconPhoto, "text-info"],
  [/\.(zip|rar|7z)$/i, IconFileZip, "text-warning"],
  [/\.(docx?|txt|md)$/i, IconFileText, "text-info"],
];
export const fileSize = (bytes: number) =>
  bytes < 1000
    ? `${bytes} B`
    : bytes < 1e6
      ? `${Math.round(bytes / 1000)} KB`
      : `${(bytes / 1e6).toFixed(1)} MB`;
/** A file with its kind, size and how far it is. `progress` below 100 shows a line. */
export function FileItem({
  name,
  size,
  note,
  progress,
  error,
  onRemove,
  href,
  action,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  name: string;
  size?: number;
  note?: string;
  progress?: number;
  error?: string;
  onRemove?: () => void;
  href?: string;
  action?: React.ReactNode;
}) {
  const [, Icon, tone] = KIND.find(([test]) => test.test(name)) ?? [
    null,
    IconFile,
    "text-muted-foreground",
  ];
  const under =
    error ?? [size === undefined ? "" : fileSize(size), note].filter(Boolean).join(" · ");
  const busy = progress !== undefined && progress < 100 && !error;
  return (
    <div
      data-slot="file-item"
      className={cn(
        "relative flex min-w-0 items-center gap-3 overflow-hidden rounded-(--r-field) border border-edge bg-card px-3 py-2 text-(length:--fs-control)",
        error && "border-destructive",
        className,
      )}
      {...props}
    >
      <Icon aria-hidden stroke={1.6} className={cn("size-7 shrink-0", tone)} />
      <div className="min-w-0 flex-1 leading-snug">
        {href ? (
          <a
            href={href}
            download
            className="block truncate rounded-[2px] font-semibold outline-ring hover:underline focus-visible:outline-2"
          >
            {name}
          </a>
        ) : (
          <p className="truncate font-semibold">{name}</p>
        )}
        <p
          className={cn(
            "truncate text-(length:--fs-small)",
            error ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {busy ? `${progress}% of ${size === undefined ? "file" : fileSize(size)}` : under}
        </p>
      </div>
      {action}
      {onRemove && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Remove ${name}`}
          onClick={onRemove}
          className="-mr-1 text-muted-foreground"
        >
          <IconX aria-hidden />
        </Button>
      )}
      {busy && (
        <span
          role="progressbar"
          aria-label={`Uploading ${name}`}
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden bg-muted"
        >
          <span
            style={{ scale: `${progress / 100} 1` }}
            className="block h-full origin-left bg-primary transition-[scale] duration-200"
          />
        </span>
      )}
    </div>
  );
}
