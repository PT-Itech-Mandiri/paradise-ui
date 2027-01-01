import * as React from "react";
import {
  ScrollView,
  Text,
  type TextProps,
  useWindowDimensions,
  View,
  type ViewProps,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { feel } from "@/registry/paradise/lib/feel";
import { IconX } from "@/registry/paradise/lib/icons";
import { openable, Shade, useShown } from "@/registry/paradise/lib/open";
import { Overlay } from "@/registry/paradise/lib/overlay";
import { Press } from "@/registry/paradise/lib/press";
import { letters, moves, useTheme } from "@/registry/paradise/lib/theme";

const own = openable("ShutterDialog");
export const ShutterDialog = own.Root;
export const ShutterDialogTrigger = own.Trigger;
export const ShutterDialogClose = own.Close;

type ShutterTone = "navy" | "red" | "yellow" | "steel";
const HOOD: Record<ShutterTone, { hood: string; shade: string; text: string }> = {
  navy: { hood: "#22426f", shade: "#182d52", text: "#ffffff" },
  red: { hood: "#dc1920", shade: "#9b1533", text: "#ffffff" },
  yellow: { hood: "#f5c400", shade: "#bd8f10", text: "#15181e" },
  steel: { hood: "#8d939d", shade: "#6c6a80", text: "#ffffff" },
};
const Title = React.createContext<string | undefined>(undefined);
const GLIDE = Easing.bezier(0.32, 0.72, 0, 1);

const Bolt = () => (
  <View
    style={{
      width: 12,
      height: 12,
      borderRadius: 6,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#aeb2ba",
    }}
  >
    <View
      style={{
        width: 8,
        height: 1.5,
        backgroundColor: "#6d6a86",
        transform: [{ rotate: "-45deg" }],
      }}
    />
  </View>
);

/** A dialog as the rolling door of a warehouse, in the flat colours of the lobby. */
export function ShutterDialogContent({
  children,
  bay = "BAY 04",
  tone = "navy",
  closeLabel = "Close shutter",
  showClose = true,
  style,
  ...props
}: ViewProps & {
  /** Small stencil label printed on the overhead shutter hood. */
  bay?: string;
  tone?: ShutterTone;
  closeLabel?: string;
  showClose?: boolean;
}) {
  const t = useTheme();
  const { still } = t;
  const { open, setOpen } = own.useOpen();
  const { shown, here } = useShown(open, t);
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const title = React.useId();
  const close = () => setOpen(false);
  const [high, setHigh] = React.useState(0);
  // 0 down, 1 rolled up in the hood.
  const up = useSharedValue(1);
  React.useEffect(() => {
    up.set(
      withTiming(here ? 0 : 1, {
        duration: still ? 0 : here ? t.time.pop * 2 : t.time.pop,
        easing: GLIDE,
      }),
    );
    if (here) feel("stop");
  }, [here, still, up, t.time.pop]);
  const door = useAnimatedStyle(() => ({ transform: [{ translateY: -up.get() * (high || 600) }] }));
  const h = HOOD[tone];
  const dark = t.mode === "dark";
  const rail = dark ? "#4b5160" : "#8b909a";
  return (
    <Overlay shown={shown} onClose={close} title={title}>
      <Shade here={here} onPress={close} />
      <View
        pointerEvents="box-none"
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingTop: insets.top + 20,
          paddingBottom: insets.bottom + 20,
          paddingHorizontal: 16,
        }}
      >
        <Animated.View
          style={[
            moves(t, ["opacity"], t.time.pop),
            {
              width: "100%",
              maxWidth: Math.min(512, window.width - 32),
              flexShrink: 1,
              opacity: here ? 1 : 0,
            },
            style,
          ]}
          {...props}
        >
          {/* Overhead steel shutter housing box */}
          <View
            style={{
              zIndex: 2,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              paddingHorizontal: 20,
              paddingVertical: 12,
              borderTopStartRadius: 16,
              borderTopEndRadius: 16,
              backgroundColor: h.hood,
              boxShadow: `inset 0px -4px 0px 0px ${h.shade}, 0px 6px 0px 0px rgba(44, 30, 82, 0.22)`,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flexShrink: 1 }}>
              <Bolt />
              <View
                style={{
                  borderRadius: 6,
                  backgroundColor: "rgba(0, 0, 0, 0.2)",
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                }}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    letters(t, { size: 11, weight: "800", font: "mono", track: 0.05 }),
                    { color: h.text, textTransform: "uppercase" },
                  ]}
                >
                  {bay}
                </Text>
              </View>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              {/* Caution stripe accent bar */}
              {window.width >= 640 && (
                <Svg width={56} height={12} viewBox="0 0 56 12" aria-hidden>
                  <Path d="M0 0H56V12H0Z" fill="#15181e" />
                  <Path
                    d="M4 0h8l-12 12v-8zM20 0h8l-12 12h-8zM36 0h8l-12 12h-8zM52 0h4v4l-8 8h-8z"
                    fill="#f5c400"
                  />
                </Svg>
              )}
              {showClose && (
                <Press
                  accessibilityRole="button"
                  accessibilityLabel={closeLabel}
                  height={32}
                  onPress={close}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "rgba(0, 0, 0, 0.2)",
                  }}
                >
                  <IconX color={h.text} size={18} />
                </Press>
              )}
              <Bolt />
            </View>
          </View>
          {/* What is above the edge of the hood is still rolled up in it. The clip leaves room for the shadow. */}
          <View style={{ flexShrink: 1, overflow: "hidden", paddingBottom: 24, marginBottom: -24 }}>
            <Animated.View
              onLayout={(e) => setHigh(e.nativeEvent.layout.height + 24)}
              style={[{ flexShrink: 1 }, door]}
            >
              <View
                style={{
                  marginHorizontal: 8,
                  flexShrink: 1,
                  borderStartWidth: 6,
                  borderEndWidth: 6,
                  borderColor: rail,
                  backgroundColor: dark ? "#222834" : "#fbf6ec",
                  boxShadow: "0px 14px 34px 0px rgba(28, 20, 56, 0.3)",
                }}
              >
                {/* Corrugated top slats */}
                <View
                  style={{
                    height: 20,
                    justifyContent: "space-evenly",
                    borderBottomWidth: 2,
                    borderColor: dark ? "#343b49" : "#c7c0b2",
                    backgroundColor: dark ? "#2c3342" : "#e7e1d4",
                  }}
                >
                  {[0, 1, 2].map((i) => (
                    <View
                      key={i}
                      style={{ height: 2, backgroundColor: "rgba(44, 30, 82, 0.14)" }}
                    />
                  ))}
                </View>
                <ScrollView
                  bounces={false}
                  keyboardShouldPersistTaps="handled"
                  style={{ flexGrow: 0, flexShrink: 1 }}
                >
                  <Title value={title}>{children}</Title>
                </ScrollView>
              </View>
              {/* The heavy rail at its foot, with the handle. */}
              <View
                style={{
                  marginHorizontal: 4,
                  height: 24,
                  alignItems: "center",
                  justifyContent: "center",
                  borderBottomStartRadius: 12,
                  borderBottomEndRadius: 12,
                  backgroundColor: "#9aa0a8",
                  boxShadow:
                    "inset 0px -4px 0px 0px #76748b, 0px 6px 14px 0px rgba(44, 30, 82, 0.25)",
                }}
              >
                <View
                  style={{ width: 64, height: 10, borderRadius: 5, backgroundColor: "#3a3452" }}
                />
              </View>
            </Animated.View>
          </View>
        </Animated.View>
      </View>
    </Overlay>
  );
}

export function ShutterDialogHeader({ style, ...props }: ViewProps) {
  return (
    <View
      style={[{ gap: 4, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 8 }, style]}
      {...props}
    />
  );
}
export function ShutterDialogTitle({ style, ...props }: TextProps) {
  const t = useTheme();
  return (
    <Text
      nativeID={React.use(Title)}
      accessibilityRole="header"
      style={[letters(t, { size: 20, role: "title", weight: "800", lead: 1.25 }), style]}
      {...props}
    />
  );
}
export function ShutterDialogDescription({ style, ...props }: TextProps) {
  const t = useTheme();
  return (
    <Text
      style={[letters(t, { size: 14, ink: "mutedForeground", lead: 1.625 }), style]}
      {...props}
    />
  );
}
export function ShutterDialogBody({ style, ...props }: ViewProps) {
  return <View style={[{ paddingHorizontal: 24, paddingVertical: 12 }, style]} {...props} />;
}
export function ShutterDialogFooter({ style, ...props }: ViewProps) {
  const wide = useWindowDimensions().width >= 640;
  return (
    <View
      style={[
        {
          flexDirection: wide ? "row" : "column-reverse",
          justifyContent: "flex-end",
          gap: 10,
          paddingHorizontal: 24,
          paddingTop: 12,
          paddingBottom: 20,
        },
        style,
      ]}
      {...props}
    />
  );
}
