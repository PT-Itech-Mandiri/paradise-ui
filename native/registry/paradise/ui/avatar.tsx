import * as React from "react";
import { Image, type StyleProp, Text, View, type ViewStyle } from "react-native";
import { OWN_SIZE } from "@/registry/paradise/lib/children";
import { letters, useTheme } from "@/registry/paradise/lib/theme";

const TONES = [
  ["infoSoft", "info"],
  ["successSoft", "success"],
  ["warningSoft", "warning"],
  ["destructiveSoft", "destructive"],
] as const;
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => Array.from(w)[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
const SIZE = { sm: [28, 11], md: [36, 12], lg: [48, 16], xl: [72, 20] } as const;
/** A face, or the first letters of the name in a colour that stays with that name. */
export function Avatar({
  name,
  src,
  size = "md",
  status,
  style,
}: {
  name: string;
  src?: string;
  size?: keyof typeof SIZE;
  status?: "online" | "away";
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [gone, setGone] = React.useState<string>();
  const [wide, font] = SIZE[size];
  const tone = Array.from(name).reduce((n, c) => n + (c.codePointAt(0) ?? 0), 0) % TONES.length;
  const [back, ink] = TONES[tone] ?? TONES[0];
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={status ? `${name}, ${status}` : name}
      style={[{ width: wide, height: wide, flexShrink: 0, borderRadius: wide }, style]}
    >
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: wide,
          borderWidth: 1,
          borderColor: t.ink.fillLine,
          backgroundColor: t.colors[back],
        }}
      >
        <Text
          // The circle does not grow, so the letters stop where they still fit.
          maxFontSizeMultiplier={1.2}
          style={letters(t, { size: font, weight: "700", ink, lead: 1.3 })}
        >
          {initials(name)}
        </Text>
      </View>
      {src && src !== gone && (
        <Image
          source={{ uri: src }}
          accessible={false}
          onError={() => setGone(src)}
          style={{ position: "absolute", width: wide, height: wide, borderRadius: wide }}
        />
      )}
      {status && (
        <View
          style={{
            position: "absolute",
            end: 0,
            bottom: 0,
            width: wide * 0.28,
            height: wide * 0.28,
            borderRadius: wide,
            backgroundColor: t.colors[status === "online" ? "success" : "warning"],
            boxShadow: `0px 0px 0px 2px ${t.colors.card}`,
          }}
        />
      )}
    </View>
  );
}
OWN_SIZE.add(Avatar);
/** Faces over each other, and how many more there are. */
export function AvatarGroup({
  names,
  max = 4,
  size = "md",
  style,
}: {
  names: readonly string[];
  max?: number;
  size?: keyof typeof SIZE;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const more = names.length - max;
  const [wide, font] = SIZE[size];
  const ring = { boxShadow: `0px 0px 0px 2px ${t.colors.card}` };
  return (
    <View style={[{ flexDirection: "row" }, style]}>
      {names.slice(0, max).map((n, i) => (
        <Avatar key={n} name={n} size={size} style={[ring, i > 0 && { marginStart: -8 }]} />
      ))}
      {more > 0 && (
        <View
          accessible
          accessibilityLabel={`and ${more} more`}
          style={{
            ...ring,
            marginStart: -8,
            width: wide,
            height: wide,
            borderRadius: wide,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: t.colors.muted,
          }}
        >
          <Text
            maxFontSizeMultiplier={1.2}
            style={letters(t, { size: font, weight: "700", lead: 1.3 })}
          >
            +{more}
          </Text>
        </View>
      )}
    </View>
  );
}
OWN_SIZE.add(AvatarGroup);
