import * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { dressed } from "@/registry/paradise/lib/children";
import { IconCheck, IconChecks } from "@/registry/paradise/lib/icons";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";
import { Avatar } from "@/registry/paradise/ui/avatar";

/** One message. `mine` is at the end in the lead colour. `first` starts a run of the same person and shows who. */
export function ChatBubble({
  mine = false,
  first = true,
  name,
  time,
  state,
  children,
  style,
}: {
  mine?: boolean;
  first?: boolean;
  name: string;
  time: string;
  state?: "sent" | "read";
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const Tick = state === "read" ? IconChecks : IconCheck;
  const ink = mine ? "primaryForeground" : "foreground";
  const small = letters(t, { size: t.size.fsSmall, weight: "600", ink: "mutedForeground" });
  const round = Math.min(t.radius.control * 1.35, 18);
  return (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: "flex-end",
          alignSelf: mine ? "flex-end" : "flex-start",
          gap: 10,
          maxWidth: "86%",
          marginTop: first ? 12 : 4,
        },
        style,
      ]}
    >
      {!mine &&
        (first ? (
          <Avatar name={name} size="sm" style={{ alignSelf: "flex-start" }} />
        ) : (
          <View style={{ width: 28 }} />
        ))}
      <View style={{ flexShrink: 1, minWidth: 0, maxWidth: 576 }}>
        {first && !mine && <Text style={[small, { marginBottom: 4 }]}>{name}</Text>}
        <View
          style={{
            alignSelf: mine ? "flex-end" : "flex-start",
            maxWidth: "100%",
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: round,
            ...(first && (mine ? { borderTopEndRadius: 3 } : { borderTopStartRadius: 3 })),
            borderWidth: t.line.control,
            borderColor: t.ink.fillLine,
            backgroundColor: mine ? t.colors.primary : t.colors.muted,
          }}
        >
          {dressed(children, {
            color: t.colors[ink],
            size: 18,
            text: letters(t, { size: t.size.fsControl, ink, lead: 1.625 }),
          })}
        </View>
        <View
          accessible
          accessibilityLabel={state ? `${time}, ${state}` : time}
          {...web({ role: "group" })}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: mine ? "flex-end" : "flex-start",
            gap: 4,
            marginTop: 2,
          }}
        >
          <Text
            style={[
              letters(t, { size: 11, ink: "mutedForeground" }),
              { fontVariant: ["tabular-nums"] },
            ]}
          >
            {time}
          </Text>
          {state && (
            <Tick color={t.colors[state === "read" ? "info" : "mutedForeground"]} size={14} />
          )}
        </View>
      </View>
    </View>
  );
}

const PULSE = { "0%": { opacity: 1 }, "50%": { opacity: 0.4 }, "100%": { opacity: 1 } };
/** Someone is writing. */
export function ChatTyping({ name }: { name: string }) {
  const t = useTheme();
  return (
    <View
      accessible
      role="status"
      accessibilityLabel={`${name} is writing`}
      aria-live="polite"
      style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 12 }}
    >
      <Avatar name={name} size="sm" />
      <View
        style={{
          height: 32,
          flexDirection: "row",
          alignItems: "center",
          gap: 4,
          paddingHorizontal: 12,
          borderRadius: t.radius.control,
          backgroundColor: t.colors.muted,
        }}
      >
        {[0, 160, 320].map((delay) => (
          <Animated.View
            key={delay}
            style={[
              { width: 6, height: 6, borderRadius: 3, backgroundColor: t.colors.mutedForeground },
              !t.still && {
                animationName: PULSE,
                animationDuration: "2s",
                animationDelay: `${delay}ms`,
                animationIterationCount: "infinite",
                animationTimingFunction: "ease-in-out",
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}
