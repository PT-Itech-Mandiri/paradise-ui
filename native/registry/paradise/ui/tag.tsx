import * as React from "react";
import { type StyleProp, Text, View, type ViewProps, type ViewStyle } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";
import { dressed, wordsOf } from "@/registry/paradise/lib/children";
import { IconX } from "@/registry/paradise/lib/icons";
import { Press } from "@/registry/paradise/lib/press";
import { letters, useTheme } from "@/registry/paradise/lib/theme";

/** Something a person put there and can take away. */
export function Tag({
  children,
  onRemove,
  removeLabel,
  icon,
  style,
  ...props
}: Omit<ViewProps, "style"> & {
  onRemove?: () => void;
  removeLabel?: string;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const height = Math.round(t.size.hSm * 0.88);
  const text = letters(t, { size: t.size.fsSmall, weight: "500", lead: 1.3 });
  return (
    <View
      style={[
        {
          alignSelf: "flex-start",
          maxWidth: "100%",
          minHeight: height,
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          paddingHorizontal: 10,
          paddingEnd: onRemove ? 0 : 10,
          borderRadius: t.radius.tag,
          borderWidth: 1,
          borderColor: t.colors.edge,
          backgroundColor: t.colors.card,
        },
        style,
      ]}
      {...props}
    >
      {dressed(icon, { color: t.colors.foreground, size: 14, text })}
      <Text numberOfLines={1} style={[text, { flexShrink: 1 }]}>
        {children}
      </Text>
      {onRemove && (
        <Press
          accessibilityRole="button"
          accessibilityLabel={removeLabel ?? `Remove ${wordsOf(children)}`.trim()}
          // Small to see, and reaching out to 44 points.
          height={height - 2}
          haptic="press"
          onPress={onRemove}
          look={{ backgroundColor: t.colors.accent }}
          style={{
            width: height - 2,
            height: height - 2,
            flexShrink: 0,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: t.radius.tag,
          }}
        >
          <IconX color={t.colors.mutedForeground} size={14} />
        </Press>
      )}
    </View>
  );
}
/** Tags that come and go. The ones behind close up. Give each a key. */
export function TagList({ children, style, ...props }: ViewProps) {
  const t = useTheme();
  const all = React.Children.toArray(children).filter(React.isValidElement);
  return (
    <View
      style={[
        { minWidth: 0, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
        style,
      ]}
      {...props}
    >
      {all.map((child) => (
        <Animated.View
          key={child.key}
          style={{ maxWidth: "100%" }}
          {...(!t.still && {
            entering: FadeIn.duration(t.time.pop),
            exiting: FadeOut.duration(t.time.fast),
            layout: LinearTransition.duration(t.time.pop),
          })}
        >
          {child}
        </Animated.View>
      ))}
    </View>
  );
}
