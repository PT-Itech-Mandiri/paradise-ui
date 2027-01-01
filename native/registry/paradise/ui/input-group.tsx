import * as React from "react";
import { type StyleProp, View, type ViewProps, type ViewStyle } from "react-native";
import { dressed } from "@/registry/paradise/lib/children";
import { letters, TOUCH, useTheme } from "@/registry/paradise/lib/theme";
import { Button, type ButtonProps } from "@/registry/paradise/ui/button";
import { useField } from "@/registry/paradise/ui/field";
import { Input, type InputProps } from "@/registry/paradise/ui/input";

type State = { focused: boolean; invalid: boolean; disabled: boolean; readOnly: boolean };
const Context = React.createContext<((next: Partial<State>) => void) | null>(null);
/** A field with an icon, a unit or a button inside its line. */
export function InputGroup({
  invalid,
  disabled,
  readOnly,
  style,
  children,
  ...props
}: ViewProps & { invalid?: boolean; disabled?: boolean; readOnly?: boolean }) {
  const t = useTheme();
  const [inner, setInner] = React.useState<State>({
    focused: false,
    invalid: false,
    disabled: false,
    readOnly: false,
  });
  const report = React.useCallback(
    (next: Partial<State>) =>
      setInner((s) =>
        Object.entries(next).some(([k, v]) => s[k as keyof State] !== v) ? { ...s, ...next } : s,
      ),
    [],
  );
  const wrong = invalid ?? inner.invalid;
  const off = disabled ?? inner.disabled;
  const kids = React.Children.toArray(children);
  return (
    <Context value={report}>
      <View
        style={[
          {
            minHeight: Math.max(t.size.hMd, TOUCH),
            minWidth: 0,
            flexDirection: "row",
            alignItems: "center",
            borderRadius: t.radius.field,
            ...t.line.field,
            borderStyle: "solid",
            borderColor: wrong ? t.colors.destructive : t.colors.input,
            backgroundColor: (readOnly ?? inner.readOnly) || off ? t.colors.muted : t.colors.card,
            boxShadow: t.shadow.field,
            opacity: off ? 0.5 : 1,
            outlineWidth: inner.focused ? 2 : 0,
            outlineOffset: 1,
            outlineColor: t.colors.ring,
            outlineStyle: "solid",
          },
          style,
        ]}
        {...props}
      >
        {kids.map((child, i) =>
          React.isValidElement<{ first?: boolean; last?: boolean }>(child) &&
          child.type === InputGroupAddon
            ? React.cloneElement(child, { first: i === 0, last: i === kids.length - 1 })
            : child,
        )}
      </View>
    </Context>
  );
}
export function InputGroupInput({
  style,
  onFocus,
  onBlur,
  invalid,
  disabled,
  readOnly,
  ...props
}: InputProps) {
  const report = React.use(Context);
  const field = useField({ invalid, disabled });
  React.useEffect(
    () => report?.({ invalid: field.invalid, disabled: field.disabled, readOnly: !!readOnly }),
    [report, field.invalid, field.disabled, readOnly],
  );
  return (
    <Input
      invalid={invalid}
      disabled={disabled}
      readOnly={readOnly}
      onFocus={(e) => {
        report?.({ focused: true });
        onFocus?.(e);
      }}
      onBlur={(e) => {
        report?.({ focused: false });
        onBlur?.(e);
      }}
      // The group draws the box, the ring and what is off.
      style={[
        {
          flex: 1,
          minWidth: 0,
          minHeight: 0,
          alignSelf: "stretch",
          borderWidth: 0,
          borderTopWidth: 0,
          borderBottomWidth: 0,
          borderStartWidth: 0,
          borderEndWidth: 0,
          borderRadius: 0,
          backgroundColor: "transparent",
          boxShadow: undefined,
          outlineWidth: 0,
          opacity: 1,
        },
        style,
      ]}
      {...props}
    />
  );
}
/** Text or an icon at either end. */
export function InputGroupAddon({
  first,
  last,
  small = false,
  children,
  style,
  ...props
}: ViewProps & { first?: boolean; last?: boolean; small?: boolean }) {
  const t = useTheme();
  return (
    <View
      style={[
        {
          flexShrink: 0,
          flexDirection: "row",
          alignItems: "center",
          gap: 4,
          paddingStart: first ? t.size.padField : 0,
          paddingEnd: last ? t.size.padField : 0,
        },
        style,
      ]}
      {...props}
    >
      {dressed(children, {
        color: t.colors.mutedForeground,
        size: 18,
        text: letters(t, { size: small ? t.size.fsSmall : t.size.fsControl }),
      })}
    </View>
  );
}
export function InputGroupButton({
  size = "icon-sm",
  variant = "ghost",
  style,
  ...props
}: Omit<ButtonProps, "style"> & { style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <Button
      size={size}
      variant={variant}
      style={[{ marginHorizontal: 4, borderRadius: t.radius.item }, style]}
      {...props}
    />
  );
}
