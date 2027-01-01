import * as React from "react";
import { ScrollView, type StyleProp, View, type ViewStyle } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { dressed, useKept } from "@/registry/paradise/lib/children";
import { type Filter, labelOf, narrow, same } from "@/registry/paradise/lib/choices";
import { feel } from "@/registry/paradise/lib/feel";
import { IconX } from "@/registry/paradise/lib/icons";
import { Press } from "@/registry/paradise/lib/press";
import { letters, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/registry/paradise/ui/input-group";
import type { InputProps } from "@/registry/paradise/ui/input";

type Reason = "input-change" | "item-press" | "input-clear";
type State = {
  value: string;
  say: (value: string, reason: Reason) => void;
  shown: readonly unknown[];
  flat: readonly unknown[];
  mark: number;
  setMark: (mark: number) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  openOnInputClick: boolean;
  disabled: boolean;
  /** Leaving the field closes a moment later, so a press on a line still arrives. */
  leaving: React.RefObject<ReturnType<typeof setTimeout> | undefined>;
};
const Context = React.createContext<State | null>(null);
function useAutocomplete() {
  const c = React.use(Context);
  if (!c) throw new Error("This belongs inside an Autocomplete");
  return c;
}
/** Free text with help: what is typed counts, the list only suggests. */
export function Autocomplete<Item>({
  items = [],
  value: given,
  defaultValue = "",
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  openOnInputClick = false,
  filter,
  disabled = false,
  children,
}: {
  items?: readonly Item[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string, details: { reason: Reason }) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  openOnInputClick?: boolean;
  filter?: ((item: Item, text: string) => boolean) | null;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const reason = React.useRef<Reason>("input-change");
  const [value, set] = useKept(given, defaultValue, (v) =>
    onValueChange?.(v, { reason: reason.current }),
  );
  const [isOpen, setOpen] = useKept(open, defaultOpen, onOpenChange);
  const [mark, setMark] = React.useState(-1);
  // A chosen line shows the whole list again.
  const [typed, setTyped] = React.useState(false);
  const leaving = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(leaving.current), []);
  const { shown, flat } = narrow(items, typed ? value : "", filter as Filter);
  return (
    <Context
      value={{
        value,
        say: (next, why) => {
          reason.current = why;
          setTyped(why === "input-change");
          setMark(-1);
          set(next);
        },
        shown,
        flat,
        mark,
        setMark,
        open: isOpen && !disabled,
        setOpen,
        openOnInputClick,
        disabled,
        leaving,
      }}
    >
      {children}
    </Context>
  );
}
export function AutocompleteInput({
  icon,
  disabled,
  readOnly,
  onFocus,
  onBlur,
  onPressIn,
  style,
  ...props
}: Omit<InputProps, "value" | "onChangeText" | "style"> & {
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useAutocomplete();
  const t = useTheme();
  const off = disabled ?? (c.disabled || undefined);
  const pick = (item: unknown) => {
    feel("tick");
    c.say(labelOf(item), "item-press");
    c.setOpen(false);
  };
  return (
    <InputGroup disabled={off} readOnly={readOnly} style={[{ alignSelf: "stretch" }, style]}>
      {icon && <InputGroupAddon>{icon}</InputGroupAddon>}
      <InputGroupInput
        disabled={off}
        readOnly={readOnly}
        value={c.value}
        autoCorrect={false}
        submitBehavior="submit"
        // The same for a browser, which does not know the line above.
        {...web({ blurOnSubmit: false })}
        aria-expanded={c.open}
        {...web({ role: "combobox", "aria-autocomplete": "list" })}
        onChangeText={(text) => {
          c.say(text, "input-change");
          c.setOpen(text !== "" || c.openOnInputClick);
        }}
        onFocus={(e) => {
          clearTimeout(c.leaving.current);
          if (c.openOnInputClick) c.setOpen(true);
          onFocus?.(e);
        }}
        onPressIn={(e) => {
          if (c.openOnInputClick && !readOnly) c.setOpen(true);
          onPressIn?.(e);
        }}
        onBlur={(e) => {
          c.leaving.current = setTimeout(() => c.setOpen(false), 200);
          onBlur?.(e);
        }}
        onSubmitEditing={() => {
          if (c.open && c.flat[c.mark] !== undefined) pick(c.flat[c.mark]);
          else c.setOpen(false);
        }}
        onKeyPress={(e) => {
          const key = e.nativeEvent.key;
          if (key === "Escape") {
            if (c.open) c.setOpen(false);
            else c.say("", "input-clear");
          } else if (key === "ArrowDown" || key === "ArrowUp") {
            e.preventDefault();
            if (!c.open) return c.setOpen(true);
            const n = c.flat.length;
            if (n) c.setMark((c.mark + (key === "ArrowDown" ? 1 : c.mark < 0 ? 0 : -1) + n) % n);
          }
        }}
        {...props}
      />
      {c.value !== "" && !off && !readOnly && (
        <InputGroupButton accessibilityLabel="Clear" onPress={() => c.say("", "input-clear")}>
          <IconX color={t.colors.mutedForeground} />
        </InputGroupButton>
      )}
    </InputGroup>
  );
}
/** The suggestions, under the field. With nothing to suggest it is not there. */
export function AutocompleteContent<Item>({
  children,
  style,
}: {
  children: React.ReactNode | ((item: Item, index: number) => React.ReactNode);
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const c = useAutocomplete();
  if (!c.open || (typeof children === "function" && c.flat.length === 0)) return null;
  return (
    <Animated.View
      {...(!t.still && { entering: FadeIn.duration(t.time.pop) })}
      // A mouse on a line must not take the caret out of the field.
      {...web({ onMouseDown: (e: { preventDefault: () => void }) => e.preventDefault() })}
      style={[
        {
          alignSelf: "stretch",
          borderRadius: t.radius.pop,
          borderWidth: t.line.pop,
          borderColor: t.colors.edge,
          backgroundColor: t.colors.popover,
          boxShadow: t.shadow.pop,
        },
        style,
      ]}
    >
      <ScrollView
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        style={{ maxHeight: 288 }}
        contentContainerStyle={{ padding: 4 }}
      >
        <View {...web({ role: "listbox" })}>
          {typeof children === "function" ? (c.shown as Item[]).map(children) : children}
        </View>
      </ScrollView>
    </Animated.View>
  );
}
export function AutocompleteItem({
  value,
  disabled,
  children,
}: {
  value: unknown;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const t = useTheme();
  const c = useAutocomplete();
  const marked = c.mark >= 0 && same(c.flat[c.mark], value);
  return (
    <Press
      accessibilityRole="button"
      {...web({ role: "option", "aria-selected": marked, tabIndex: -1 })}
      disabled={disabled}
      shifts={false}
      onPress={() => {
        feel("tick");
        clearTimeout(c.leaving.current);
        c.say(labelOf(value), "item-press");
        c.setOpen(false);
      }}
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
      {dressed(children, {
        color: t.colors.popoverForeground,
        size: 18,
        text: letters(t, { size: t.size.fsControl + 1 }),
      })}
    </Press>
  );
}
