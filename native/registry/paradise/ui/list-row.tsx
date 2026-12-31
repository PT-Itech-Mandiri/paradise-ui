import * as React from "react";
import { Text, View, type ViewProps } from "react-native";
import { dressed } from "@/registry/paradise/lib/children";
import { IconChevronRight } from "@/registry/paradise/lib/icons";
import { Press } from "@/registry/paradise/lib/press";
import { letters, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
import { FieldHelp, FieldItem, FieldLabel } from "@/registry/paradise/ui/field";

/** Rows with a line between them. Put it in a `Card`, or straight on the page. */
export function List({ style, children, ...props }: ViewProps) {
  const t = useTheme();
  const rows = React.Children.toArray(children);
  return (
    <View accessibilityRole="list" style={[{ minWidth: 0 }, style]} {...props}>
      {rows.map((row, i) => (
        <View
          key={React.isValidElement(row) ? row.key : i}
          {...web({ role: "listitem" })}
          style={i > 0 && { borderTopWidth: t.line.row, borderColor: t.colors.border }}
        >
          {row}
        </View>
      ))}
    </View>
  );
}
/** One line of a list. With `onPress` it leads somewhere, with `control` its words belong to a switch or a checkbox. */
export function ListRow({
  title,
  text,
  leading,
  trailing,
  control,
  onPress,
  chevron = Boolean(onPress),
  disabled,
  accessibilityHint,
}: {
  title: string;
  text?: string;
  /** An icon, an avatar or a picture. */
  leading?: React.ReactNode;
  /** A few words, a badge or a number. */
  trailing?: React.ReactNode;
  /** A `Switch` or a `Checkbox`. The whole row presses it. */
  control?: React.ReactElement;
  onPress?: () => void;
  chevron?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
}) {
  const t = useTheme();
  const row = {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: Math.max(t.size.hRow, TOUCH),
    paddingHorizontal: t.boxPad,
    paddingVertical: Math.max(6, t.size.padCell * 0.6),
  } as const;
  const front = dressed(leading, {
    color: t.colors.mutedForeground,
    size: 22,
    text: letters(t, { size: t.size.fsControl }),
  });
  // In a box of its own, so a badge stands in the middle of the row.
  const back = trailing != null && trailing !== false && (
    <View style={{ alignItems: "flex-end", flexShrink: 1 }}>
      {dressed(trailing, {
        color: t.colors.mutedForeground,
        size: 18,
        text: letters(t, { size: t.size.fsSmall }),
      })}
    </View>
  );
  const strong = letters(t, { size: t.size.fsControl + 1, weight: "600", lead: 1.35 });
  if (control)
    return (
      <FieldItem disabled={disabled} style={row}>
        {front}
        <View style={{ flex: 1, minWidth: 0 }}>
          <FieldLabel style={[strong, { flex: undefined, alignSelf: "flex-start" }]}>
            {title}
          </FieldLabel>
          {text && <FieldHelp>{text}</FieldHelp>}
        </View>
        {back}
        {control}
      </FieldItem>
    );
  const inside = (
    <>
      {front}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={strong}>{title}</Text>
        {text && (
          <Text style={letters(t, { size: t.size.fsSmall, ink: "mutedForeground" })}>{text}</Text>
        )}
      </View>
      {back}
      {chevron && (
        <View style={t.rtl && { transform: [{ scaleX: -1 }] }}>
          <IconChevronRight color={t.colors.mutedForeground} size={18} />
        </View>
      )}
    </>
  );
  return onPress ? (
    <Press
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      disabled={disabled}
      shifts={false}
      onPress={onPress}
      look={{ backgroundColor: t.colors.accent }}
      style={row}
    >
      {inside}
    </Press>
  ) : (
    <View accessible style={[row, disabled && { opacity: 0.5 }]}>
      {inside}
    </View>
  );
}
