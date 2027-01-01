import * as React from "react";
import { type StyleProp, Text, type ViewStyle } from "react-native";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { IconMinus, IconPlus } from "@/registry/paradise/lib/icons";
import { Press } from "@/registry/paradise/lib/press";
import { letters, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
import { useField } from "@/registry/paradise/ui/field";
import { InputGroup, InputGroupInput } from "@/registry/paradise/ui/input-group";

/** Without the crumbs of a sum of fractions. */
const tidy = (n: number) => Math.round(n * 1e9) / 1e9;
const read = (text: string) => {
  const n = Number(text.trim().replace(",", "."));
  return text.trim() === "" || Number.isNaN(n) ? null : n;
};
/** A number with steps. Arrows go by one, with Shift by ten. `unit` stands behind it. Hold a step to go on. */
export function NumberField({
  value: given,
  defaultValue = null,
  onValueChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  largeStep = 10,
  disabled,
  readOnly = false,
  invalid,
  unit,
  placeholder,
  accessibilityLabel,
  accessibilityHint,
  style,
}: {
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  largeStep?: number;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  unit?: string;
  placeholder?: string;
  /** Not needed inside a `Field` with a `FieldLabel`. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [value, set] = useKept<number | null>(given, defaultValue, onValueChange);
  const [draft, setDraft] = React.useState<string | null>(null);
  const field = useField({ accessibilityLabel, accessibilityHint, invalid, disabled });
  const label = field.props.accessibilityLabel;
  const within = (n: number) => tidy(Math.max(min, Math.min(max, n)));
  // Held down, a step comes again and again. It has to see the newest number.
  const now = React.useRef(value);
  React.useLayoutEffect(() => {
    now.current = value;
  });
  const go = (by: number) => {
    const next = within((now.current ?? 0) + by);
    setDraft(null);
    if (next === now.current) return false;
    now.current = next;
    set(next);
    feel("tick");
    return true;
  };
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const repeated = React.useRef(false);
  const stop = () => clearTimeout(timer.current);
  React.useEffect(() => stop, []);
  const text = draft ?? (value === null ? "" : String(tidy(value)));
  const off = field.disabled || readOnly;
  const stepper = (by: number, name: string, Icon: typeof IconPlus) => {
    const end = value !== null && (by > 0 ? value >= max : value <= min);
    const height = Math.max(t.size.hMd, TOUCH);
    return (
      <Press
        accessibilityRole="button"
        accessibilityLabel={label ? `${name} ${label}` : name}
        disabled={off || end}
        height={height}
        shifts={false}
        haptic={null}
        onPressIn={() => {
          repeated.current = false;
          const again = (wait: number) => {
            timer.current = setTimeout(() => {
              repeated.current = true;
              if (go(by)) again(60);
            }, wait);
          };
          again(450);
        }}
        onPressOut={stop}
        onPress={() => {
          if (!repeated.current) go(by);
          repeated.current = false;
        }}
        look={{ backgroundColor: t.colors.muted }}
        style={{
          width: TOUCH,
          alignSelf: "stretch",
          alignItems: "center",
          justifyContent: "center",
        }}
        {...web({ tabIndex: -1 })}
      >
        <Icon color={t.colors.mutedForeground} size={16} />
      </Press>
    );
  };
  return (
    <InputGroup
      invalid={field.invalid}
      disabled={field.disabled}
      readOnly={readOnly}
      style={[{ alignSelf: "stretch", overflow: "hidden" }, style]}
    >
      {stepper(-step, "Decrease", IconMinus)}
      <InputGroupInput
        accessibilityLabel={label}
        accessibilityHint={field.props.accessibilityHint}
        invalid={field.invalid}
        disabled={field.disabled}
        readOnly={readOnly}
        placeholder={placeholder}
        value={text}
        inputMode={min >= 0 ? "decimal" : "text"}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) =>
          !off && go(e.nativeEvent.actionName === "increment" ? step : -step)
        }
        onChangeText={(next) => {
          setDraft(next);
          const n = read(next);
          if (n !== null || next.trim() === "") set(n);
        }}
        onBlur={() => {
          const n = read(text);
          setDraft(null);
          const next = n === null ? null : within(n);
          if (next !== value) set(next);
        }}
        onKeyPress={(e) => {
          const key = e.nativeEvent.key;
          const big = (e.nativeEvent as unknown as { shiftKey?: boolean }).shiftKey;
          const by = big ? largeStep : step;
          const to =
            key === "ArrowUp"
              ? by
              : key === "ArrowDown"
                ? -by
                : key === "Home" && min > -Infinity
                  ? min - (value ?? 0)
                  : key === "End" && max < Infinity
                    ? max - (value ?? 0)
                    : null;
          if (to === null || off) return;
          e.preventDefault();
          go(to);
        }}
        textStyle={{
          paddingHorizontal: 4,
          fontVariant: ["tabular-nums"],
          textAlign: unit ? (t.rtl ? "left" : "right") : "center",
        }}
      />
      {unit && (
        <Text
          accessible={false}
          importantForAccessibility="no"
          {...web({ "aria-hidden": true })}
          style={[
            letters(t, { size: t.size.fsSmall, ink: "mutedForeground" }),
            { flex: 1, paddingStart: 4 },
          ]}
        >
          {unit}
        </Text>
      )}
      {stepper(step, "Increase", IconPlus)}
    </InputGroup>
  );
}
