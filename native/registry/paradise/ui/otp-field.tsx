import * as React from "react";
import { type StyleProp, Text, TextInput, View, type ViewStyle } from "react-native";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { letters, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
import { useField } from "@/registry/paradise/ui/field";

const NOT = {
  numeric: /\D/g,
  alpha: /[^a-z]/gi,
  alphanumeric: /[^a-z0-9]/gi,
  none: /\s/g,
};
/**
 * The code from a message. It can be pasted whole, and a phone offers it by itself. One field lies over the boxes, so pasting,
 * filling in and a screen reader see one code.
 */
export function OtpField({
  length = 6,
  split,
  value: given,
  defaultValue = "",
  onValueChange,
  onValueComplete,
  validationType = "numeric",
  disabled,
  invalid,
  autoFocus,
  accessibilityLabel,
  accessibilityHint,
  style,
}: {
  length?: number;
  split?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The last character is there. */
  onValueComplete?: (value: string) => void;
  validationType?: keyof typeof NOT;
  disabled?: boolean;
  invalid?: boolean;
  autoFocus?: boolean;
  /** Not needed inside a `Field` with a `FieldLabel`. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [value, set] = useKept(given, defaultValue, onValueChange);
  const [on, setOn] = React.useState(false);
  const field = useField({ accessibilityLabel, accessibilityHint, invalid, disabled });
  const height = Math.max(TOUCH, t.size.hLg * 1.05);
  const active = Math.min(value.length, length - 1);
  return (
    <View
      // A code is read from the left in every language.
      style={[
        { direction: "ltr", alignSelf: "stretch", minHeight: height },
        field.disabled && { opacity: 0.5 },
        style,
      ]}
    >
      <View
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        {...web({ "aria-hidden": true })}
        style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
      >
        {Array.from({ length }, (_, i) => (
          <React.Fragment key={i}>
            {split !== undefined && i > 0 && i % split === 0 && (
              <View
                style={{
                  width: 10,
                  height: 2,
                  borderRadius: 1,
                  backgroundColor: t.colors.input,
                }}
              />
            )}
            <View
              testID="otp-cell"
              style={{
                flex: 1,
                maxWidth: 48,
                minWidth: 0,
                height,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: t.radius.field,
                ...t.line.field,
                borderStyle: "solid",
                borderColor: field.invalid ? t.colors.destructive : t.colors.input,
                backgroundColor: field.disabled ? t.colors.muted : t.colors.card,
                boxShadow: t.shadow.field,
                outlineWidth: on && i === active ? 2 : 0,
                outlineOffset: 1,
                outlineColor: t.colors.ring,
                outlineStyle: "solid",
              }}
            >
              <Text
                style={[letters(t, { size: 18, weight: "700" }), { fontVariant: ["tabular-nums"] }]}
              >
                {value[i] ?? ""}
              </Text>
            </View>
          </React.Fragment>
        ))}
      </View>
      <TextInput
        {...field.props}
        editable={!field.disabled}
        aria-disabled={field.disabled || undefined}
        autoFocus={autoFocus}
        value={value}
        maxLength={length}
        inputMode={validationType === "numeric" ? "numeric" : "text"}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        keyboardAppearance={t.mode}
        caretHidden
        selection={{ start: value.length, end: value.length }}
        underlineColorAndroid="transparent"
        onFocus={() => setOn(true)}
        onBlur={() => setOn(false)}
        onChangeText={(text) => {
          const next = text.replace(NOT[validationType], "").slice(0, length);
          if (next === value) return;
          feel("tick");
          set(next);
          if (next.length === length) onValueComplete?.(next);
        }}
        style={[
          {
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            // Not seen, but there: a long press still offers to paste.
            color: "transparent",
            backgroundColor: "transparent",
            fontSize: 16,
          },
          web({ outlineStyle: "none", caretColor: "transparent" }),
        ]}
      />
    </View>
  );
}
