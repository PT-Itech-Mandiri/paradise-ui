import * as Clipboard from "expo-clipboard";
import * as React from "react";
import { AccessibilityInfo, Platform, Text, View } from "react-native";
import { feel } from "@/registry/paradise/lib/feel";
import { IconCheck, IconCopy, IconX } from "@/registry/paradise/lib/icons";
import { useTheme } from "@/registry/paradise/lib/theme";
import { Button, type ButtonProps } from "@/registry/paradise/ui/button";
import { IconButton } from "@/registry/paradise/ui/icon-button";

/**
 * Copies `text`, shows a tick and says so. When the clipboard refuses, as a browser does on an address without https, it shows a
 * cross and says that too. With words inside it is a button with words, without them only the picture.
 */
export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  failedLabel = "Could not copy",
  rest = 1600,
  onCopy,
  onCopyError,
  onPress,
  children,
  ...props
}: Omit<ButtonProps, "loading" | "onCopy"> & {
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
  const t = useTheme();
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
      if (!(await Clipboard.setStringAsync(value))) throw new Error("The clipboard refused");
      if (mine !== press.current) return;
      onCopy?.(value);
    } catch (error) {
      if (mine !== press.current) return;
      end = "error";
      onCopyError?.(error);
    }
    setState(end);
    feel(end === "done" ? "success" : "error");
    if (Platform.OS !== "web")
      AccessibilityInfo.announceForAccessibility(end === "done" ? copiedLabel : failedLabel);
    timer.current = setTimeout(() => setState("idle"), rest);
  };
  const icon =
    state === "done" ? (
      <IconCheck color={t.colors.success} />
    ) : state === "error" ? (
      <IconX color={t.colors.destructive} />
    ) : (
      <IconCopy />
    );
  const shared = {
    haptic: null,
    ...props,
    onPress: (e: Parameters<NonNullable<ButtonProps["onPress"]>>[0]) => {
      onPress?.(e);
      void copy();
    },
  };
  return (
    <View>
      {children === undefined ? (
        <IconButton label={label} {...shared}>
          {icon}
        </IconButton>
      ) : (
        <Button variant="outline" {...shared}>
          {icon}
          {children}
        </Button>
      )}
      {Platform.OS === "web" && (
        <Text
          role="status"
          aria-live="polite"
          style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0 }}
        >
          {state === "done" ? copiedLabel : state === "error" ? failedLabel : ""}
        </Text>
      )}
    </View>
  );
}
