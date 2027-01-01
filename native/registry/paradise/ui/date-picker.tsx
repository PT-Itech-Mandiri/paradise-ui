import * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import { words } from "@/registry/paradise/lib/dates";
import { IconCalendar } from "@/registry/paradise/lib/icons";
import { Press } from "@/registry/paradise/lib/press";
import { letters, TOUCH, useTheme } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { Calendar, type DateRange, type Matcher } from "@/registry/paradise/ui/calendar";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/registry/paradise/ui/drawer";
import { useField } from "@/registry/paradise/ui/field";

export type { DateRange };
const show = (d: Date, locale?: string) =>
  words(d, { day: "numeric", month: "short", year: "numeric" }, locale);
type Common = {
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  locale?: string;
  /** Not needed inside a `Field` with a `FieldLabel`. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};
/** The field, and the sheet that holds what is chosen from. */
function Picker({
  text,
  placeholder,
  disabled,
  invalid,
  accessibilityLabel,
  style,
  open,
  setOpen,
  children,
}: Common & {
  text: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  children: React.ReactNode;
}) {
  const t = useTheme();
  const field = useField({ accessibilityLabel, invalid, disabled });
  const label = field.props.accessibilityLabel;
  const height = Math.max(t.size.hMd, TOUCH);
  return (
    <>
      <Press
        accessibilityRole="button"
        aria-expanded={open}
        {...field.props}
        accessibilityLabel={label ? `${label}: ${text || placeholder}` : text || placeholder}
        disabled={field.disabled}
        height={height}
        haptic="press"
        shifts={false}
        onPress={() => setOpen(true)}
        look={{ borderColor: t.colors.foreground }}
        style={[
          {
            minHeight: height,
            minWidth: 0,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingHorizontal: t.size.padField,
            borderRadius: t.radius.field,
            ...t.line.field,
            borderStyle: "solid",
            borderColor: field.invalid
              ? t.colors.destructive
              : open
                ? t.colors.foreground
                : t.colors.input,
            backgroundColor: t.ink.pick,
            boxShadow: t.shadow.pick,
          },
          style,
        ]}
      >
        <IconCalendar color={t.colors.mutedForeground} size={18} />
        <Text
          numberOfLines={1}
          style={[
            letters(t, { size: 16, ink: text ? "foreground" : "mutedForeground" }),
            { flex: 1, minWidth: 0, fontVariant: ["tabular-nums"] },
          ]}
        >
          {text || placeholder}
        </Text>
      </Press>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{label ?? "Calendar"}</DrawerTitle>
          </DrawerHeader>
          <DrawerBody style={{ paddingHorizontal: 6, paddingBottom: 12, gap: 12 }}>
            {children}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}
export function DatePicker({
  value,
  onValueChange,
  disabledDays,
  placeholder = "Choose a date",
  ...props
}: Common & {
  value: Date | undefined;
  onValueChange: (date: Date | undefined) => void;
  disabledDays?: Matcher | readonly Matcher[];
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <Picker
      {...props}
      text={value ? show(value, props.locale) : ""}
      placeholder={placeholder}
      open={open}
      setOpen={setOpen}
    >
      <Calendar
        mode="single"
        autoFocus
        selected={value}
        defaultMonth={value}
        disabled={disabledDays}
        style={{ alignSelf: "center" }}
        onSelect={(d) => {
          onValueChange(d);
          setOpen(false);
        }}
      />
    </Picker>
  );
}
const back = (days: number): DateRange => {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - days + 1);
  return { from, to };
};
/** From and to, with the ranges people ask for most above the days. */
export function DateRangePicker({
  value,
  onValueChange,
  placeholder = "Choose dates",
  presets = [
    { label: "Last 7 days", range: () => back(7) },
    { label: "Last 30 days", range: () => back(30) },
    { label: "Last 90 days", range: () => back(90) },
  ],
  ...props
}: Common & {
  value: DateRange | undefined;
  onValueChange: (range: DateRange | undefined) => void;
  presets?: readonly { label: string; range: () => DateRange }[];
}) {
  const [open, setOpen] = React.useState(false);
  const t = useTheme();
  const text = value?.from
    ? `${show(value.from, props.locale)} – ${value.to ? show(value.to, props.locale) : "…"}`
    : "";
  // A range from outside shows the month it starts in.
  const [jump, setJump] = React.useState(0);
  return (
    <Picker {...props} text={text} placeholder={placeholder} open={open} setOpen={setOpen}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 4 }}>
        {presets.map((p) => (
          <Button
            key={p.label}
            variant="ghost"
            size="sm"
            onPress={() => {
              onValueChange(p.range());
              setJump((j) => j + 1);
            }}
          >
            {p.label}
          </Button>
        ))}
        <Button
          variant="ghost"
          size="sm"
          disabled={!value}
          onPress={() => onValueChange(undefined)}
        >
          <Text
            style={letters(t, {
              size: t.size.fsSmall,
              weight: t.letters.label,
              ink: "mutedForeground",
            })}
          >
            Clear
          </Text>
        </Button>
      </View>
      <Calendar
        key={jump}
        mode="range"
        autoFocus
        selected={value}
        defaultMonth={value?.from}
        style={{ alignSelf: "center" }}
        onSelect={onValueChange}
      />
    </Picker>
  );
}
