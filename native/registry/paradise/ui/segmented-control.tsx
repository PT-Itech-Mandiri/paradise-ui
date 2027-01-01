import * as React from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { dressed } from "@/registry/paradise/lib/children";
import { Press } from "@/registry/paradise/lib/press";
import { letters, moves, useTheme } from "@/registry/paradise/lib/theme";

/** Between the ground and the mark. */
const PAD = 3;
/** One of two to five short choices, all in sight. The segments are equally wide, so the mark only has to slide. */
export function SegmentedControl<Value extends string>({
  options,
  value,
  onValueChange,
  label,
  size = "default",
  disabled = false,
  style,
}: {
  options: readonly {
    value: Value;
    label: string;
    icon?: React.ReactNode;
    iconOnly?: boolean;
    disabled?: boolean;
  }[];
  value: Value;
  onValueChange: (value: Value) => void;
  label: string;
  size?: "sm" | "default";
  disabled?: boolean;
  /** `alignSelf: "stretch"` makes it as wide as what it stands in. */
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [wide, setWide] = React.useState(0);
  const [widths, setWidths] = React.useState<Record<string, number>>({});
  const at = options.findIndex((o) => o.value === value);
  const height = size === "sm" ? t.size.hSm : t.size.hMd;
  const line = t.line.control;
  const one = (wide - (PAD + line) * 2) / options.length;
  const round = Math.max(0, t.radius.control - 3);
  // As wide as the widest, once each has said how much its words take.
  const most = Math.max(0, ...options.map((o) => widths[o.value] ?? 0));
  const [placed, setPlaced] = React.useState(false);
  const known = wide > 0 && most > 0;
  React.useEffect(() => setPlaced(known), [known]);
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      onLayout={(e) => setWide(e.nativeEvent.layout.width)}
      style={[
        {
          alignSelf: "flex-start",
          maxWidth: "100%",
          minHeight: height,
          flexDirection: "row",
          padding: PAD,
          borderRadius: t.radius.control + 1,
          borderWidth: line,
          borderColor: t.colors.edge,
          backgroundColor: t.colors.muted,
          boxShadow: t.shadow.well,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {known && (
        <Animated.View
          pointerEvents="none"
          style={[
            placed && moves(t, ["transform"], t.time.pop),
            {
              position: "absolute",
              top: PAD,
              bottom: PAD,
              start: PAD,
              width: one,
              borderRadius: round,
              backgroundColor: t.ink.raise,
              boxShadow: `0px 0px 0px 1px ${t.colors.edge}${t.shadow.key ? `, ${t.shadow.key}` : ""}`,
              opacity: at < 0 ? 0 : 1,
              transform: [{ translateX: one * Math.max(at, 0) * (t.rtl ? -1 : 1) }],
            },
          ]}
        />
      )}
      {options.map((o) => {
        const on = o.value === value;
        const pad = o.iconOnly ? 8 : 12;
        return (
          <Press
            key={o.value}
            accessibilityRole="radio"
            accessibilityLabel={o.label}
            aria-checked={on}
            disabled={disabled || o.disabled}
            height={height}
            shifts={false}
            haptic={on ? null : "tick"}
            onPress={() => on || onValueChange(o.value)}
            style={{
              flexGrow: 1,
              flexShrink: 1,
              flexBasis: most ? 0 : "auto",
              minWidth: most ? Math.min(most, wide || most) : undefined,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: round,
            }}
          >
            <View
              onLayout={(e) => {
                const w = Math.ceil(e.nativeEvent.layout.width);
                setWidths((all) => (all[o.value] === w ? all : { ...all, [o.value]: w }));
              }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                paddingHorizontal: pad,
                minHeight: height - (PAD + line) * 2,
              }}
            >
              {dressed(
                <>
                  {o.icon}
                  {!o.iconOnly && o.label}
                </>,
                {
                  color: on ? t.colors.foreground : t.colors.mutedForeground,
                  size: 16,
                  text: letters(t, { size: t.size.fsSmall, weight: "600", lead: 1.3 }),
                  props: { numberOfLines: 1 },
                },
              )}
            </View>
          </Press>
        );
      })}
    </View>
  );
}
