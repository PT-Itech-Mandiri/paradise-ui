import { type StyleProp, Text, useWindowDimensions, View, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { IconCheck } from "@/registry/paradise/lib/icons";
import { Press } from "@/registry/paradise/lib/press";
import { letters, moves, useTheme, web } from "@/registry/paradise/lib/theme";

const POP = {
  from: { transform: [{ scale: 0.6 }], opacity: 0 },
  to: { transform: [{ scale: 1 }], opacity: 1 },
};

/** Where someone is in a task with a fixed order. */
export function Stepper({
  steps,
  current,
  onStep,
  style,
}: {
  steps: readonly { label: string; note?: string }[];
  /** Counted from 0. As many as there are steps means all are done. */
  current: number;
  /** Lets people go back to a step that is done. */
  onStep?: (at: number) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  // On a narrow screen only the step that is on keeps its words.
  const narrow = useWindowDimensions().width < 640;
  const side = Math.round(t.size.hSm * 0.92);
  return (
    <View
      accessibilityRole="list"
      style={[{ width: "100%", flexDirection: "row", alignItems: "flex-start" }, style]}
    >
      {steps.map((s, i) => {
        const done = i < current;
        const now = i === current;
        const words = !narrow || now;
        const name = [s.label, done && "(done)", s.note].filter(Boolean).join(" ");
        const face = (
          <>
            <Animated.View
              style={[
                {
                  width: side,
                  height: side,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: Math.max(t.radius.control, t.radius.check),
                  borderWidth: 2,
                  borderColor: done ? t.colors.primary : now ? t.colors.link : t.colors.input,
                  backgroundColor: done ? t.colors.primary : t.colors.card,
                },
                moves(t, ["backgroundColor", "borderColor"]),
              ]}
            >
              <Animated.View
                key={done ? "done" : "ahead"}
                style={
                  done && !t.still ? { animationName: POP, animationDuration: t.time.fast } : null
                }
              >
                {done ? (
                  <IconCheck size={16} strokeWidth={3} color={t.colors.primaryForeground} />
                ) : (
                  <Text
                    maxFontSizeMultiplier={1.3}
                    style={[
                      letters(t, {
                        size: t.size.fsSmall,
                        weight: "700",
                        ink: now ? "link" : "mutedForeground",
                      }),
                      { fontVariant: ["tabular-nums"] },
                    ]}
                  >
                    {i + 1}
                  </Text>
                )}
              </Animated.View>
            </Animated.View>
            {words && (
              <View
                style={{
                  flexShrink: 1,
                  paddingTop: Math.max(0, (side - t.size.fsControl * 1.25) / 2),
                }}
              >
                <Text
                  numberOfLines={2}
                  style={letters(t, {
                    size: t.size.fsControl,
                    weight: "600",
                    lead: 1.25,
                    ink: now || done ? "foreground" : "mutedForeground",
                  })}
                >
                  {s.label}
                </Text>
                {s.note && (
                  <Text
                    style={letters(t, {
                      size: t.size.fsSmall,
                      lead: 1.25,
                      ink: "mutedForeground",
                    })}
                  >
                    {s.note}
                  </Text>
                )}
              </View>
            )}
          </>
        );
        const look = {
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 10,
          flexShrink: 1,
          borderRadius: t.radius.item,
        } as const;
        return (
          <View
            key={s.label}
            style={{
              flexDirection: "row",
              alignItems: "flex-start",
              flexGrow: i === steps.length - 1 ? 0 : narrow && now ? 4 : 1,
              flexShrink: 1,
              flexBasis: "auto",
            }}
          >
            {done && onStep ? (
              <Press
                accessibilityRole="button"
                accessibilityLabel={name}
                height={side}
                shifts={false}
                haptic="press"
                onPress={() => onStep(i)}
                style={look}
              >
                {face}
              </Press>
            ) : (
              <View
                accessible
                accessibilityLabel={name}
                accessibilityState={{ selected: now }}
                {...web({ "aria-current": now ? "step" : undefined })}
                style={look}
              >
                {face}
              </View>
            )}
            {i < steps.length - 1 && (
              <View
                aria-hidden
                style={{
                  flex: 1,
                  minWidth: 16,
                  height: 2,
                  marginHorizontal: narrow ? 8 : 12,
                  marginTop: side / 2 - 1,
                  borderRadius: 2,
                  overflow: "hidden",
                  backgroundColor: t.colors.border,
                }}
              >
                <Animated.View
                  style={[
                    {
                      flex: 1,
                      backgroundColor: t.colors.primary,
                      transformOrigin: t.rtl ? "right" : "left",
                      transform: [{ scaleX: done ? 1 : 0 }],
                    },
                    moves(t, ["transform"], t.time.pop),
                  ]}
                />
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}
