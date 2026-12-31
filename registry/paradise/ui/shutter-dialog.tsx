"use client";
import { Dialog as Primitive } from "@base-ui/react/dialog";
import { IconX } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { focus, pressSmall } from "@/registry/paradise/lib/look";
import { backdrop } from "@/registry/paradise/ui/dialog";

export const ShutterDialog = Primitive.Root;
export const ShutterDialogTrigger = Primitive.Trigger;
export const ShutterDialogClose = Primitive.Close;

type ShutterTone = "navy" | "red" | "yellow" | "steel";
const HOOD: Record<ShutterTone, { hood: string; shade: string; text: string }> = {
  navy: { hood: "bg-[#22426f]", shade: "shadow-[inset_0_-4px_0_#182d52]", text: "text-white" },
  red: { hood: "bg-[#dc1920]", shade: "shadow-[inset_0_-4px_0_#9b1533]", text: "text-white" },
  yellow: {
    hood: "bg-[#f5c400]",
    shade: "shadow-[inset_0_-4px_0_#bd8f10]",
    text: "text-[#15181e]",
  },
  steel: { hood: "bg-[#8d939d]", shade: "shadow-[inset_0_-4px_0_#6c6a80]", text: "text-white" },
};

/** The door comes out of its hood, and goes back into it quicker. What is written on it comes along. */
const roller =
  "transition-[translate] duration-[calc(var(--m-box)*1.25)] ease-(--ease-glide) in-data-starting-style:-translate-y-(--m-away) in-data-ending-style:-translate-y-(--m-away) in-data-ending-style:duration-[calc(var(--m-out)*1.5)]";
/** A dialog as the rolling door of a warehouse, in the flat colours of the lobby. */
export function ShutterDialogContent({
  className,
  children,
  bay = "BAY 04",
  tone = "navy",
  closeLabel = "Close shutter",
  showClose = true,
  ...props
}: Primitive.Popup.Props & {
  /** Small stencil label printed on the overhead shutter hood. */
  bay?: string;
  tone?: ShutterTone;
  closeLabel?: string;
  showClose?: boolean;
}) {
  const h = HOOD[tone];
  return (
    <Primitive.Portal>
      <Primitive.Backdrop className={backdrop} />
      <Primitive.Popup
        data-slot="shutter-dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2.5rem)] w-[calc(100%-2rem)] max-w-lg -translate-1/2 flex-col outline-none",
          "data-ending-style:pointer-events-none transition-opacity duration-(--m-out) data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:delay-[calc(var(--m-out)*0.8*var(--m-stay))]",
          className,
        )}
        {...props}
      >
        {/* Overhead steel shutter housing box */}
        <div
          className={cn(
            "relative z-2 flex items-center justify-between gap-3 rounded-t-[16px] px-5 py-3 shadow-[0_6px_0_rgb(44_30_82/0.22)]",
            h.hood,
            h.shade,
            h.text,
          )}
        >
          <div className="flex items-center gap-2.5">
            <Bolt />
            <span className="rounded-[6px] bg-black/20 px-2 py-0.5 font-mono text-[11px] font-extrabold tracking-wider uppercase">
              {bay}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            {/* Caution stripe accent bar */}
            <span
              aria-hidden
              className="hidden h-3 w-14 rounded-full sm:block"
              style={{
                background: "repeating-linear-gradient(-45deg, #f5c400 0 6px, #15181e 6px 12px)",
              }}
            />
            {showClose && (
              <Primitive.Close
                aria-label={closeLabel}
                className={cn(
                  "inline-flex size-8 cursor-pointer items-center justify-center rounded-[8px] bg-black/20 text-current hover:bg-black/35 focus-visible:outline-current",
                  focus,
                  pressSmall,
                )}
              >
                <IconX className="size-4.5" aria-hidden />
              </Primitive.Close>
            )}
            <Bolt />
          </div>
        </div>

        {/* What is above the edge of the hood is still rolled up in it. The clip leaves room for the shadow. */}
        <div className="flex min-h-0 flex-1 flex-col [clip-path:inset(0_-3rem_-4rem)]">
          <div className={cn("flex min-h-0 flex-1 flex-col", roller)}>
            <div className="relative mx-2 flex min-h-0 flex-1 overflow-hidden border-x-[6px] border-[#8b909a] bg-[#fbf6ec] text-[#15181e] shadow-[0_14px_34px_rgb(28_20_56/0.3)] dark:border-[#4b5160] dark:bg-[#222834] dark:text-[#f7f3ea]">
              {/* Corrugated top slats */}
              <div className="flex min-h-0 flex-1 flex-col">
                <div
                  aria-hidden
                  className="h-5 w-full shrink-0 border-b-2 border-[#c7c0b2] bg-[#e7e1d4] dark:border-[#343b49] dark:bg-[#2c3342]"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(180deg, transparent 0 4px, rgb(44 30 82 / 0.14) 4px 6px)",
                  }}
                />
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
              </div>
            </div>

            {/* The heavy rail at its foot, with the handle. */}
            <div
              aria-hidden
              className="relative z-2 mx-1 flex h-6 items-center justify-center rounded-b-[12px] bg-[#9aa0a8] shadow-[inset_0_-4px_0_#76748b,0_6px_14px_rgb(44_30_82/0.25)]"
            >
              <span className="h-2.5 w-16 rounded-full bg-[#3a3452]" />
            </div>
          </div>
        </div>
      </Primitive.Popup>
    </Primitive.Portal>
  );
}

const Bolt = () => (
  <span
    aria-hidden
    className="inline-flex size-3 items-center justify-center rounded-full bg-[#d6d9de] shadow-[0_1px_0_rgb(20_16_38/0.4)]"
  >
    <span className="h-[1.5px] w-2 -rotate-45 bg-[#6d6a86]" />
  </span>
);

export function ShutterDialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="shutter-dialog-header"
      className={cn("flex flex-col gap-1 px-6 pt-5 pb-2", className)}
      {...props}
    />
  );
}

export function ShutterDialogTitle({ className, ...props }: Primitive.Title.Props) {
  return (
    <Primitive.Title
      data-slot="shutter-dialog-title"
      className={cn("font-heading text-xl font-extrabold tracking-tight", className)}
      {...props}
    />
  );
}

export function ShutterDialogDescription({ className, ...props }: Primitive.Description.Props) {
  return (
    <Primitive.Description
      data-slot="shutter-dialog-description"
      className={cn("text-sm leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  );
}

export function ShutterDialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="shutter-dialog-body" className={cn("px-6 py-3", className)} {...props} />;
}

export function ShutterDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="shutter-dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2.5 px-6 pt-3 pb-5 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}
