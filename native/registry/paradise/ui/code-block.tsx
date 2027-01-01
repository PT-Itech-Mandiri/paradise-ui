import * as React from "react";
import {
  Platform,
  ScrollView,
  type StyleProp,
  Text,
  type TextStyle,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import { useKept } from "@/registry/paradise/lib/children";
import { IconTextWrap } from "@/registry/paradise/lib/icons";
import { type Colour, letters, useTheme, web } from "@/registry/paradise/lib/theme";
import { CopyButton } from "@/registry/paradise/ui/copy-button";
import { IconButton } from "@/registry/paradise/ui/icon-button";

export type LineTone = "error" | "warning" | "success";
const TONE: Record<LineTone, Colour> = {
  error: "destructiveSoft",
  warning: "warningSoft",
  success: "successSoft",
};

/** The lines of a text, without the empty one after a last line break. */
export const linesOf = (text: string) => text.replace(/\r?\n$/, "").split(/\r?\n/);

/**
 * Code or a log, line by line. The numbers are not selected or copied with it. Long lines scroll, or break with the wrap key.
 * Give it a `maxHeight` in `style` and it scrolls in both ways.
 */
export function CodeBlock({
  code,
  label,
  lineNumbers = true,
  start = 1,
  lineTone,
  wrap,
  defaultWrap = false,
  onWrapChange,
  actions,
  style,
  ...props
}: Omit<ViewProps, "children" | "style"> & {
  code: string;
  /** The name of the file or of the log. */
  label: string;
  lineNumbers?: boolean;
  /** The number of the first line. */
  start?: number;
  lineTone?: (line: string, number: number) => LineTone | undefined;
  wrap?: boolean;
  defaultWrap?: boolean;
  onWrapChange?: (wrap: boolean) => void;
  /** More keys, before wrap and copy. */
  actions?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [wrapped, setWrapped] = useKept(wrap, defaultWrap, onWrapChange);
  const lines = linesOf(code);
  const digits = String(start + lines.length - 1).length;
  const text: TextStyle = {
    ...letters(t, { size: t.size.fsSmall, font: "mono", weight: "400", lead: 1.625 }),
    // Code reads from the left, also in an app that reads from the right.
    textAlign: "left",
    writingDirection: "ltr",
  };
  const gutter = digits * t.size.fsSmall * 0.62 + 24;
  const tones = lines.map((line, i) => {
    const tone = lineTone?.(line, start + i);
    return tone && t.colors[TONE[tone]];
  });
  const number = (i: number) => (
    <Text
      key={`n${i}`}
      selectable={false}
      accessible={false}
      aria-hidden
      style={[
        text,
        web({ userSelect: "none" }),
        {
          width: gutter,
          paddingRight: 12,
          textAlign: "right",
          color: t.colors.mutedForeground,
          fontVariant: ["tabular-nums"],
          backgroundColor: tones[i] ?? t.colors.card,
        },
      ]}
    >
      {start + i}
    </Text>
  );
  const line = (value: string, i: number) => (
    <Text
      key={i}
      selectable
      style={[
        text,
        { paddingRight: 12, paddingLeft: lineNumbers ? 0 : 12, backgroundColor: tones[i] },
        !wrapped && web({ whiteSpace: "pre" }),
        wrapped && { flex: 1, minWidth: 0 },
      ]}
    >
      {value.replaceAll("\t", "  ") || " "}
    </Text>
  );
  return (
    <View
      style={[
        {
          alignSelf: "stretch",
          minWidth: 0,
          overflow: "hidden",
          borderRadius: t.radius.field,
          borderWidth: 1,
          borderColor: t.colors.edge,
          backgroundColor: t.colors.card,
        },
        style,
      ]}
      {...props}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 4,
          paddingVertical: 4,
          paddingStart: 12,
          paddingEnd: 6,
          borderBottomWidth: 1,
          borderColor: t.colors.border,
        }}
      >
        <Text
          numberOfLines={1}
          style={[letters(t, { size: t.size.fsSmall, weight: "600" }), { flex: 1, minWidth: 0 }]}
        >
          {label}
        </Text>
        {actions}
        <IconButton
          label="Wrap long lines"
          size="icon-sm"
          aria-pressed={wrapped}
          accessibilityState={{ selected: wrapped }}
          onPress={() => setWrapped(!wrapped)}
          style={wrapped ? { backgroundColor: t.colors.accent } : undefined}
        >
          <IconTextWrap color={t.colors[wrapped ? "link" : "mutedForeground"]} />
        </IconButton>
        <CopyButton size="icon-sm" text={code} />
      </View>
      <ScrollView
        role={Platform.OS === "web" ? "region" : undefined}
        accessibilityLabel={label}
        nestedScrollEnabled
        style={{ flexGrow: 0, flexShrink: 1, direction: "ltr" }}
        contentContainerStyle={{ paddingVertical: 8 }}
        {...web({ tabIndex: 0, dir: "ltr" })}
      >
        {wrapped ? (
          lines.map((value, i) => (
            <View key={i} style={{ flexDirection: "row", backgroundColor: tones[i] }}>
              {lineNumbers && number(i)}
              {line(value, i)}
            </View>
          ))
        ) : (
          // The numbers stand still beside the lines that scroll.
          <View style={{ flexDirection: "row" }}>
            {lineNumbers && <View>{lines.map((_, i) => number(i))}</View>}
            <ScrollView
              horizontal
              nestedScrollEnabled
              style={{ flex: 1 }}
              contentContainerStyle={{ flexGrow: 1 }}
            >
              <View style={{ flexGrow: 1 }}>{lines.map(line)}</View>
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
