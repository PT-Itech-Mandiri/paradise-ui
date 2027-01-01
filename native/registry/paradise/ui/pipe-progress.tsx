import * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { clamp } from "@/registry/paradise/lib/machine";
import { letters, useTheme } from "@/registry/paradise/lib/theme";

const LIQUID = {
  teal: { base: "#1f7672", shade: "#18515a", on: "#ffffff" },
  red: { base: "#dc1920", shade: "#9c1634", on: "#ffffff" },
  yellow: { base: "#f5c400", shade: "#bd8d14", on: "#15181e" },
  navy: { base: "#2a4f84", shade: "#1b325c", on: "#ffffff" },
} as const;
/** It never goes past, so it never has to come back. */
const FILL = { stiffness: 260, damping: 33, mass: 1, overshootClamping: true } as const;
const RUN = {
  from: { transform: [{ translateX: "-110%" }] },
  to: { transform: [{ translateX: "260%" }] },
} as const;
const BACK = {
  from: { transform: [{ translateX: "110%" }] },
  to: { transform: [{ translateX: "-260%" }] },
} as const;
const NUT = { width: 6, height: 6, borderRadius: 2, backgroundColor: "#6d6a86" } as const;

function Flange({ end }: { end: boolean }) {
  return (
    <View style={{ width: 20, height: 44, zIndex: 2, flexDirection: "row", gap: 2 }}>
      {/* Bolt nuts protruding outward */}
      <View
        style={[
          { position: "absolute", top: 4, height: 36, justifyContent: "space-between" },
          end ? { end: -3 } : { start: -3 },
        ]}
      >
        <View style={NUT} />
        <View style={NUT} />
      </View>
      {/* Twin flange plates */}
      {[
        ["#a9aeb6", "#807e94"],
        ["#9aa0a8", "#76748b"],
      ].map(([face, side]) => (
        <View
          key={face}
          style={{
            flex: 1,
            borderRadius: 3,
            backgroundColor: face,
            boxShadow: `inset 0px -6px 0px 0px ${side}`,
          }}
        />
      ))}
    </View>
  );
}

/**
 * A lobby-art steel pipe with bolted end flanges and a sight glass that fills smoothly as work progresses.
 * Pass `value={null}` for an indeterminate flow.
 */
export function PipeProgress({
  label,
  value,
  max = 100,
  tone = "teal",
  showValue = true,
  unit = "%",
  style,
}: {
  label: string;
  value: number | null;
  max?: number;
  tone?: keyof typeof LIQUID;
  showValue?: boolean;
  unit?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const ratio = value === null ? 0 : clamp(value / max, 0, 1);
  const [wide, setWide] = React.useState(0);
  const at = useSharedValue(ratio);
  React.useEffect(() => {
    if (value !== null) at.set(still ? ratio : withSpring(ratio, FILL));
  }, [ratio, value, still, at]);
  const sign = t.rtl ? -1 : 1;
  const fill = useAnimatedStyle(() => ({
    transform: [{ translateX: (at.get() - 1) * wide * sign }],
  }));
  const paint = LIQUID[tone];
  const readout =
    value === null ? "Flowing" : unit === "%" ? `${Math.round(ratio * 100)}%` : `${value} ${unit}`;
  const liquid = {
    position: "absolute",
    top: 0,
    bottom: 0,
    start: 0,
    borderRadius: 10,
    backgroundColor: paint.base,
    boxShadow: `inset 0px -3px 0px 0px ${paint.shade}`,
  } as const;
  return (
    <View style={[{ width: "100%", gap: 8 }, style]}>
      <View
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
        }}
      >
        <Text style={[letters(t, { size: 14, weight: "700" }), { flexShrink: 1 }]}>{label}</Text>
        {showValue && (
          <View
            style={{
              paddingHorizontal: 8,
              paddingVertical: 2,
              borderRadius: 6,
              backgroundColor: paint.base,
              boxShadow: "inset 0px -2px 0px 0px rgba(44, 30, 82, 0.24)",
            }}
          >
            <Text
              style={[
                letters(t, { size: 12, weight: "800" }),
                { color: paint.on, fontVariant: ["tabular-nums"] },
              ]}
            >
              {readout}
            </Text>
          </View>
        )}
      </View>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={label}
        aria-busy={value === null || undefined}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value === null ? undefined : Math.round(clamp(value, 0, max))}
        aria-valuetext={readout}
        style={{ height: 48, flexDirection: "row", alignItems: "center" }}
      >
        {/* Soft cast shadow beneath the pipe */}
        <View
          style={{
            position: "absolute",
            start: 12,
            end: 12,
            bottom: 3,
            height: 12,
            borderRadius: 6,
            backgroundColor: t.mode === "dark" ? "rgba(0, 0, 0, 0.45)" : "rgba(44, 30, 82, 0.2)",
          }}
        />
        <Flange end={false} />
        <View
          style={{
            flex: 1,
            height: 32,
            zIndex: 1,
            justifyContent: "center",
            paddingHorizontal: 6,
            backgroundColor: "#9aa0a8",
            boxShadow: "inset 0px -5px 0px 0px #7d7b91",
          }}
        >
          {/* Recessed dark glass channel */}
          <View
            onLayout={(e) => setWide(e.nativeEvent.layout.width)}
            style={{ height: 20, overflow: "hidden", borderRadius: 10, backgroundColor: "#2f2a44" }}
          >
            {value === null ? (
              <Animated.View
                key="unknown"
                style={[
                  liquid,
                  still
                    ? { width: "100%" }
                    : {
                        width: "40%",
                        animationName: t.rtl ? BACK : RUN,
                        animationDuration: "1.5s",
                        animationIterationCount: "infinite",
                        animationTimingFunction: "ease-in-out",
                      },
                ]}
              />
            ) : (
              <Animated.View key="known" style={[liquid, { width: "100%" }, fill]} />
            )}
            {/* Sight-glass scale ticks */}
            <View
              pointerEvents="none"
              style={{
                position: "absolute",
                start: 0,
                end: 0,
                top: 0,
                flexDirection: "row",
                justifyContent: "space-evenly",
              }}
            >
              {[1, 2, 3, 4].map((n) => (
                <View
                  key={n}
                  style={{
                    width: 2,
                    height: 8,
                    borderBottomLeftRadius: 1,
                    borderBottomRightRadius: 1,
                    backgroundColor: "#9aa0a8",
                  }}
                />
              ))}
            </View>
          </View>
        </View>
        <Flange end />
      </View>
    </View>
  );
}
