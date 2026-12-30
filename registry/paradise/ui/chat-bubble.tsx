import { IconCheck, IconChecks } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { Avatar } from "@/registry/paradise/ui/avatar";

/** One message. `mine` is on the right in the lead colour. `first` starts a run of the same person and shows who. */
export function ChatBubble({
  mine = false,
  first = true,
  name,
  time,
  state,
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  mine?: boolean;
  first?: boolean;
  name: string;
  time: string;
  state?: "sent" | "read";
}) {
  const Tick = state === "read" ? IconChecks : IconCheck;
  return (
    <div
      data-slot="chat-bubble"
      className={cn(
        "flex max-w-[min(36rem,86%)] items-end gap-2.5 text-(length:--fs-control)",
        mine && "ml-auto flex-row-reverse",
        first ? "mt-3" : "mt-1",
        className,
      )}
      {...props}
    >
      {!mine &&
        (first ? (
          <Avatar name={name} size="sm" className="self-start" />
        ) : (
          <span className="w-7 shrink-0" />
        ))}
      <div className="min-w-0">
        {first && !mine && (
          <p className="mb-1 text-(length:--fs-small) font-semibold text-muted-foreground">
            {name}
          </p>
        )}
        <div
          className={cn(
            "w-fit max-w-full rounded-[min(calc(var(--r-control)*1.35),18px)] border-(length:--bw-control) border-(--fill-line) px-3.5 py-2 leading-relaxed wrap-break-word",
            mine ? "ml-auto bg-primary text-primary-foreground" : "bg-muted text-foreground",
            first && (mine ? "rounded-tr-[3px]" : "rounded-tl-[3px]"),
          )}
        >
          {children}
        </div>
        <p
          className={cn(
            "mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground tabular-nums",
            mine && "justify-end",
          )}
        >
          {time}
          {state && (
            <>
              <Tick aria-hidden className={cn("size-3.5", state === "read" && "text-info")} />
              <span className="sr-only">{state}</span>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
/** Someone is writing. */
export function ChatTyping({ name }: { name: string }) {
  return (
    <div data-slot="chat-typing" role="status" className="mt-3 flex items-center gap-2.5">
      <Avatar name={name} size="sm" />
      <span className="flex h-8 items-center gap-1 rounded-(--r-control) bg-muted px-3">
        <span className="sr-only">{name} is writing</span>
        {[0, 160, 320].map((d) => (
          <span
            key={d}
            aria-hidden
            style={{ animationDelay: `${d}ms` }}
            className="size-1.5 animate-pulse rounded-full bg-muted-foreground motion-reduce:animate-none"
          />
        ))}
      </span>
    </div>
  );
}
