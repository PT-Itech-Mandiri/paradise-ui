import * as React from "react";
import { View, type ViewProps } from "react-native";
import Animated from "react-native-reanimated";
import { dressed, useKept } from "@/registry/paradise/lib/children";
import { IconChevronDown } from "@/registry/paradise/lib/icons";
import { Press } from "@/registry/paradise/lib/press";
import { letters, moves, TOUCH, useTheme } from "@/registry/paradise/lib/theme";

const All = React.createContext<{
  open: readonly string[];
  toggle: (value: string) => void;
} | null>(null);
const One = React.createContext<{ on: boolean; toggle: () => void; disabled: boolean } | null>(
  null,
);
function useOne() {
  const c = React.use(One);
  if (!c) throw new Error("This belongs inside an AccordionItem");
  return c;
}
/** Questions whose answers open under them. One at a time, or several with `multiple`. */
export function Accordion({
  value,
  defaultValue = [],
  onValueChange,
  multiple = false,
  style,
  children,
  ...props
}: ViewProps & {
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
  multiple?: boolean;
}) {
  const t = useTheme();
  const [open, set] = useKept<readonly string[]>(value, defaultValue, (v) =>
    onValueChange?.([...v]),
  );
  const toggle = (one: string) =>
    set(open.includes(one) ? open.filter((v) => v !== one) : multiple ? [...open, one] : [one]);
  return (
    <All value={{ open, toggle }}>
      <View
        style={[{ width: "100%", borderTopWidth: 1, borderColor: t.colors.border }, style]}
        {...props}
      >
        {children}
      </View>
    </All>
  );
}
export function AccordionItem({
  value,
  disabled = false,
  style,
  ...props
}: ViewProps & { value: string; disabled?: boolean }) {
  const t = useTheme();
  const c = React.use(All);
  if (!c) throw new Error("This belongs inside an Accordion");
  return (
    <One value={{ on: c.open.includes(value), toggle: () => c.toggle(value), disabled }}>
      <View style={[{ borderBottomWidth: 1, borderColor: t.colors.border }, style]} {...props} />
    </One>
  );
}
export function AccordionTrigger({
  icon,
  children,
}: {
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  const t = useTheme();
  const { on, toggle, disabled } = useOne();
  const text = {
    color: t.colors.foreground,
    size: 18,
    text: letters(t, { size: t.size.fsControl, weight: "600", lead: 1.4 }),
  };
  return (
    <Press
      accessibilityRole="button"
      aria-expanded={on}
      disabled={disabled}
      shifts={false}
      haptic="tick"
      onPress={toggle}
      look={{ backgroundColor: t.colors.accent }}
      style={{
        minHeight: Math.max(TOUCH, t.size.hRow),
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 4,
        paddingVertical: 8,
        borderRadius: t.radius.item,
      }}
    >
      {dressed(icon, text)}
      <View style={{ flex: 1, minWidth: 0 }}>{dressed(children, text)}</View>
      <Animated.View
        style={[
          moves(t, ["transform"], t.time.pop),
          { transform: [{ rotate: on ? "180deg" : "0deg" }] },
        ]}
      >
        <IconChevronDown color={t.colors.mutedForeground} size={18} />
      </Animated.View>
    </Press>
  );
}
/** The room opens at once and the words come in after it, so nothing under it is moved for longer than one frame. */
export function AccordionContent(props: ViewProps) {
  return useOne().on ? <Answer {...props} /> : null;
}
function Answer({ children, style, ...props }: ViewProps) {
  const t = useTheme();
  const [here, setHere] = React.useState(false);
  React.useEffect(() => {
    const next = requestAnimationFrame(() => setHere(true));
    return () => cancelAnimationFrame(next);
  }, []);
  return (
    <Animated.View
      style={[
        moves(t, ["opacity", "transform"], t.time.pop),
        {
          paddingHorizontal: 4,
          paddingBottom: 16,
          opacity: here ? 1 : 0,
          transform: [{ translateY: here || t.still ? 0 : -6 }],
        },
        style,
      ]}
      {...props}
    >
      {dressed(children, {
        color: t.colors.mutedForeground,
        size: 18,
        text: letters(t, { size: t.size.fsControl, lead: 1.625 }),
      })}
    </Animated.View>
  );
}
