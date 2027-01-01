import * as React from "react";
import {
  Platform,
  type StyleProp,
  TextInput,
  type TextInputProps,
  type TextStyle,
  View,
  type ViewStyle,
} from "react-native";
import { FONTS, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
import { useField } from "@/registry/paradise/ui/field";

export type InputProps = Omit<TextInputProps, "style" | "editable"> & {
  ref?: React.Ref<React.ComponentRef<typeof TextInput>>;
  disabled?: boolean;
  invalid?: boolean;
  /** Of the box. The letters follow the theme. */
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};
export function Input({
  disabled,
  invalid,
  readOnly,
  style,
  textStyle,
  onFocus,
  onBlur,
  accessibilityLabel,
  accessibilityHint,
  multiline,
  ...props
}: InputProps) {
  const t = useTheme();
  const [on, setOn] = React.useState(false);
  const field = useField({ accessibilityLabel, accessibilityHint, invalid, disabled });
  return (
    <View
      style={[
        {
          minHeight: Math.max(t.size.hMd, TOUCH),
          borderRadius: t.radius.field,
          ...t.line.field,
          borderStyle: "solid",
          borderColor: field.invalid ? t.colors.destructive : t.colors.input,
          backgroundColor: readOnly || field.disabled ? t.colors.muted : t.colors.card,
          boxShadow: t.shadow.field,
          opacity: field.disabled ? 0.5 : 1,
          // The ring of the web, a line with a gap, so it shows on every ground.
          outlineWidth: on ? 2 : 0,
          outlineOffset: 1,
          outlineColor: t.colors.ring,
          outlineStyle: "solid",
        },
        style,
      ]}
    >
      <TextInput
        editable={!field.disabled && !readOnly}
        readOnly={readOnly}
        aria-disabled={field.disabled || undefined}
        multiline={multiline}
        placeholderTextColor={t.colors.mutedForeground}
        selectionColor={t.colors.primary}
        cursorColor={t.colors.primary}
        keyboardAppearance={t.mode}
        underlineColorAndroid="transparent"
        onFocus={(e) => {
          setOn(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setOn(false);
          onBlur?.(e);
        }}
        {...field.props}
        style={[
          {
            flex: 1,
            minWidth: 0,
            paddingHorizontal: t.size.padField,
            paddingVertical: 8,
            // Sixteen, as the web takes on a phone. No line height: iOS then puts the words too low.
            fontSize: 16,
            ...(FONTS.sans ? { fontFamily: FONTS.sans } : null),
            fontWeight: "400",
            color: t.colors.foreground,
            textAlign: Platform.OS !== "web" ? "start" : t.rtl ? "right" : "left",
            textAlignVertical: multiline ? "top" : "center",
          },
          web({ outlineStyle: "none" }),
          textStyle,
        ]}
        {...props}
      />
    </View>
  );
}
