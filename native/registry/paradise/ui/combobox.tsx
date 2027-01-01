import * as React from "react";
import {
  type StyleProp,
  Text,
  useWindowDimensions,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";
import { dressed, useKept } from "@/registry/paradise/lib/children";
import { FILTER, type Filter, labelOf, narrow, same } from "@/registry/paradise/lib/choices";
import { feel } from "@/registry/paradise/lib/feel";
import { IconCheck, IconSelector, IconX } from "@/registry/paradise/lib/icons";
import { Press } from "@/registry/paradise/lib/press";
import { letters, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/registry/paradise/ui/drawer";
import { useField } from "@/registry/paradise/ui/field";
import { Input } from "@/registry/paradise/ui/input";
import { Spinner } from "@/registry/paradise/ui/spinner";

type Reason = "input-change" | "item-press" | "input-clear";
type State = {
  multiple: boolean;
  chosen: readonly unknown[];
  pick: (item: unknown) => void;
  remove: (item: unknown) => void;
  clear: () => void;
  text: string;
  type: (text: string) => void;
  shown: readonly unknown[];
  flat: readonly unknown[];
  mark: number;
  setMark: (mark: number) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  disabled: boolean;
  /** What the sheet is called, and what stands in its empty search field. */
  words: React.RefObject<{ name: string; hint?: string }>;
};
const Context = React.createContext<State | null>(null);
function useCombobox() {
  const c = React.use(Context);
  if (!c) throw new Error("This belongs inside a Combobox");
  return c;
}
type Shared<Value> = {
  /** The choices, or groups of them as `{ value, items }`. */
  items?: readonly unknown[];
  /** null when a server filters. */
  filter?: ((item: Value, text: string) => boolean) | null;
  onInputValueChange?: (text: string, details: { reason: Reason }) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  children: React.ReactNode;
};
/** A list you can type in. `multiple` keeps the choices as chips. For a server, give new `items` and `filter={null}`. */
export function Combobox<Value>(
  props: Shared<Value> &
    (
      | {
          multiple?: false;
          value?: Value | null;
          defaultValue?: Value | null;
          onValueChange?: (value: Value | null) => void;
        }
      | {
          multiple: true;
          value?: readonly Value[];
          defaultValue?: readonly Value[];
          onValueChange?: (value: Value[]) => void;
        }
    ),
) {
  const { items = [], filter, multiple = false, disabled = false, children } = props;
  const [value, set] = useKept<unknown>(
    props.value,
    props.defaultValue ?? (multiple ? [] : null),
    props.onValueChange as ((v: unknown) => void) | undefined,
  );
  const [open, setOpenKept] = useKept(props.open, props.defaultOpen ?? false, props.onOpenChange);
  const [text, setText] = React.useState("");
  const [mark, setMark] = React.useState(-1);
  const words = React.useRef<{ name: string; hint?: string }>({ name: "Choose one" });
  const chosen = multiple ? (value as unknown[]) : value === null ? [] : [value];
  const { shown, flat } = narrow(items, text, filter as Filter);
  const say = (next: string, reason: Reason) => {
    setText(reason === "input-change" ? next : "");
    setMark(-1);
    props.onInputValueChange?.(next, { reason });
  };
  const setOpen = (next: boolean) => {
    if (next) {
      setText("");
      setMark(-1);
    }
    setOpenKept(next);
  };
  const state: State = {
    multiple,
    chosen,
    disabled,
    words,
    open,
    setOpen,
    text,
    type: (next) => say(next, "input-change"),
    shown,
    flat,
    mark,
    setMark,
    remove: (item) => {
      feel("tick");
      set(multiple ? chosen.filter((v) => !same(v, item)) : null);
    },
    pick: (item) => {
      feel("tick");
      if (multiple) {
        const has = chosen.some((v) => same(v, item));
        set(has ? chosen.filter((v) => !same(v, item)) : [...chosen, item]);
        say("", "item-press");
      } else {
        set(item);
        say(labelOf(item), "item-press");
        setOpen(false);
      }
    },
    clear: () => {
      set(multiple ? [] : null);
      say("", "input-clear");
    },
  };
  return <Context value={state}>{children}</Context>;
}
export const useComboboxFilter = () => FILTER;
function useBox(own: {
  accessibilityLabel?: string;
  accessibilityHint?: string;
  invalid?: boolean;
  disabled?: boolean;
  placeholder?: string;
}) {
  const t = useTheme();
  const c = useCombobox();
  const field = useField({ ...own, disabled: own.disabled ?? (c.disabled || undefined) });
  const label = field.props.accessibilityLabel;
  React.useEffect(() => {
    c.words.current = { name: label ?? own.placeholder ?? "Choose one", hint: own.placeholder };
  });
  const box: ViewStyle = {
    minHeight: Math.max(t.size.hMd, TOUCH),
    alignSelf: "stretch",
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: t.radius.field,
    ...t.line.field,
    borderStyle: "solid",
    borderColor: field.invalid ? t.colors.destructive : t.colors.input,
    backgroundColor: field.disabled ? t.colors.muted : t.colors.card,
    boxShadow: t.shadow.field,
    opacity: field.disabled ? 0.5 : 1,
  };
  return { t, c, field, box };
}
function Small({
  label,
  onPress,
  disabled,
  children,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const t = useTheme();
  const size = Math.round(t.size.hSm * 0.85);
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      height={size}
      onPress={onPress}
      look={{ backgroundColor: t.colors.accent }}
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: t.radius.item,
      }}
    >
      {children}
    </Press>
  );
}
export function ComboboxInput({
  placeholder,
  icon,
  clearable = true,
  disabled,
  invalid,
  accessibilityLabel,
  accessibilityHint,
  style,
}: {
  placeholder?: string;
  icon?: React.ReactNode;
  clearable?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  /** Not needed inside a `Field` with a `FieldLabel`. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { t, c, field, box } = useBox({
    accessibilityLabel,
    accessibilityHint,
    invalid,
    disabled,
    placeholder,
  });
  const words = c.chosen.length ? labelOf(c.chosen[0]) : undefined;
  const height = Math.max(t.size.hMd, TOUCH);
  return (
    <View style={[box, { paddingStart: t.size.padField, paddingEnd: 6, gap: 4 }, style]}>
      {dressed(icon, { color: t.colors.mutedForeground, size: 18, text: letters(t) })}
      <Press
        accessibilityRole="combobox"
        aria-expanded={c.open}
        aria-valuetext={words ?? placeholder}
        {...field.props}
        disabled={field.disabled}
        height={height}
        shifts={false}
        onPress={() => c.setOpen(true)}
        style={{ flex: 1, minWidth: 0, alignSelf: "stretch", justifyContent: "center" }}
      >
        <Text
          numberOfLines={1}
          style={letters(t, {
            size: 16,
            ink: words === undefined ? "mutedForeground" : "foreground",
          })}
        >
          {words ?? placeholder}
        </Text>
      </Press>
      {clearable && words !== undefined && (
        <Small label="Clear" disabled={field.disabled} onPress={c.clear}>
          <IconX color={t.colors.mutedForeground} size={18} />
        </Small>
      )}
      <Small label="Open the list" disabled={field.disabled} onPress={() => c.setOpen(true)}>
        <IconSelector color={t.colors.mutedForeground} size={18} />
      </Small>
    </View>
  );
}
/** The field of a `multiple` combobox: chips, and behind them what opens the list. */
export function ComboboxChips<Value>({
  placeholder,
  label = labelOf,
  invalid,
  disabled,
  accessibilityLabel,
  accessibilityHint,
  style,
}: {
  placeholder?: string;
  label?: (value: Value) => string;
  invalid?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { t, c, field, box } = useBox({
    accessibilityLabel,
    accessibilityHint,
    invalid,
    disabled,
    placeholder,
  });
  const chip = Math.max(32, Math.round(t.size.hSm * 0.85));
  const moving = !t.still && {
    entering: FadeIn.duration(t.time.pop),
    exiting: FadeOut.duration(t.time.fast),
    layout: LinearTransition.duration(t.time.pop),
  };
  const chosen = c.chosen as readonly Value[];
  return (
    <View
      style={[
        box,
        { flexWrap: "wrap", gap: 6, paddingHorizontal: t.size.padField * 0.6, paddingVertical: 4 },
        style,
      ]}
    >
      {chosen.map((v) => (
        <Animated.View
          key={label(v)}
          {...moving}
          style={{
            maxWidth: "100%",
            minHeight: chip,
            flexDirection: "row",
            alignItems: "center",
            paddingStart: 10,
            borderRadius: Math.min(t.radius.tag, 12),
            backgroundColor: t.colors.muted,
          }}
        >
          <Text
            style={[
              letters(t, { size: t.size.fsSmall, weight: "600", lead: 1.3 }),
              { flexShrink: 1 },
            ]}
          >
            {label(v)}
          </Text>
          <Press
            accessibilityRole="button"
            accessibilityLabel={`Remove ${label(v)}`}
            disabled={field.disabled}
            height={chip}
            shifts={false}
            onPress={() => c.remove(v)}
            style={{ width: 32, height: chip, alignItems: "center", justifyContent: "center" }}
          >
            <IconX color={t.colors.mutedForeground} size={14} />
          </Press>
        </Animated.View>
      ))}
      <Press
        accessibilityRole="combobox"
        aria-expanded={c.open}
        aria-valuetext={chosen.map((v) => label(v)).join(", ") || placeholder}
        {...field.props}
        disabled={field.disabled}
        height={chip}
        shifts={false}
        onPress={() => c.setOpen(true)}
        style={{
          flexGrow: 1,
          minWidth: 64,
          minHeight: chip,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 4,
        }}
      >
        <Text
          numberOfLines={1}
          style={[letters(t, { size: 16, ink: "mutedForeground" }), { flexShrink: 1 }]}
        >
          {chosen.length ? "" : placeholder}
        </Text>
        <IconSelector color={t.colors.mutedForeground} size={18} />
      </Press>
    </View>
  );
}
/** The sheet with a search field and the choices. It is called like the field, or as `title` says. */
export function ComboboxContent<Item>({
  children,
  empty = "Nothing found",
  status,
  loading = false,
  title,
  style,
}: {
  children: React.ReactNode | ((item: Item, index: number) => React.ReactNode);
  empty?: React.ReactNode;
  status?: React.ReactNode;
  loading?: boolean;
  title?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useCombobox();
  return (
    <Drawer open={c.open} onOpenChange={c.setOpen}>
      <DrawerContent>
        <Search title={title} />
        <List empty={empty} status={status} loading={loading} style={style}>
          {children as React.ReactNode}
        </List>
      </DrawerContent>
    </Drawer>
  );
}
/** Drawn when the sheet opens, so the name that the field got in the meantime is there. */
function Search({ title }: { title?: string }) {
  const c = useCombobox();
  const [words] = React.useState(() => c.words.current);
  return (
    <DrawerHeader style={{ gap: 12 }}>
      <DrawerTitle>{title ?? words.name}</DrawerTitle>
      <Input
        autoFocus
        accessibilityLabel={`Search ${words.name}`}
        placeholder={words.hint}
        value={c.text}
        autoCorrect={false}
        returnKeyType="done"
        submitBehavior="submit"
        // The same for a browser, which does not know the line above.
        {...web({ blurOnSubmit: false })}
        onChangeText={c.type}
        onSubmitEditing={() => {
          const item = c.flat[c.mark] ?? (c.text ? c.flat[0] : undefined);
          if (item !== undefined) c.pick(item);
          else c.setOpen(false);
        }}
        onKeyPress={(e) => {
          const key = e.nativeEvent.key;
          if (key === "ArrowDown" || key === "ArrowUp") {
            e.preventDefault();
            const n = c.flat.length;
            if (n) c.setMark((c.mark + (key === "ArrowDown" ? 1 : c.mark < 0 ? 0 : -1) + n) % n);
          } else if (key === "Backspace" && c.multiple && !c.text && c.chosen.length)
            c.remove(c.chosen.at(-1));
        }}
      />
    </DrawerHeader>
  );
}
function List({
  children,
  empty,
  status,
  loading,
  style,
}: {
  children: React.ReactNode | ((item: unknown, index: number) => React.ReactNode);
  empty: React.ReactNode;
  status?: React.ReactNode;
  loading: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const c = useCombobox();
  const window = useWindowDimensions();
  const text = letters(t, { size: t.size.fsSmall, ink: "mutedForeground" });
  const said = loading ? "Searching…" : status;
  return (
    // As high with one line as with ten, so the sheet does not jump while one types.
    <DrawerBody
      style={[{ paddingHorizontal: 8, paddingBottom: 12, minHeight: window.height * 0.3 }, style]}
    >
      <View accessibilityLiveRegion="polite">
        {!!said && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              paddingHorizontal: 12,
              paddingVertical: 8,
            }}
          >
            {loading && <Spinner size={16} label="Searching" />}
            {dressed(said, { color: t.colors.mutedForeground, size: 16, text })}
          </View>
        )}
        {!said && c.flat.length === 0 && (
          <View style={{ paddingHorizontal: 12, paddingVertical: 12 }}>
            {dressed(empty, {
              color: t.colors.mutedForeground,
              size: 16,
              text: letters(t, { size: t.size.fsControl, ink: "mutedForeground" }),
            })}
          </View>
        )}
      </View>
      <View
        aria-busy={loading || undefined}
        {...web({ role: "listbox", "aria-multiselectable": c.multiple || undefined })}
      >
        {typeof children === "function" ? c.shown.map(children) : children}
      </View>
    </DrawerBody>
  );
}
export function ComboboxItem({
  value,
  note,
  disabled,
  children,
}: {
  value: unknown;
  note?: string;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const t = useTheme();
  const c = useCombobox();
  const on = c.chosen.some((v) => same(v, value));
  const marked = c.mark >= 0 && same(c.flat[c.mark], value);
  return (
    <Press
      accessibilityRole={c.multiple ? "checkbox" : "radio"}
      aria-checked={on}
      {...web({ role: "option", "aria-selected": on })}
      disabled={disabled}
      shifts={false}
      onPress={() => c.pick(value)}
      look={{ backgroundColor: t.colors.accent }}
      style={{
        minHeight: Math.max(TOUCH, t.size.hItem),
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: t.radius.item,
        backgroundColor: marked ? t.colors.accent : "transparent",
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
const Grouped = React.createContext<readonly unknown[]>([]);
export function ComboboxGroup({
  items = [],
  ...props
}: ViewProps & { items?: readonly unknown[] }) {
  return (
    <Grouped value={items}>
      <View {...web({ role: "group" })} {...props} />
    </Grouped>
  );
}
/** The choices of the group it stands in. */
export function ComboboxCollection<Item>({
  children,
}: {
  children: (item: Item, index: number) => React.ReactNode;
}) {
  return (React.use(Grouped) as readonly Item[]).map(children);
}
export function ComboboxLabel({ children }: { children: string }) {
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
