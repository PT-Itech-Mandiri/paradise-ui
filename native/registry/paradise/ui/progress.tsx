import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { seen } from "@/registry/paradise/lib/colour";
import { letters, moves, useTheme } from "@/registry/paradise/lib/theme";

const RUN = {
  from: { transform: [{ translateX: "-110%" }] },
  to: { transform: [{ translateX: "330%" }] },
} as const;
const BREATHE = { "0%": { opacity: 1 }, "50%": { opacity: 0.5 }, "100%": { opacity: 1 } };
/** How far a task is. `value={null}` when nobody knows. */
export function Progress({
  label,
  value,
  showValue = true,
  min = 0,
  max = 100,
  style,
}: {
  label: string;
  value: number | null;
  showValue?: boolean;
  min?: number;
  max?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const part = value === null ? 0 : Math.max(0, Math.min(1, (value - min) / (max - min)));
  const percent = `${Math.round(part * 100)}%`;
  const bar = {
    height: "100%",
    borderRadius: t.radius.bar,
    backgroundColor: t.colors.primary,
  } as const;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      {...(value === null
        ? { "aria-busy": true }
        : {
            "aria-valuemin": min,
            "aria-valuemax": max,
            "aria-valuenow": value,
            "aria-valuetext": percent,
          })}
      style={[{ gap: 6 }, style]}
    >
      {showValue && (
        <View style={{ flexDirection: "row", gap: 12 }}>
          <Text
            style={[letters(t, { size: t.size.fsSmall, weight: "500", lead: 1.5 }), { flex: 1 }]}
          >
            {label}
          </Text>
          {value !== null && (
            <Text
              style={[
                letters(t, { size: t.size.fsSmall, ink: "mutedForeground", lead: 1.5 }),
                { fontVariant: ["tabular-nums"] },
              ]}
            >
              {percent}
            </Text>
          )}
        </View>
      )}
      <View
        style={{
          height: 8,
          overflow: "hidden",
          borderRadius: t.radius.bar,
          backgroundColor: seen(t.colors.foreground, 0.13),
          boxShadow: t.shadow.well,
        }}
      >
        {value === null ? (
          <Animated.View
            key="unknown"
            style={{
              ...bar,
              width: t.still ? "100%" : "33.3%",
              animationName: t.still ? BREATHE : RUN,
              animationDuration: t.still ? "2s" : "1.4s",
              animationIterationCount: "infinite",
              animationTimingFunction: "ease-in-out",
            }}
          />
        ) : (
          <Animated.View
            style={[
              moves(t, ["transform"], 300),
              bar,
              {
                width: "100%",
                transform: [{ translateX: `${((part - 1) * 100 * (t.rtl ? -1 : 1)).toFixed(2)}%` }],
              },
            ]}
          />
        )}
      </View>
    </View>
  );
}
