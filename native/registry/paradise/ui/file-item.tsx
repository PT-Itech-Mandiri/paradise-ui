import type * as React from "react";
import {
  Linking,
  Pressable,
  type StyleProp,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from "react-native";
import Animated from "react-native-reanimated";
import {
  IconFile,
  IconFileSpreadsheet,
  IconFileText,
  IconFileTypePdf,
  IconFileZip,
  IconPhoto,
  IconX,
} from "@/registry/paradise/lib/icons";
import { type Colour, letters, moves, useTheme, web } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";

const KIND: [RegExp, typeof IconFile, Colour][] = [
  [/\.pdf$/i, IconFileTypePdf, "destructive"],
  [/\.(xlsx?|csv)$/i, IconFileSpreadsheet, "success"],
  [/\.(png|jpe?g|webp|gif|svg)$/i, IconPhoto, "info"],
  [/\.(zip|rar|7z)$/i, IconFileZip, "warning"],
  [/\.(docx?|txt|md)$/i, IconFileText, "info"],
];
export const fileSize = (bytes: number) =>
  bytes < 1000
    ? `${bytes} B`
    : bytes < 1e6
      ? `${Math.round(bytes / 1000)} KB`
      : `${(bytes / 1e6).toFixed(1)} MB`;

/** Files often differ at the end, so a long name is cut before it. */
function Name({ of, style }: { of: string; style: TextStyle }) {
  if (of.length < 28)
    return (
      <Text numberOfLines={1} style={style}>
        {of}
      </Text>
    );
  return (
    <View accessible accessibilityLabel={of} style={{ flexDirection: "row", minWidth: 0 }}>
      <Text numberOfLines={1} style={[style, { flexShrink: 1 }]}>
        {of.slice(0, -14)}
      </Text>
      <Text numberOfLines={1} style={[style, { flexShrink: 0 }]}>
        {of.slice(-14)}
      </Text>
    </View>
  );
}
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
  style,
}: {
  name: string;
  size?: number;
  note?: string;
  progress?: number;
  error?: string;
  onRemove?: () => void;
  /** Where the file is. A press on the name opens it. */
  href?: string;
  action?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [, Icon, tone] = KIND.find(([test]) => test.test(name)) ?? [
    null,
    IconFile,
    "mutedForeground" as const,
  ];
  const under =
    error ?? [size === undefined ? "" : fileSize(size), note].filter(Boolean).join(" · ");
  const busy = progress !== undefined && progress < 100 && !error;
  const words = letters(t, { size: t.size.fsControl, weight: "600", ink: "cardForeground" });
  return (
    <View
      style={[
        {
          minWidth: 0,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          overflow: "hidden",
          borderRadius: t.radius.field,
          borderWidth: 1,
          borderColor: error ? t.colors.destructive : t.colors.edge,
          backgroundColor: t.colors.card,
          paddingHorizontal: 12,
          paddingVertical: 8,
        },
        style,
      ]}
    >
      <Icon color={t.colors[tone]} size={28} strokeWidth={1.6} />
      <View style={{ flex: 1, minWidth: 0 }}>
        {href ? (
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={name}
            // 44 points to touch, over the line below it.
            hitSlop={{ top: 12, bottom: 12 }}
            onPress={() => void Linking.openURL(href).catch(() => {})}
          >
            <Text
              numberOfLines={1}
              ellipsizeMode="middle"
              style={[words, { textDecorationLine: "underline" }]}
            >
              {name}
            </Text>
          </Pressable>
        ) : (
          <Name of={name} style={words} />
        )}
        <Animated.View
          key={busy ? "busy" : error ? "error" : "there"}
          style={
            !t.still && {
              animationName: { from: { opacity: 0 }, to: { opacity: 1 } },
              animationDuration: t.time.fast,
            }
          }
        >
          <Text
            numberOfLines={error ? undefined : 1}
            accessibilityLiveRegion={error ? "polite" : "none"}
            style={letters(t, {
              size: t.size.fsSmall,
              ink: error ? "destructive" : "mutedForeground",
            })}
          >
            {busy ? `${progress}% of ${size === undefined ? "file" : fileSize(size)}` : under}
          </Text>
        </Animated.View>
      </View>
      {action}
      {onRemove && (
        <Button
          variant="ghost"
          size="icon-sm"
          accessibilityLabel={`Remove ${name}`}
          onPress={onRemove}
        >
          <IconX color={t.colors.mutedForeground} />
        </Button>
      )}
      {busy && (
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`Uploading ${name}`}
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          {...web({ role: "progressbar" })}
          style={{
            position: "absolute",
            start: 0,
            end: 0,
            bottom: 0,
            height: 2,
            overflow: "hidden",
            backgroundColor: t.colors.muted,
          }}
        >
          <Animated.View
            style={[
              moves(t, ["transform"], 300),
              {
                height: 2,
                width: "100%",
                backgroundColor: t.colors.primary,
                transform: [{ translateX: `${(progress / 100 - 1) * 100 * (t.rtl ? -1 : 1)}%` }],
              },
            ]}
          />
        </View>
      )}
    </View>
  );
}
