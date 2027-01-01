import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { seen } from "@/registry/paradise/lib/colour";
import { letters, moves, useTheme, web } from "@/registry/paradise/lib/theme";

const TONE = {
  default: "primary",
  success: "success",
  warning: "warning",
  destructive: "destructive",
} as const;
/** How full something is: a rack, a tank. */
export function Meter({
  label,
  value,
  min = 0,
  max = 100,
  tone = "default",
  valueText,
  style,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  tone?: keyof typeof TONE;
  valueText?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const part = Math.max(0, Math.min(1, (value - min) / (max - min || 1)));
  const shown = valueText ?? `${Math.round(part * 100)}%`;
  const words = letters(t, { size: t.size.fsSmall, weight: "500" });
  return (
    <View
      accessible
      role="meter"
      accessibilityLabel={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={shown}
      {...web({ "aria-label": label })}
      style={[{ gap: 6, minWidth: 0 }, style]}
    >
      <View style={{ flexDirection: "row", gap: 12 }}>
        <Text numberOfLines={1} style={[words, { flex: 1, minWidth: 0 }]}>
          {label}
        </Text>
        <Text
          style={[
            words,
            { fontWeight: "400", color: t.colors.mutedForeground, fontVariant: ["tabular-nums"] },
          ]}
        >
          {shown}
        </Text>
      </View>
      <View
        style={{
          height: 8,
          overflow: "hidden",
          borderRadius: t.radius.bar,
          backgroundColor: seen(t.colors.foreground, 0.13),
          boxShadow: t.shadow.well,
        }}
      >
        <Animated.View
          style={[
            moves(t, ["width", "backgroundColor"], t.time.pop),
            {
              height: "100%",
              width: `${part * 100}%`,
              borderRadius: t.radius.bar,
              backgroundColor: t.colors[TONE[tone]],
            },
          ]}
        />
      </View>
    </View>
  );
}
