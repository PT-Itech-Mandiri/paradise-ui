"use client";
import { Collapsible } from "@base-ui/react/collapsible";
import { IconCheck, IconChevronDown, IconRefresh, IconX } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { room } from "@/registry/paradise/lib/look";
import { Presence } from "@/registry/paradise/lib/motion";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { Progress } from "@/registry/paradise/ui/progress";

export type Job = {
  id: string;
  name: string;
  status: "queued" | "running" | "done" | "error";
  /** 0 to 100. Leave it out when nobody knows. */
  progress?: number | null;
  /** A few words under the name, such as the size. */
  note?: string;
  error?: string;
};
export function summary(jobs: readonly Job[]) {
  const count = (status: Job["status"]) => jobs.filter((j) => j.status === status).length;
  const open = count("running") + count("queued");
  const failed = count("error");
  return [
    open ? `${open} in progress` : "",
    failed ? `${failed} failed` : "",
    count("done") ? `${count("done")} done` : "",
  ]
    .filter(Boolean)
    .join(", ");
}

/** A bar only ever goes forward. When a job starts again from less, it is a new bar and not the old one running back. */
function Forward({ label, value }: { label: string; value: number | null }) {
  const [seen, setSeen] = React.useState({ value, run: 0 });
  if (seen.value !== value)
    setSeen({
      value,
      run: value !== null && seen.value !== null && value < seen.value ? seen.run + 1 : seen.run,
    });
  return <Progress key={seen.run} label={label} value={value} showValue={value !== null} />;
}

/** Uploads and other jobs that run on while someone does something else. It folds down to one line. */
export function UploadDock({
  jobs,
  title = "Uploads",
  onCancel,
  onRetry,
  onRemove,
  open,
  defaultOpen = true,
  onOpenChange,
  className,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & {
  jobs: readonly Job[];
  title?: string;
  /** Stops a job that waits or runs. */
  onCancel?: (job: Job) => void;
  onRetry?: (job: Job) => void;
  /** Takes a finished or failed job out of the list. */
  onRemove?: (job: Job) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  return (
    <section
      data-slot="upload-dock"
      aria-label={title}
      className={cn(
        "w-full max-w-sm min-w-0 overflow-hidden rounded-(--r-pop) border-(length:--bw-pop) border-solid border-edge bg-popover text-popover-foreground shadow-(--sh-pop)",
        className,
      )}
      {...props}
    >
      <Collapsible.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={(to) => onOpenChange?.(to)}
      >
        <div className="flex items-center gap-2 py-1.5 pr-1.5 pl-3">
          <div className="min-w-0 flex-1 leading-snug">
            <p className="truncate text-(length:--fs-control) font-semibold">{title}</p>
            <p role="status" className="truncate text-(length:--fs-small) text-muted-foreground">
              {summary(jobs) || "Nothing to do"}
            </p>
          </div>
          <Collapsible.Trigger
            render={<IconButton label={`Show ${title}`} size="icon-sm" className="group/dock" />}
          >
            <IconChevronDown
              aria-hidden
              className="transition-[rotate] duration-(--m-glide) ease-(--ease-glide) group-data-panel-open/dock:rotate-180"
            />
          </Collapsible.Trigger>
        </div>
        <Collapsible.Panel className={cn(room, "h-(--collapsible-panel-height)")}>
          <div className="flex max-h-72 flex-col overflow-y-auto">
            <Presence>
              {jobs.map((job) => (
                <div
                  key={job.id}
                  role="group"
                  aria-label={job.name}
                  data-status={job.status}
                  className="flex items-center gap-2 border-t border-border py-2 pr-1.5 pl-3"
                >
                  <div className="min-w-0 flex-1">
                    {job.status === "running" ? (
                      <Forward label={job.name} value={job.progress ?? null} />
                    ) : (
                      <p className="text-(length:--fs-small) font-medium wrap-anywhere">
                        {job.name}
                      </p>
                    )}
                    <p
                      className={cn(
                        "flex items-center gap-1 text-(length:--fs-small) wrap-anywhere",
                        job.status === "error" ? "text-destructive" : "text-muted-foreground",
                      )}
                    >
                      {job.status === "done" && (
                        <IconCheck aria-hidden className="size-4 shrink-0 text-success" />
                      )}
                      {job.status === "error"
                        ? (job.error ?? "Failed")
                        : job.status === "done"
                          ? "Done"
                          : job.status === "queued"
                            ? "Waiting"
                            : job.note}
                    </p>
                  </div>
                  {job.status === "error" && onRetry && (
                    <IconButton
                      label={`Retry ${job.name}`}
                      size="icon-sm"
                      onClick={() => onRetry(job)}
                    >
                      <IconRefresh aria-hidden />
                    </IconButton>
                  )}
                  {(job.status === "running" || job.status === "queued") && onCancel && (
                    <IconButton
                      label={`Cancel ${job.name}`}
                      size="icon-sm"
                      onClick={() => onCancel(job)}
                    >
                      <IconX aria-hidden />
                    </IconButton>
                  )}
                  {(job.status === "done" || job.status === "error") && onRemove && (
                    <IconButton
                      label={`Remove ${job.name}`}
                      size="icon-sm"
                      onClick={() => onRemove(job)}
                      className="text-muted-foreground"
                    >
                      <IconX aria-hidden />
                    </IconButton>
                  )}
                </div>
              ))}
            </Presence>
          </div>
        </Collapsible.Panel>
      </Collapsible.Root>
    </section>
  );
}
