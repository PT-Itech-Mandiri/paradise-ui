import * as React from "react";
import { Text, type TextProps, View, type ViewProps } from "react-native";
import { letters, useTheme } from "@/registry/paradise/lib/theme";

/** One subject on its own ground. Put rows and lines inside it, not another card. */
export function Card({ style, ...props }: ViewProps) {
  const t = useTheme();
  return (
    <View
      style={[
        {
          minWidth: 0,
          borderRadius: t.radius.box,
          ...t.line.box,
          borderStyle: "solid",
          borderColor: t.colors.edge,
          backgroundColor: t.colors.card,
          boxShadow: t.shadow.box,
        },
        style,
      ]}
      {...props}
    />
  );
}
/** Title and text on one side, `CardAction` on the other. */
export function CardHeader({ style, children, ...props }: ViewProps) {
  const t = useTheme();
  const all = React.Children.toArray(children);
  const action = (n: React.ReactNode) => React.isValidElement(n) && n.type === CardAction;
  const round = Math.max(0, t.radius.box - (t.line.box.borderWidth ?? 0));
  return (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          columnGap: 12,
          minHeight: t.size.hSm + t.size.padBox * 0.9,
          paddingHorizontal: t.boxPad,
          paddingVertical: t.size.padBox * 0.45,
          borderTopStartRadius: round,
          borderTopEndRadius: round,
          borderBottomWidth: t.line.boxHead,
          borderColor: t.colors.edge,
          backgroundColor: t.ink.boxHead,
        },
        style,
      ]}
      {...props}
    >
      <View style={{ flex: 1, minWidth: 0 }}>{all.filter((n) => !action(n))}</View>
      {all.filter(action)}
    </View>
  );
}
export function CardTitle({ style, ...props }: TextProps) {
  const t = useTheme();
  return (
    <Text
      accessibilityRole="header"
      style={[
        letters(t, {
          size: t.size.fsControl * 1.12,
          weight: t.letters.title,
          track: t.letters.track,
          lead: 1.25,
          font: "heading",
        }),
        style,
      ]}
      {...props}
    />
  );
}
export function CardText({ style, ...props }: TextProps) {
  const t = useTheme();
  return (
    <Text
      style={[letters(t, { size: t.size.fsSmall, ink: "mutedForeground", lead: 1.5 }), style]}
      {...props}
    />
  );
}
/** Buttons or a state at the end of the title. */
export function CardAction({ style, ...props }: ViewProps) {
  return <View style={[{ flexDirection: "row", alignItems: "center", gap: 6 }, style]} {...props} />;
}
/** Plain words inside become a paragraph. */
export function CardBody({ style, children, ...props }: ViewProps) {
  const t = useTheme();
  const words = React.Children.toArray(children).every((n) => typeof n !== "object");
  return (
    <View
      style={[
        { minWidth: 0, paddingHorizontal: t.boxPad, paddingTop: t.size.padBox * 0.5, paddingBottom: t.size.padBox },
        style,
      ]}
      {...props}
    >
      {words ? <Text style={letters(t, { size: 16, lead: 1.5 })}>{children}</Text> : children}
    </View>
  );
}
export function CardFooter({ style, ...props }: ViewProps) {
  const t = useTheme();
  return (
    <View
      style={[
        {
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 8,
          borderTopWidth: 1,
          borderColor: t.colors.border,
          paddingHorizontal: t.boxPad,
          paddingVertical: t.size.padBox * 0.6,
        },
        style,
      ]}
      {...props}
    />
  );
}
