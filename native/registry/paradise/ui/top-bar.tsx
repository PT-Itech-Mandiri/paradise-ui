import type * as React from "react";
import {
  type StyleProp,
  Text,
  type TextProps,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { dressed } from "@/registry/paradise/lib/children";
import { letters, useTheme } from "@/registry/paradise/lib/theme";

/** The bar over a page. It has a ground of its own, and keeps clear of the clock and the camera of the phone. */
export function TopBar({
  safe = true,
  style,
  children,
  ...props
}: ViewProps & {
  /** False when something else keeps clear of the top already. */
  safe?: boolean;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          minHeight: t.size.hMd + 20 + (safe ? insets.top : 0),
          paddingTop: safe ? insets.top : 0,
          paddingStart: 16 + insets.left,
          paddingEnd: 16 + insets.right,
          borderBottomWidth: 1,
          borderColor: t.colors.border,
          backgroundColor: t.colors.background,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}
/** The name of the page in the bar. A long one ends in dots, and takes the room that is left. */
export function TopBarTitle({ style, ...props }: TextProps) {
  const t = useTheme();
  return (
    <Text
      accessibilityRole="header"
      numberOfLines={1}
      style={[letters(t, { role: "title", size: 18, lead: 1.3 }), { flex: 1, minWidth: 0 }, style]}
      {...props}
    />
  );
}
/** Pushes what follows to the other end. */
export function TopBarSpace() {
  return <View style={{ flex: 1 }} />;
}
/** Title of a page with its buttons. When there is no room beside it the buttons go under it. */
export function PageHeader({
  title,
  note,
  children,
  style,
}: {
  title: string;
  note?: React.ReactNode;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  return (
    <View
      style={[
        {
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "flex-end",
          justifyContent: "space-between",
          columnGap: 16,
          rowGap: 12,
        },
        style,
      ]}
    >
      <View style={{ minWidth: 0, flexShrink: 1 }}>
        <Text
          accessibilityRole="header"
          style={letters(t, { role: "title", size: 22.4, lead: 1.25 })}
        >
          {title}
        </Text>
        {note != null && (
          <View style={{ marginTop: 2 }}>
            {dressed(note, {
              color: t.colors.mutedForeground,
              size: 18,
              text: letters(t, { size: t.size.fsControl, lead: 1.5 }),
            })}
          </View>
        )}
      </View>
      {children && (
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 8,
            // Without it a row of buttons wider than a phone is cut off instead of going on below.
            flexShrink: 1,
            maxWidth: "100%",
          }}
        >
          {children}
        </View>
      )}
    </View>
  );
}
