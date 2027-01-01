import * as React from "react";
import { type StyleProp, Text, View, type ViewProps, type ViewStyle } from "react-native";
import { dressed, useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { IconCheck, IconSelector } from "@/registry/paradise/lib/icons";
import { Press } from "@/registry/paradise/lib/press";
import { letters, TOUCH, useTheme } from "@/registry/paradise/lib/theme";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/registry/paradise/ui/drawer";
import { useField } from "@/registry/paradise/ui/field";

type Items = readonly { value: string; label: string }[] | Record<string, string>;
const Context = React.createContext<{
  value: string | null;
  choose: (value: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  disabled: boolean;
  shown: string | undefined;
  /** What the sheet is called: the label of the field, or the words in the empty field. */
  name: React.RefObject<string>;
} | null>(null);
function useSelect() {
  const c = React.use(Context);
  if (!c) throw new Error("This belongs inside a Select");
  return c;
}
/** Pass `items` so the closed field shows the label and not the value. On a phone the choices open as a sheet. */
export function Select<Value extends string>({
  items = [],
  value,
  defaultValue = null,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  children,
}: {
  items?: Items;
  value?: Value | null;
  defaultValue?: Value | null;
  onValueChange?: (value: Value) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const [now, set] = useKept<string | null>(value, defaultValue, (v) =>
    onValueChange?.(v as Value),
  );
  const [isOpen, setOpen] = useKept(open, defaultOpen, onOpenChange);
  const name = React.useRef("Choose one");
  const label =
    now === null
      ? undefined
      : Array.isArray(items)
        ? (items as { value: string; label: string }[]).find((i) => i.value === now)?.label
        : (items as Record<string, string>)[now];
  const choose = (next: string) => {
    feel("tick");
    if (next !== now) set(next);
    setOpen(false);
  };
  return (
    <Context
      value={{
        value: now,
        choose,
        open: isOpen,
        setOpen,
        disabled,
        shown: label ?? now ?? undefined,
        name,
      }}
    >
      {children}
    </Context>
  );
}
export function SelectTrigger({
  placeholder,
  size = "default",
  icon,
  disabled,
  invalid,
  accessibilityLabel,
  accessibilityHint,
  style,
}: {
  placeholder?: string;
  size?: "sm" | "default";
  icon?: React.ReactNode;
  disabled?: boolean;
  invalid?: boolean;
  /** Not needed inside a `Field` with a `FieldLabel`. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const c = useSelect();
  const field = useField({
    accessibilityLabel,
    accessibilityHint,
    invalid,
    disabled: disabled ?? (c.disabled || undefined),
  });
  const label = field.props.accessibilityLabel;
  React.useEffect(() => {
    c.name.current = label ?? placeholder ?? "Choose one";
  });
  const small = size === "sm";
  const height = small ? t.size.hSm : Math.max(t.size.hMd, TOUCH);
  return (
    <Press
      accessibilityRole="combobox"
      aria-expanded={c.open}
      aria-valuetext={c.shown ?? placeholder}
      {...field.props}
      disabled={field.disabled}
      height={height}
      haptic="press"
      shifts={false}
      onPress={() => c.setOpen(true)}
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
          borderColor: field.invalid ? t.colors.destructive : t.colors.input,
          backgroundColor: t.ink.pick,
          boxShadow: t.shadow.pick,
        },
        style,
      ]}
    >
      {dressed(icon, { color: t.colors.mutedForeground, size: 18, text: letters(t) })}
      <Text
        numberOfLines={1}
        style={[
          letters(t, {
            size: small ? t.size.fsSmall : 16,
            ink: c.shown === undefined ? "mutedForeground" : "foreground",
          }),
          { flex: 1, minWidth: 0 },
        ]}
      >
        {c.shown ?? placeholder}
      </Text>
      <IconSelector color={t.colors.mutedForeground} size={18} />
    </Press>
  );
}
/** The sheet with the choices. It is called like the field, or as `title` says. */
export function SelectContent({
  title,
  children,
  style,
}: {
  title?: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useSelect();
  return (
    <Drawer open={c.open} onOpenChange={c.setOpen}>
      <DrawerContent>
        <Head title={title} />
        <DrawerBody style={[{ paddingHorizontal: 8, paddingBottom: 12 }, style]}>
          <View accessibilityRole="radiogroup">{children}</View>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
/** Drawn when the sheet opens, so the name that the field got in the meantime is there. */
function Head({ title }: { title?: string }) {
  const { name } = useSelect();
  const [words] = React.useState(() => name.current);
  return (
    <DrawerHeader>
      <DrawerTitle>{title ?? words}</DrawerTitle>
    </DrawerHeader>
  );
}
export function SelectItem({
  value,
  note,
  disabled,
  children,
}: {
  value: string;
  note?: string;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const t = useTheme();
  const c = useSelect();
  const on = c.value === value;
  return (
    <Press
      accessibilityRole="radio"
      aria-checked={on}
      disabled={disabled}
      shifts={false}
      onPress={() => c.choose(value)}
      look={{ backgroundColor: t.colors.accent }}
      style={{
        minHeight: Math.max(TOUCH, t.size.hItem),
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: t.radius.item,
      }}
    >
      <View style={{ flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 10 }}>
        {dressed(children, {
          color: t.colors.popoverForeground,
          size: 18,
          text: letters(t, { role: "body", weight: on ? "600" : "400" }),
        })}
      </View>
      {note && (
        <Text style={letters(t, { size: t.size.fsSmall, ink: "mutedForeground" })}>{note}</Text>
      )}
      <View style={{ width: 20, alignItems: "flex-end" }}>
        {on && <IconCheck color={t.colors.link} size={18} strokeWidth={2.6} />}
      </View>
    </Press>
  );
}
export function SelectGroup(props: ViewProps) {
  return <View {...props} />;
}
export function SelectLabel({ children }: { children: string }) {
  const t = useTheme();
  return (
    <Text
      accessibilityRole="header"
      style={[
        letters(t, { size: t.size.fsSmall, weight: "600", ink: "mutedForeground" }),
        { paddingHorizontal: 12, paddingTop: 8, paddingBottom: 4 },
      ]}
    >
      {children}
    </Text>
  );
}
export function SelectSeparator() {
  const t = useTheme();
  return (
    <View
      style={{
        height: 1,
        marginVertical: 4,
        marginHorizontal: -8,
        backgroundColor: t.colors.border,
      }}
    />
  );
}
/** The usual case in one line: a list of options. */
export function SelectField<Value extends string>({
  options,
  placeholder,
  size,
  icon,
  title,
  invalid,
  accessibilityLabel,
  style,
  ...props
}: Omit<React.ComponentProps<typeof Select<Value>>, "items" | "children"> & {
  options: readonly { value: Value; label: string; note?: string; disabled?: boolean }[];
  placeholder?: string;
  size?: "sm" | "default";
  icon?: React.ReactNode;
  title?: string;
  invalid?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Select<Value> items={options} {...props}>
      <SelectTrigger
        placeholder={placeholder}
        size={size}
        icon={icon}
        invalid={invalid}
        accessibilityLabel={accessibilityLabel}
        style={style}
      />
      <SelectContent title={title}>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} note={o.note} disabled={o.disabled}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
