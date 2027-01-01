import * as React from "react";
import {
  type StyleProp,
  TextInput,
  useWindowDimensions,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { useTheme } from "@/registry/paradise/lib/theme";
import { Button, type ButtonProps } from "@/registry/paradise/ui/button";
import { Field, FieldError } from "@/registry/paradise/ui/field";

/** The kinds of mistake a browser knows by these names. */
export type Mistake = "valueMissing" | "patternMismatch" | "tooShort" | "tooLong" | "customError";
type Values = Record<string, unknown>;
type Asked = {
  value: unknown;
  disabled: boolean;
  /** The words of what is wrong, or null. */
  check: (values: Values) => string | null;
  focus: () => void;
  shake: () => void;
};
type State = {
  errors?: Record<string, string>;
  /** Someone pressed send. From then on a field says at once what is wrong. */
  tried: boolean;
  submit: () => void;
  join: (name: string, field: React.RefObject<Asked>) => () => void;
  values: () => Values;
};
const Context = React.createContext<State | null>(null);
function useForm() {
  const c = React.use(Context);
  if (!c) throw new Error("This belongs inside a Form");
  return c;
}
/**
 * Checks its fields, goes to the first wrong one and takes errors from a server through `errors`. A phone has no form of its
 * own, so each question stands in a `FormField`.
 */
export function Form({
  errors,
  onFormSubmit,
  style,
  ...props
}: ViewProps & {
  /** Errors by name of the field, from your server. */
  errors?: Record<string, string>;
  onFormSubmit?: (values: Values) => void;
}) {
  const t = useTheme();
  const fields = React.useRef(new Map<string, React.RefObject<Asked>>());
  const [tried, setTried] = React.useState(false);
  const join = React.useCallback((name: string, field: React.RefObject<Asked>) => {
    fields.current.set(name, field);
    return () => void fields.current.delete(name);
  }, []);
  const values = () =>
    Object.fromEntries(
      [...fields.current]
        .filter(([, f]) => !f.current.disabled)
        .map(([name, f]) => [name, f.current.value]),
    );
  const submit = () => {
    setTried(true);
    const now = values();
    const wrong = [...fields.current.values()].filter(
      (f) => !f.current.disabled && f.current.check(now) !== null,
    );
    if (!wrong.length) return onFormSubmit?.(now);
    feel("error");
    wrong.forEach((f) => f.current.shake());
    wrong[0]?.current.focus();
  };
  // Those a server found wrong shake too.
  React.useEffect(() => {
    for (const name of Object.keys(errors ?? {})) fields.current.get(name)?.current.shake();
  }, [errors]);
  return (
    <Context value={{ errors, tried, submit, join, values }}>
      <View style={[{ alignSelf: "stretch", gap: t.size.gapBox }, style]} {...props} />
    </Context>
  );
}
type Rules<Value> = {
  required?: boolean;
  /** The whole of the text has to fit. */
  pattern?: string | RegExp;
  minLength?: number;
  maxLength?: number;
  /** Your own check. The words of what is wrong, or null. */
  validate?: (value: Value, values: Values) => string | null | undefined;
};
export function mistakeIn<Value>(
  value: Value,
  values: Values,
  { required, pattern, minLength, maxLength, validate }: Rules<Value>,
): [Mistake, string] | null {
  const text = typeof value === "string" ? value : null;
  const empty =
    value === undefined || value === null || value === false || (text !== null && text === "");
  if (required && empty) return ["valueMissing", "Fill this in"];
  if (text && pattern) {
    const source = typeof pattern === "string" ? pattern : pattern.source;
    if (!new RegExp(`^(?:${source})$`).test(text)) return ["patternMismatch", "Write it as asked"];
  }
  if (text && minLength !== undefined && text.length < minLength)
    return ["tooShort", `At least ${minLength} characters`];
  if (text && maxLength !== undefined && text.length > maxLength)
    return ["tooLong", `At most ${maxLength} characters`];
  const own = validate?.(value, values);
  return own ? ["customError", own] : null;
}
export type FormControl<Value> = {
  value: Value;
  set: (value: Value) => void;
  invalid: boolean;
  /** Spread on an `Input` or a `Textarea`. */
  input: {
    ref: React.Ref<React.ComponentRef<typeof TextInput>>;
    value: string;
    onChangeText: (text: string) => void;
    onSubmitEditing: () => void;
    disabled: boolean | undefined;
  };
};
/** One question of the form, with its rules. It shows what is wrong by itself. */
export function FormField<Value = string>({
  name,
  value: given,
  defaultValue = "" as Value,
  onValueChange,
  messages,
  disabled,
  reserve = false,
  style,
  children,
  ...rules
}: Rules<Value> & {
  name: string;
  value?: Value;
  defaultValue?: Value;
  onValueChange?: (value: Value) => void;
  /** Your words for each kind of mistake. */
  messages?: Partial<Record<Mistake, string>>;
  disabled?: boolean;
  /** Keeps the line of the error free, so nothing jumps. */
  reserve?: boolean;
  style?: StyleProp<ViewStyle>;
  children: (control: FormControl<Value>) => React.ReactNode;
}) {
  const t = useTheme();
  const form = useForm();
  const [value, keep] = useKept(given, defaultValue, onValueChange);
  // An error of the server goes when the answer changes, and comes back with new errors.
  const [answered, setAnswered] = React.useState<object>();
  const server = answered === form.errors ? undefined : form.errors?.[name];
  const own = form.tried && !disabled ? mistakeIn(value, form.values(), rules) : null;
  // The value of this draw, which the form may not have heard yet.
  const local = own && (messages?.[own[0]] ?? own[1]);
  const error = server ?? local ?? undefined;
  const input = React.useRef<React.ComponentRef<typeof TextInput>>(null);
  const x = useSharedValue(0);
  const asked = React.useRef<Asked>(null as never);
  React.useImperativeHandle(asked, () => ({
    value,
    disabled: !!disabled,
    check: (values) => {
      const m = mistakeIn(value, values, rules);
      return m && (messages?.[m[0]] ?? m[1]);
    },
    focus: () => input.current?.focus?.(),
    shake: () => {
      if (t.still) return;
      x.set(withSequence(...[-6, 5, -3, 2, 0].map((to) => withTiming(to, { duration: 60 }))));
    },
  }));
  const { join, submit } = form;
  React.useEffect(() => join(name, asked), [join, name]);
  const moved = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  const set = (next: Value) => {
    setAnswered(form.errors);
    asked.current.value = next;
    keep(next);
  };
  return (
    <Animated.View style={[moved, style]}>
      <Field invalid={!!error} disabled={disabled}>
        {children({
          value,
          set,
          invalid: !!error,
          input: {
            ref: input,
            value: String(value ?? ""),
            onChangeText: (text) => set(text as Value),
            onSubmitEditing: submit,
            disabled,
          },
        })}
        {(reserve || !!error) && <FieldError reserve={reserve}>{error}</FieldError>}
      </Field>
    </Animated.View>
  );
}
/** Sends the form. */
export function FormSubmit({ onPress, ...props }: ButtonProps) {
  const { submit } = useForm();
  return (
    <Button
      onPress={(e) => {
        onPress?.(e);
        submit();
      }}
      {...props}
    />
  );
}
export function FormActions({ style, ...props }: ViewProps) {
  const wide = useWindowDimensions().width >= 640;
  return (
    <View
      style={[
        { gap: 8, flexDirection: wide ? "row" : "column-reverse" },
        wide && { justifyContent: "flex-end" },
        style,
      ]}
      {...props}
    />
  );
}
