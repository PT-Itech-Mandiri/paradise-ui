"use client";
import { mergeProps } from "@base-ui/react/merge-props";
import { IconPaperclip, IconSend2 } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";
import { useValue } from "@/registry/paradise/lib/drag";
import { Presence } from "@/registry/paradise/lib/motion";
import { Button } from "@/registry/paradise/ui/button";
import { FileItem } from "@/registry/paradise/ui/file-item";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { Textarea } from "@/registry/paradise/ui/textarea";

export type Message = { text: string; files: File[] };
const ids = new WeakMap<File, number>();
let last = 0;
const idOf = (file: File) => ids.get(file) ?? (ids.set(file, ++last), last);

/**
 * A box for a message. Enter sends and Shift with Enter starts a line; while a word is still being put together, as in
 * Japanese or Chinese, Enter belongs to that. When `onSend` gives a promise the box waits for it, and keeps everything if it fails.
 */
export function ChatComposer({
  onSend,
  value,
  defaultValue = "",
  onValueChange,
  files,
  defaultFiles = [],
  onFilesChange,
  label = "Message",
  placeholder = "Write a message",
  accept,
  attach = true,
  actions,
  disabled = false,
  textareaProps,
  className,
  ...props
}: Omit<React.ComponentProps<"form">, "onSubmit" | "defaultValue" | "children"> & {
  onSend: (message: Message) => unknown;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  files?: File[];
  defaultFiles?: File[];
  onFilesChange?: (files: File[]) => void;
  label?: string;
  placeholder?: string;
  accept?: string;
  /** The key that adds files. */
  attach?: boolean;
  /** More keys, beside it. */
  actions?: React.ReactNode;
  disabled?: boolean;
  textareaProps?: Omit<React.ComponentProps<"textarea">, "ref" | "value">;
}) {
  const [text, setText, textNow] = useValue(value, defaultValue, onValueChange);
  const [held, setHeld, heldNow] = useValue(files, defaultFiles, onFilesChange);
  const [sending, setSending] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const busy = React.useRef(false);
  const box = React.useRef<HTMLTextAreaElement>(null);
  const picker = React.useRef<HTMLInputElement>(null);
  const empty = !text.trim() && !held.length;

  // Where the browser cannot size a field by what is in it, the height is set from here.
  React.useLayoutEffect(() => {
    const el = box.current;
    if (!el || globalThis.CSS?.supports?.("field-sizing", "content")) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
  }, [text]);

  const send = async () => {
    const message = { text: textNow.current.trim(), files: heldNow.current };
    if (busy.current || disabled || (!message.text && !message.files.length)) return;
    busy.current = true;
    setFailed(false);
    try {
      const work = onSend(message);
      if (work instanceof Promise) {
        setSending(true);
        await work;
      }
      setText("");
      setHeld([]);
      box.current?.focus();
    } catch {
      setFailed(true);
    } finally {
      busy.current = false;
      setSending(false);
    }
  };

  return (
    <form
      data-slot="chat-composer"
      aria-label={label}
      className={cn("flex w-full min-w-0 flex-col gap-2", className)}
      onSubmit={(e) => {
        e.preventDefault();
        void send();
      }}
      {...props}
    >
      {held.length > 0 && (
        <div role="group" aria-label="Attachments" className="flex flex-col gap-1.5">
          <Presence>
            {held.map((file) => (
              <FileItem
                key={idOf(file)}
                name={file.name}
                size={file.size}
                onRemove={
                  sending ? undefined : () => setHeld(heldNow.current.filter((f) => f !== file))
                }
              />
            ))}
          </Presence>
        </div>
      )}
      <Textarea
        {...mergeProps<"textarea">(
          {
            ref: box,
            "aria-label": label,
            placeholder,
            rows: 1,
            value: text,
            disabled,
            readOnly: sending,
            className: "min-h-(--h-md) resize-none",
            onChange: (e) => {
              setText(e.target.value);
              setFailed(false);
            },
            onKeyDown: (e) => {
              // 229 is what some browsers say for the Enter that ends a word being put together.
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing || e.keyCode === 229)
                return;
              if (e.defaultPrevented) return;
              e.preventDefault();
              void send();
            },
          },
          textareaProps ?? {},
        )}
      />
      <div className="flex items-center gap-2">
        {attach && (
          <>
            <input
              ref={picker}
              type="file"
              multiple
              accept={accept}
              hidden
              aria-label="Files"
              onChange={(e) => {
                const more = [...(e.target.files ?? [])];
                if (more.length) setHeld([...heldNow.current, ...more]);
                // The same file can be chosen again.
                e.target.value = "";
              }}
            />
            <IconButton
              label="Attach files"
              disabled={disabled || sending}
              onClick={() => picker.current?.click()}
              className="text-muted-foreground"
            >
              <IconPaperclip aria-hidden />
            </IconButton>
          </>
        )}
        {actions}
        <p
          role="status"
          className="min-w-0 flex-1 text-right text-(length:--fs-small) text-destructive"
        >
          {failed && "Not sent. Try again."}
        </p>
        <Button type="submit" disabled={disabled || empty} loading={sending}>
          <IconSend2 aria-hidden />
          Send
        </Button>
      </div>
    </form>
  );
}
