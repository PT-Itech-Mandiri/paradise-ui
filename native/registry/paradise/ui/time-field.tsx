import * as React from "react";
import { Platform, type StyleProp, Text, View, type ViewStyle } from "react-native";
import { useKept } from "@/registry/paradise/lib/children";
import { IconClock } from "@/registry/paradise/lib/icons";
import { Press } from "@/registry/paradise/lib/press";
import { letters, TOUCH, useTheme } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/registry/paradise/ui/drawer";
import { DrumPicker } from "@/registry/paradise/ui/drum-picker";
import { useField } from "@/registry/paradise/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/paradise/ui/input-group";

const two = (n: number) => String(n).padStart(2, "0");
const HOURS = Array.from({ length: 24 }, (_, i) => ({ value: two(i), label: two(i) }));
/** "8", "830", "8.30" and "08:30" are all times. Anything else is null. */
export function readTime(text: string) {
  const m = /^\s*(\d{1,2})(?:[:.\s]?(\d{2}))?\s*$/.exec(text);
  const hour = Number(m?.[1]);
  const minute = Number(m?.[2] ?? 0);
  return m && hour < 24 && minute < 60 ? `${two(hour)}:${two(minute)}` : null;
}
type Props = {
  /** "HH:MM", or "" for none. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Outside these two it is marked wrong. */
  min?: string;
  max?: string;
  /** In seconds, as on the web: 900 goes by quarters of an hour. */
  step?: number;
  zone?: string;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  /** Not needed inside a `Field` with a `FieldLabel`. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};
/** Hours and minutes: typed in a browser, on two drums on a phone. */
export function TimeField({
  value: given,
  defaultValue = "",
  onValueChange,
  min,
  max,
  step = 60,
  zone,
  disabled,
  readOnly = false,
  invalid,
  accessibilityLabel,
  accessibilityHint,
  style,
}: Props) {
  const [value, set] = useKept(given, defaultValue, onValueChange);
  const field = useField({ accessibilityLabel, accessibilityHint, invalid, disabled });
  const outside = !!value && ((!!min && value < min) || (!!max && value > max));
  const wrong = field.invalid || outside;
  const every = Math.max(1, Math.round(step / 60));
  const label = field.props.accessibilityLabel ?? "Time";
  return (
    <InputGroup
      invalid={wrong}
      disabled={field.disabled}
      readOnly={readOnly}
      // Wide enough for the time. A zone takes more, so give it more.
      style={[{ width: zone ? 208 : 160, maxWidth: "100%" }, style]}
    >
      <InputGroupAddon>
        <IconClock />
      </InputGroupAddon>
      {Platform.OS === "web" ? (
        <Typed
          value={value}
          set={set}
          every={every}
          label={label}
          hint={field.props.accessibilityHint}
          invalid={wrong}
          disabled={field.disabled}
          readOnly={readOnly}
        />
      ) : (
        <Wheels
          value={value}
          set={set}
          every={every}
          label={label}
          hint={field.props.accessibilityHint}
          off={field.disabled || readOnly}
        />
      )}
      {zone && <InputGroupAddon small>{zone}</InputGroupAddon>}
    </InputGroup>
  );
}
type Inner = {
  value: string;
  set: (value: string) => void;
  every: number;
  label: string;
  hint?: string;
};
function Typed({
  value,
  set,
  every,
  label,
  hint,
  invalid,
  disabled,
  readOnly,
}: Inner & { invalid: boolean; disabled: boolean; readOnly: boolean }) {
  const [draft, setDraft] = React.useState<string | null>(null);
  const done = () => {
    if (draft === null) return;
    const next = draft.trim() === "" ? "" : readTime(draft);
    setDraft(null);
    if (next !== null && next !== value) set(next);
  };
  return (
    <InputGroupInput
      accessibilityLabel={label}
      accessibilityHint={hint}
      invalid={invalid}
      disabled={disabled}
      readOnly={readOnly}
      placeholder="--:--"
      inputMode="numeric"
      maxLength={5}
      value={draft ?? value}
      onChangeText={setDraft}
      onBlur={done}
      onSubmitEditing={done}
      onKeyPress={(e) => {
        const key = e.nativeEvent.key;
        const by = key === "ArrowUp" ? every : key === "ArrowDown" ? -every : 0;
        if (!by || readOnly) return;
        e.preventDefault();
        const [h = 0, m = 0] = (readTime(draft ?? value) ?? "00:00").split(":").map(Number);
        const all = (h * 60 + m + by + 1440) % 1440;
        setDraft(null);
        set(`${two(Math.floor(all / 60))}:${two(all % 60)}`);
      }}
      textStyle={{ fontVariant: ["tabular-nums"] }}
    />
  );
}
function Wheels({ value, set, every, label, hint, off }: Inner & { off: boolean }) {
  const t = useTheme();
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState({ hour: "00", minute: "00" });
  const minutes = React.useMemo(() => {
    const list = Array.from({ length: Math.ceil(60 / every) }, (_, i) => two(i * every));
    // A time from elsewhere may lie between two steps.
    if (!list.includes(draft.minute)) list.push(draft.minute);
    return list.sort().map((m) => ({ value: m, label: m }));
  }, [every, draft.minute]);
  const height = Math.max(t.size.hMd, TOUCH);
  return (
    <>
      <Press
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={hint}
        aria-valuetext={value || "None"}
        disabled={off}
        height={height}
        shifts={false}
        onPress={() => {
          const [hour = "00", minute = "00"] = (value || "00:00").split(":");
          setDraft({ hour, minute });
          setOpen(true);
        }}
        style={{
          flex: 1,
          alignSelf: "stretch",
          justifyContent: "center",
          paddingHorizontal: t.size.padField,
        }}
      >
        <Text
          style={[
            letters(t, { size: 16, ink: value ? "foreground" : "mutedForeground" }),
            { fontVariant: ["tabular-nums"] },
          ]}
        >
          {value || "--:--"}
        </Text>
      </Press>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{label}</DrawerTitle>
          </DrawerHeader>
          <View style={{ alignItems: "center", paddingBottom: 12 }}>
            <DrumPicker
              label={label}
              columns={[
                { id: "hour", label: "Hour", options: HOURS },
                { id: "minute", label: "Minute", options: minutes },
              ]}
              value={draft}
              defaultValue={draft}
              onValueChange={setDraft}
              style={{ alignSelf: "center" }}
            />
          </View>
          <DrawerFooter>
            <DrawerClose>Cancel</DrawerClose>
            <Button
              onPress={() => {
                set(`${draft.hour}:${draft.minute}`);
                setOpen(false);
              }}
            >
              Done
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}
