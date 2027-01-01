import * as DocumentPicker from "expo-document-picker";
import * as React from "react";
import { Platform, type StyleProp, Text, type TextInput, View, type ViewStyle } from "react-native";
import { useKept } from "@/registry/paradise/lib/children";
import { IconPaperclip, IconSend2 } from "@/registry/paradise/lib/icons";
import { letters, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { FileItem } from "@/registry/paradise/ui/file-item";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import type { InputProps } from "@/registry/paradise/ui/input";
import { Textarea } from "@/registry/paradise/ui/textarea";

/** A file that was chosen: its name and where it lies. */
export type Attachment = { name: string; uri: string; size?: number; mimeType?: string };
export type Message = { text: string; files: Attachment[] };
type Key = {
  key: string;
  shiftKey?: boolean;
  isComposing?: boolean;
  keyCode?: number;
};

/**
 * A box for a message. In a browser Enter sends and Shift with Enter starts a line; while a word is still being put together,
 * as in Japanese or Chinese, Enter belongs to that. On a phone Return starts a line and the button sends. When `onSend` gives
 * a promise the box waits for it, and keeps everything if it fails.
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
  style,
}: {
  onSend: (message: Message) => unknown;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  files?: Attachment[];
  defaultFiles?: Attachment[];
  onFilesChange?: (files: Attachment[]) => void;
  label?: string;
  placeholder?: string;
  /** Kinds of files, such as `image/*,application/pdf`. */
  accept?: string;
  /** The key that adds files. */
  attach?: boolean;
  /** More keys, beside it. */
  actions?: React.ReactNode;
  disabled?: boolean;
  textareaProps?: Omit<InputProps, "ref" | "value" | "multiline">;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [text, setText] = useKept(value, defaultValue, onValueChange);
  const [held, setHeld] = useKept(files, defaultFiles, onFilesChange);
  const [sending, setSending] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  // What is there now, also between a key and the next drawing.
  const now = React.useRef({ text, held });
  now.current = { text, held };
  const busy = React.useRef(false);
  const box = React.useRef<React.ComponentRef<typeof TextInput>>(null);
  const empty = !text.trim() && !held.length;

  const write = (next: string) => {
    now.current.text = next;
    setText(next);
    setFailed(false);
  };
  const keep = (next: Attachment[]) => {
    now.current.held = next;
    setHeld(next);
  };
  const pick = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      multiple: true,
      type: accept ? accept.split(",").map((a) => a.trim()) : "*/*",
    });
    if (result.canceled) return;
    keep([
      ...now.current.held,
      ...result.assets.map(({ name, uri, size, mimeType }) => ({ name, uri, size, mimeType })),
    ]);
  };
  const send = async () => {
    const message = { text: now.current.text.trim(), files: now.current.held };
    if (busy.current || disabled || (!message.text && !message.files.length)) return;
    busy.current = true;
    setFailed(false);
    try {
      const work = onSend(message);
      if (work instanceof Promise) {
        setSending(true);
        await work;
      }
      write("");
      keep([]);
      box.current?.focus();
    } catch {
      setFailed(true);
    } finally {
      busy.current = false;
      setSending(false);
    }
  };

  const height = Math.max(t.size.hMd, TOUCH);
  return (
    <View
      accessibilityLabel={label}
      {...web({ role: "form" })}
      style={[{ alignSelf: "stretch", minWidth: 0, gap: 8 }, style]}
    >
      {held.length > 0 && (
        <View role="group" accessibilityLabel="Attachments" style={{ gap: 6 }}>
          {held.map((file, i) => (
            <FileItem
              // oxlint-disable-next-line react/no-array-index-key
              key={`${file.uri} ${i}`}
              name={file.name}
              size={file.size}
              onRemove={
                sending ? undefined : () => keep(now.current.held.filter((f) => f !== file))
              }
            />
          ))}
        </View>
      )}
      <Textarea
        ref={box}
        accessibilityLabel={label}
        placeholder={placeholder}
        rows={1}
        value={text}
        disabled={disabled}
        readOnly={sending}
        style={{ minHeight: height }}
        textStyle={{ minHeight: height - 4 }}
        onChangeText={write}
        {...textareaProps}
        onKeyPress={(e) => {
          textareaProps?.onKeyPress?.(e);
          if (Platform.OS !== "web") return;
          const key = e.nativeEvent as unknown as Key;
          // 229 is what some browsers say for the Enter that ends a word being put together.
          if (key.key !== "Enter" || key.shiftKey || key.isComposing || key.keyCode === 229) return;
          if ((e as unknown as { defaultPrevented?: boolean }).defaultPrevented) return;
          e.preventDefault();
          void send();
        }}
      />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        {attach && (
          <IconButton
            label="Attach files"
            disabled={disabled || sending}
            onPress={() => void pick()}
          >
            <IconPaperclip color={t.colors.mutedForeground} />
          </IconButton>
        )}
        {actions}
        <Text
          role="status"
          aria-live="polite"
          style={[
            letters(t, { size: t.size.fsSmall, ink: "destructive" }),
            { flex: 1, textAlign: t.rtl && Platform.OS === "web" ? "left" : "right" },
          ]}
        >
          {failed ? "Not sent. Try again." : ""}
        </Text>
        <Button disabled={disabled || empty} loading={sending} onPress={() => void send()}>
          <IconSend2 />
          Send
        </Button>
      </View>
    </View>
  );
}
