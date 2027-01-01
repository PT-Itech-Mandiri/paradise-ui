import * as React from "react";
import { Text, View, type ViewProps } from "react-native";
import Animated from "react-native-reanimated";
import { dressed } from "@/registry/paradise/lib/children";
import { IconArrowDownRight, IconArrowUpRight } from "@/registry/paradise/lib/icons";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
import { Card } from "@/registry/paradise/ui/card";

const COMES = {
  from: { opacity: 0, transform: [{ translateY: 6 }] },
  to: { opacity: 1, transform: [{ translateY: 0 }] },
};
/** One number that matters. `good` says whether the change is a good one, since less is often better. */
export function Stat({
  label,
  value,
  unit,
  change,
  good = true,
  note,
  icon,
  children,
  style,
  ...props
}: ViewProps & {
  label: string;
  value: React.ReactNode;
  unit?: string;
  change?: number;
  good?: boolean;
  note?: string;
  icon?: React.ReactNode;
}) {
  const t = useTheme();
  // A long figure gets smaller, never broken in the middle.
  const long = typeof value === "object" ? 0 : String(value).length;
  const [wide, setWide] = React.useState(0);
  const full = t.size.fsControl * 1.9;
  const size =
    long > 7 && wide ? Math.max(t.size.fsControl, Math.min(full, wide / (long * 0.64))) : full;
  // A new figure comes in from below. The first one is just there.
  const first = React.useRef(value);
  const changed = first.current !== value;
  const figure = letters(t, { role: "title", size, lead: 1.25 });
  const small = letters(t, { size: t.size.fsSmall, ink: "mutedForeground" });
  const ink = t.colors[good ? "success" : "destructive"];
  const Arrow = (change ?? 0) < 0 ? IconArrowDownRight : IconArrowUpRight;
  return (
    <Card
      style={[
        { gap: 4, paddingHorizontal: t.boxPad, paddingVertical: t.size.padBox * 0.85 },
        style,
      ]}
      {...props}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          style={[small, { fontWeight: "500", flexShrink: 1 }]}
        >
          {label}
        </Text>
        {dressed(icon, { color: t.colors.mutedForeground, size: 18, text: small })}
      </View>
      <View onLayout={(e) => setWide(e.nativeEvent.layout.width)}>
        <Animated.View
          key={long ? String(value) : "own"}
          style={[
            { flexDirection: "row", alignItems: "baseline", gap: 6, flexWrap: "wrap" },
            changed && !t.still && { animationName: COMES, animationDuration: t.time.pop },
          ]}
        >
          {long ? (
            <Text numberOfLines={1} style={[figure, { fontVariant: ["tabular-nums"] }]}>
              {value}
            </Text>
          ) : (
            value
          )}
          {unit && (
            <Text
              style={letters(t, { size: t.size.fsControl, weight: "500", ink: "mutedForeground" })}
            >
              {unit}
            </Text>
          )}
        </Animated.View>
      </View>
      {(change !== undefined || note) && (
        <View
          style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 6 }}
        >
          {change !== undefined && (
            <View
              accessible
              accessibilityLabel={`${change < 0 ? "down" : "up"} ${Math.abs(change)}%`}
              style={{ flexDirection: "row", alignItems: "center", gap: 2 }}
            >
              <Arrow color={ink} size={16} />
              <Text
                style={[small, { color: ink, fontWeight: "600", fontVariant: ["tabular-nums"] }]}
              >
                {`${Math.abs(change)}%`}
              </Text>
            </View>
          )}
          {note && <Text style={small}>{note}</Text>}
        </View>
      )}
      {children}
    </Card>
  );
}
