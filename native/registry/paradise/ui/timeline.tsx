import * as React from "react";
import { Text, View, type ViewProps } from "react-native";
import { dressed } from "@/registry/paradise/lib/children";
import { type Colour, letters, useTheme } from "@/registry/paradise/lib/theme";

const TONE = {
  default: ["muted", "foreground"],
  primary: ["primary", "primaryForeground"],
  success: ["successSoft", "success"],
  warning: ["warningSoft", "warning"],
  destructive: ["destructiveSoft", "destructive"],
} satisfies Record<string, readonly [Colour, Colour]>;
const Last = React.createContext(false);
/** What happened, the newest first or last, on one line. */
export function Timeline({ children, style, ...props }: ViewProps) {
  const items = React.Children.toArray(children) as React.ReactElement[];
  return (
    <View role="list" style={[{ minWidth: 0 }, style]} {...props}>
      {items.map((item, i) => (
        <Last key={item.key} value={i === items.length - 1}>
          {item}
        </Last>
      ))}
    </View>
  );
}
export function TimelineItem({
  icon,
  title,
  time,
  tone = "default",
  children,
  style,
  ...props
}: ViewProps & {
  icon?: React.ReactNode;
  title: React.ReactNode;
  time?: string;
  tone?: keyof typeof TONE;
}) {
  const t = useTheme();
  const last = React.use(Last);
  const [back, ink] = TONE[tone];
  const color = t.colors[ink];
  const more = letters(t, { size: t.size.fsControl, ink: "mutedForeground" });
  const strong = letters(t, { size: t.size.fsControl, weight: "600", lead: 1.35 });
  return (
    <View
      role="listitem"
      style={[{ flexDirection: "row", gap: 12, paddingBottom: last ? 0 : 16 }, style]}
      {...props}
    >
      {!last && (
        <View
          style={{
            position: "absolute",
            top: 28,
            bottom: 0,
            start: 13,
            width: 2,
            backgroundColor: t.colors.border,
          }}
        />
      )}
      <View
        aria-hidden
        style={{
          width: 28,
          height: 28,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: t.ink.fillLine,
          backgroundColor: t.colors[back],
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon ? (
          dressed(icon, { color, size: 16, text: strong })
        ) : (
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
        )}
      </View>
      <View style={{ flex: 1, minWidth: 0, paddingTop: 2 }}>
        <View accessible>
          {typeof title === "string" ? <Text style={strong}>{title}</Text> : title}
          {time && (
            <Text
              style={[
                letters(t, { size: t.size.fsSmall, ink: "mutedForeground" }),
                { fontVariant: ["tabular-nums"] },
              ]}
            >
              {time}
            </Text>
          )}
        </View>
        {children ? (
          <View style={{ marginTop: 6 }}>
            {dressed(children, { color: t.colors.mutedForeground, size: 16, text: more })}
          </View>
        ) : null}
      </View>
    </View>
  );
}
