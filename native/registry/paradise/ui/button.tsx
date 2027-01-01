import * as React from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";
import { dressed } from "@/registry/paradise/lib/children";
import type { Feel } from "@/registry/paradise/lib/feel";
import { Press } from "@/registry/paradise/lib/press";
import { type Colour, letters, useTheme } from "@/registry/paradise/lib/theme";
import { Spinner } from "@/registry/paradise/ui/spinner";

type Variant = "default" | "secondary" | "outline" | "ghost" | "destructive" | "link";
type Size = "sm" | "default" | "lg" | "icon-sm" | "icon" | "icon-lg";
const PAINT: Record<Variant, { back: Colour | null; press: Colour | null; ink: Colour }> = {
  default: { back: "primary", press: "primaryHover", ink: "primaryForeground" },
  secondary: { back: "secondary", press: "secondaryHover", ink: "secondaryForeground" },
  outline: { back: "card", press: "accent", ink: "cardForeground" },
  ghost: { back: null, press: "accent", ink: "foreground" },
  destructive: { back: "destructiveSoft", press: "destructiveSoftHover", ink: "destructive" },
  link: { back: null, press: null, ink: "link" },
};
export type ButtonProps = Omit<
  React.ComponentProps<typeof Press>,
  "look" | "height" | "shifts" | "style"
> & {
  variant?: Variant;
  size?: Size;
  /** Keeps the width, and tells a screen reader that it is busy. */
  loading?: boolean;
  /** What the hand feels. null is nothing. */
  haptic?: Feel | null;
  style?: StyleProp<ViewStyle>;
};
/** Busy: it can still be found and read, but a press does nothing. */
const idle = () => {};
export function Button({
  variant = "default",
  size = "default",
  loading = false,
  disabled,
  haptic = "press",
  style,
  children,
  ...props
}: ButtonProps) {
  const t = useTheme();
  const paint = PAINT[variant];
  const color = t.colors[paint.ink];
  // The outlined one is made of what a raised part without paint is made of.
  const back =
    variant === "outline" ? t.ink.raise : paint.back ? t.colors[paint.back] : "transparent";
  const raised = variant !== "ghost" && variant !== "link";
  const cap = raised ? t.cap(back) : null;
  const small = size === "sm" || size === "icon-sm";
  const large = size === "lg" || size === "icon-lg";
  const height = small ? t.size.hSm : large ? t.size.hLg : t.size.hMd;
  const square = size.startsWith("icon");
  const pad = t.size.padControl * (small ? 0.75 : large ? 1.4 : 1);
  const icon = square && large ? 22 : small ? 16 : large ? 20 : 18;
  const words = letters(t, {
    size: small ? t.size.fsSmall : large ? 16 : t.size.fsControl,
    weight: t.letters.label,
    lead: 1.3,
  });
  const gap = small ? 6 : large ? 10 : 8;
  const pieces = dressed(children, {
    color,
    size: icon,
    text: {
      ...words,
      textAlign: "center",
      ...(variant === "link" && { textDecorationLine: "underline" }),
    },
  });
  const box: ViewStyle =
    variant === "link"
      ? { minHeight: height }
      : {
          minHeight: height,
          minWidth: height,
          paddingHorizontal: square ? 0 : pad,
          paddingVertical: square ? 0 : 4,
          borderRadius: t.radius.control,
          borderWidth: t.line.control,
          borderColor:
            variant === "outline" ? t.colors.edge : raised ? t.ink.fillLine : "transparent",
          backgroundColor: back,
          boxShadow: cap?.up || undefined,
        };
  return (
    <Press
      accessibilityRole="button"
      aria-busy={loading || undefined}
      aria-disabled={disabled || loading || undefined}
      // Busy is not greyed out, it only takes no second press.
      disabled={disabled}
      height={height}
      haptic={loading ? null : haptic}
      shifts={raised && !loading}
      look={
        loading
          ? undefined
          : {
              ...(paint.press && { backgroundColor: t.colors[paint.press] }),
              ...(cap?.down && { boxShadow: cap.down }),
              ...(variant === "link" && { opacity: 0.7 }),
            }
      }
      style={[{ alignItems: "center", justifyContent: "center" }, box, style]}
      {...props}
      {...(loading && { onPress: idle, onLongPress: undefined })}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap,
          opacity: loading ? 0 : 1,
        }}
      >
        {pieces}
      </View>
      {loading && (
        <View
          style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center" }}
        >
          <Spinner color={color} size={icon} />
        </View>
      )}
    </Press>
  );
}
