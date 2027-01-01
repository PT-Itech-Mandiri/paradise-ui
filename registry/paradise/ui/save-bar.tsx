"use client";
import { IconAlertTriangle, IconCheck } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { Presence } from "@/registry/paradise/lib/motion";
import { Button } from "@/registry/paradise/ui/button";

export type SaveState = "clean" | "unsaved" | "saving" | "saved" | "failed";

const SAID: Record<SaveState, string> = {
  clean: "",
  unsaved: "You have unsaved changes",
  saving: "Saving",
  saved: "Saved",
  failed: "Could not save. Your changes are still here",
};
/**
 * Stays at the foot of the page while there is something to save, and says how saving went. `clean` takes it away. The app
 * holds the state; after `saved` it goes back to `clean` when it likes.
 */
export function SaveBar({
  state,
  onSave,
  onDiscard,
  messages,
  saveLabel = "Save",
  retryLabel = "Try again",
  discardLabel = "Discard",
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  state: SaveState;
  onSave: () => void;
  /** Without it there is no button to throw the changes away. */
  onDiscard?: () => void;
  /** Other words for a state, such as why it failed. */
  messages?: Partial<Record<SaveState, string>>;
  saveLabel?: string;
  retryLabel?: string;
  discardLabel?: string;
}) {
  const said = messages?.[state] ?? SAID[state];
  const busy = state === "saving" || state === "saved";
  return (
    <div
      data-slot="save-bar"
      data-state={state}
      className={cn("sticky bottom-0 z-20 w-full min-w-0", className)}
      {...props}
    >
      <Presence>
        {state !== "clean" && (
          <div
            key="bar"
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-(--r-box) border border-edge bg-card p-3 text-(length:--fs-control) text-card-foreground shadow-(--sh-pop)"
          >
            <p
              aria-hidden
              className={cn(
                "m-0 flex min-w-0 flex-[1_1_14rem] items-center gap-2 font-semibold [&_svg]:size-4.5 [&_svg]:shrink-0",
                state === "failed" && "text-destructive",
                state === "saved" && "text-success",
              )}
            >
              {state === "failed" && <IconAlertTriangle />}
              {state === "saved" && <IconCheck />}
              <span className="min-w-0">{said}</span>
            </p>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              {onDiscard && (
                <Button variant="ghost" disabled={busy} onClick={onDiscard}>
                  {discardLabel}
                </Button>
              )}
              <Button
                state={state === "saving" ? "loading" : state === "saved" ? "done" : "idle"}
                stateLabel={{ done: messages?.saved ?? SAID.saved, error: SAID.failed }}
                onClick={state === "saved" ? undefined : onSave}
              >
                {state === "failed" ? retryLabel : saveLabel}
              </Button>
            </div>
          </div>
        )}
      </Presence>
      {/* Always in the page, or the first words would not be read. */}
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  );
}
