"use client";
import { mergeProps } from "@base-ui/react/merge-props";
import { IconCopy } from "@tabler/icons-react";
import * as React from "react";
import { Button } from "@/registry/paradise/ui/button";
import { IconButton } from "@/registry/paradise/ui/icon-button";

/**
 * Copies `text`, shows a tick and says so. When the browser refuses, or has no clipboard as on an address without https, it
 * shows a cross and says that too. With words inside it is a button with words, without them only the picture.
 */
export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  failedLabel = "Could not copy",
  rest = 1600,
  onCopy,
  onCopyError,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "state" | "stateLabel" | "loading" | "onCopy"> & {
  /** What goes to the clipboard. A function is asked at the press. */
  text: string | (() => string);
  /** The name of the button when it is only a picture. */
  label?: string;
  copiedLabel?: string;
  failedLabel?: string;
  /** How long the tick or the cross stays, in milliseconds. */
  rest?: number;
  onCopy?: (text: string) => void;
  onCopyError?: (error: unknown) => void;
}) {
  const [state, setState] = React.useState<"idle" | "done" | "error">("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  // Only the last press may say how it went.
  const press = React.useRef(0);
  React.useEffect(
    () => () => {
      press.current++;
      clearTimeout(timer.current);
    },
    [],
  );
  const copy = async () => {
    const mine = ++press.current;
    clearTimeout(timer.current);
    // Emptied first, so that the same words are read again.
    setState("idle");
    let end: "done" | "error" = "done";
    try {
      const value = typeof text === "function" ? text() : text;
      await navigator.clipboard.writeText(value);
      if (mine !== press.current) return;
      onCopy?.(value);
    } catch (error) {
      if (mine !== press.current) return;
      end = "error";
      onCopyError?.(error);
    }
    setState(end);
    timer.current = setTimeout(() => setState("idle"), rest);
  };
  const shared = {
    ...mergeProps<typeof Button>({ onClick: () => void copy() }, props),
    state,
    stateLabel: { done: copiedLabel, error: failedLabel },
    "data-copy": "",
  };
  return (
    <>
      {children === undefined ? (
        <IconButton label={label} {...shared}>
          <IconCopy aria-hidden />
        </IconButton>
      ) : (
        <Button variant="outline" {...shared}>
          <IconCopy aria-hidden />
          {children}
        </Button>
      )}
      <span role="status" className="sr-only">
        {state === "done" ? copiedLabel : state === "error" ? failedLabel : ""}
      </span>
    </>
  );
}
