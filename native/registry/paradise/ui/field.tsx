import * as React from "react";
import {
  Pressable,
  type StyleProp,
  Text,
  type TextProps,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import { dressed, wordsOf } from "@/registry/paradise/lib/children";
import { IconAlertCircle, type IconProps } from "@/registry/paradise/lib/icons";
import { letters, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";

type Said = "label" | "help" | "error";
type Value = {
  id: string;
  invalid: boolean;
  disabled: boolean;
  said: Partial<Record<Said, string>>;
  say: (what: Said, words: string) => () => void;
  /** Pressing the words beside a switch presses the switch. */
  press: React.RefObject<(() => void) | null>;
  row: boolean;
};
const Context = React.createContext<Value | null>(null);
function useProvide(invalid: boolean, disabled: boolean, row: boolean): Value {
  const id = React.useId();
  const [said, set] = React.useState<Value["said"]>({});
  const press = React.useRef<(() => void) | null>(null);
  const say = React.useCallback((what: Said, words: string) => {
    set((s) => ({ ...s, [what]: words }));
    return () => set((s) => ({ ...s, [what]: undefined }));
  }, []);
  return React.useMemo(
    () => ({ id, invalid, disabled, said, say, press, row }),
    [id, invalid, disabled, said, say, row],
  );
}
/** Gives its words to the control, because a phone has no tie between a label and a field. */
function useSay(what: Said, children: React.ReactNode, on = true) {
  const c = React.use(Context);
  const words = on ? wordsOf(children) : "";
  const say = c?.say;
  React.useEffect(() => (words ? say?.(what, words) : undefined), [say, what, words]);
  return c;
}
/** For a control inside a field: what is read aloud, and whether it is wrong or off. */
export function useField(own: {
  accessibilityLabel?: string;
  accessibilityHint?: string;
  invalid?: boolean;
  disabled?: boolean | null;
}) {
  const c = React.use(Context);
  const invalid = own.invalid ?? c?.invalid ?? false;
  const about = [invalid ? c?.said.error : undefined, c?.said.help].filter(Boolean).join(". ");
  return {
    invalid,
    disabled: own.disabled ?? c?.disabled ?? false,
    press: c?.press,
    props: {
      accessibilityLabel: own.accessibilityLabel ?? c?.said.label,
      accessibilityHint: own.accessibilityHint ?? (about || undefined),
      ...web({
        "aria-invalid": invalid || undefined,
        "aria-describedby":
          c &&
          [invalid && c.said.error && `${c.id}-error`, c.said.help && `${c.id}-help`]
            .filter(Boolean)
            .join(" "),
      }),
    },
  };
}
/** One question of a form: label, control, help and error, read together by a screen reader. */
export function Field({
  invalid = false,
  disabled = false,
  style,
  ...props
}: ViewProps & { invalid?: boolean; disabled?: boolean }) {
  const value = useProvide(invalid, disabled, false);
  return (
    <Context value={value}>
      <View style={[{ gap: 6, minWidth: 0 }, style]} {...props} />
    </Context>
  );
}
export function FieldLabel({
  optional = false,
  children,
  style,
  ...props
}: TextProps & { optional?: boolean }) {
  const t = useTheme();
  const c = useSay("label", children);
  return (
    <Text
      // The control says it already.
      accessible={false}
      importantForAccessibility="no"
      style={[
        letters(t, { size: t.size.fsControl, weight: c?.row ? "500" : "600" }),
        { alignSelf: "flex-start" },
        c?.row && { flex: 1, alignSelf: "center" },
        c?.disabled && { opacity: 0.6 },
        style,
      ]}
      {...props}
    >
      {children}
      {optional && (
        <Text style={{ fontWeight: "400", color: t.colors.mutedForeground }}> (optional)</Text>
      )}
    </Text>
  );
}
export function FieldHelp({ children, style, ...props }: TextProps) {
  const t = useTheme();
  const c = useSay("help", children);
  return (
    <Text
      nativeID={c ? `${c.id}-help` : undefined}
      style={[letters(t, { size: t.size.fsSmall, ink: "mutedForeground", lead: 1.5 }), style]}
      {...props}
    >
      {children}
    </Text>
  );
}
/** Shows by itself when the field is wrong, and is read aloud then. `reserve` keeps its line free, so nothing jumps. */
export function FieldError({
  reserve = false,
  children,
  style,
  ...props
}: Omit<TextProps, "style"> & { reserve?: boolean; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const wrong = React.use(Context)?.invalid ?? true;
  const c = useSay("error", children, wrong);
  const text = letters(t, { size: t.size.fsSmall, weight: "500", ink: "destructive", lead: 1.5 });
  return (
    <View
      accessibilityLiveRegion="polite"
      style={reserve && { minHeight: text.lineHeight }}
      nativeID={c ? `${c.id}-error` : undefined}
    >
      {wrong && (
        <View style={[{ flexDirection: "row", gap: 6 }, style]}>
          {dressed(children, {
            color: t.colors.destructive,
            size: t.size.fsSmall * 1.1,
            text,
            props,
          })}
        </View>
      )}
    </View>
  );
}
/** Before the words of an error, for a form where the colour alone is easy to miss. */
export function FieldErrorIcon({ color, size }: IconProps) {
  const t = useTheme();
  // As high as the first line of the words.
  return (
    <View style={{ height: t.size.fsSmall * 1.5, justifyContent: "center" }}>
      <IconAlertCircle color={color} size={size} />
    </View>
  );
}
/** A checkbox, radio or switch with its words. The words can be pressed too. */
export function FieldItem({
  invalid = false,
  disabled = false,
  style,
  ...props
}: ViewProps & { invalid?: boolean; disabled?: boolean }) {
  const value = useProvide(invalid, disabled, true);
  return (
    <Context value={value}>
      <Pressable
        accessible={false}
        {...web({ tabIndex: -1 })}
        disabled={disabled}
        onPress={() => value.press.current?.()}
        style={[
          { flexDirection: "row", alignItems: "center", gap: 10, minHeight: TOUCH, minWidth: 0 },
          style,
        ]}
        {...props}
      />
    </Context>
  );
}
