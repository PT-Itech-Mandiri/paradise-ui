import * as React from "react";
import {
  Linking,
  Platform,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
  type ViewProps,
} from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { drawAs, dressed, useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { IconCheck, IconChevronRight } from "@/registry/paradise/lib/icons";
import { arrives, type OpenProps, Shade, useShown } from "@/registry/paradise/lib/open";
import { Overlay } from "@/registry/paradise/lib/overlay";
import { Press } from "@/registry/paradise/lib/press";
import { type Colour, letters, moves, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { Kbd } from "@/registry/paradise/ui/kbd";

type Box = { x: number; y: number; width: number; height: number };
const Context = React.createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
  at: Box;
  setAt: (at: Box) => void;
} | null>(null);
function useMenu() {
  const c = React.use(Context);
  if (!c) throw new Error("This belongs inside a Menu");
  return c;
}
/** What can be done with one thing. It opens at its button, on the side where there is room. */
export function Menu({ open, defaultOpen = false, onOpenChange, children }: OpenProps) {
  const [now, setOpen] = useKept(open, defaultOpen, onOpenChange);
  const [at, setAt] = React.useState<Box>({ x: 0, y: 0, width: 0, height: 0 });
  return <Context value={{ open: now, setOpen, at, setAt }}>{children}</Context>;
}
type Measured = { getBoundingClientRect?: () => Box };
export function MenuTrigger({
  render,
  children,
}: {
  render?: React.ReactElement;
  children?: React.ReactNode;
}) {
  const { open, setOpen, setAt } = useMenu();
  return drawAs(render, <Button variant="outline" />, {
    children,
    "aria-expanded": open,
    ...web({ "aria-haspopup": "menu" }),
    onPress: (e) => {
      const el = (e as { currentTarget?: Measured } | undefined)?.currentTarget;
      const box = el?.getBoundingClientRect?.();
      if (box) setAt({ x: box.x, y: box.y, width: box.width, height: box.height });
      setOpen(true);
    },
  });
}
const GAP = 6;
const EDGE = 8;
export function MenuContent({
  side = "bottom",
  align = "end",
  children,
  style,
  ...props
}: ViewProps & { side?: "top" | "bottom"; align?: "start" | "end" }) {
  const t = useTheme();
  const { open, setOpen, at } = useMenu();
  const [size, setSize] = React.useState<{ width: number; height: number } | null>(null);
  const { shown, here } = useShown(open, t);
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  if (!shown && size) setSize(null);
  const below = window.height - insets.bottom - EDGE - (at.y + at.height + GAP);
  const above = at.y - GAP - insets.top - EDGE;
  const high = size?.height ?? 0;
  const under =
    side === "bottom" ? high <= below || below >= above : !(high <= above || above > below);
  const wide = Math.min(320, window.width - EDGE * 2);
  const width = size?.width ?? 0;
  // From right to left the start of the button is its right side.
  const left = align === "start" ? !t.rtl : t.rtl;
  const x = left ? at.x : at.x + at.width - width;
  const close = () => setOpen(false);
  return (
    <Overlay shown={shown} onClose={close}>
      <Shade here={here} clear onPress={close} />
      <Animated.View
        onLayout={(e) => {
          const box = e.nativeEvent.layout;
          if (box.width !== size?.width || box.height !== size.height)
            setSize({ width: box.width, height: box.height });
        }}
        style={[
          moves(t, ["opacity", "transform"], t.time.pop),
          {
            position: "absolute",
            left: Math.max(EDGE, Math.min(x, window.width - EDGE - width)),
            ...(under ? { top: at.y + at.height + GAP } : { bottom: window.height - at.y + GAP }),
            minWidth: 176,
            maxWidth: wide,
            maxHeight: Math.max(120, under ? below : above),
            borderRadius: t.radius.pop,
            borderWidth: t.line.pop,
            borderColor: t.colors.edge,
            backgroundColor: t.colors.popover,
            boxShadow: t.shadow.pop,
            transformOrigin: `${left ? "left" : "right"} ${under ? "top" : "bottom"}`,
          },
          arrives(t, here && size !== null, under ? -1 : 1),
          style,
        ]}
        {...props}
      >
        <ScrollView
          bounces={false}
          style={{
            flexGrow: 0,
            flexShrink: 1,
            borderRadius: Math.max(0, t.radius.pop - t.line.pop),
          }}
          contentContainerStyle={{ padding: 4 }}
        >
          <View accessibilityRole="menu">{children}</View>
        </ScrollView>
      </Animated.View>
    </Overlay>
  );
}
type Line = {
  icon?: React.ReactNode;
  disabled?: boolean;
  onPress?: () => void;
  children?: React.ReactNode;
};
function Row({
  icon,
  children,
  end,
  ink = "popoverForeground",
  down = "accent",
  room = 10,
  ...props
}: Omit<React.ComponentProps<typeof Press>, "look" | "style"> & {
  icon?: React.ReactNode;
  end?: React.ReactNode;
  ink?: Colour;
  down?: Colour;
  /** Before the words. */
  room?: number;
}) {
  const t = useTheme();
  const text = {
    color: t.colors[ink],
    size: 18,
    text: letters(t, { size: t.size.fsControl + 1 }),
  };
  return (
    <Press
      accessibilityRole="menuitem"
      shifts={false}
      look={{ backgroundColor: t.colors[down] }}
      style={{
        minHeight: Math.max(TOUCH, t.size.hItem),
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingStart: room,
        paddingEnd: 10,
        paddingVertical: 4,
        borderRadius: t.radius.item,
      }}
      {...props}
    >
      {dressed(icon, text)}
      <View
        style={{ flexGrow: 1, flexShrink: 1, flexDirection: "row", alignItems: "center", gap: 10 }}
      >
        {dressed(children, text)}
      </View>
      {end}
    </Press>
  );
}
export function MenuItem({
  danger = false,
  closeOnPress = true,
  keys,
  onPress,
  ...props
}: Line & {
  danger?: boolean;
  closeOnPress?: boolean;
  /** The keys that do the same, shown in a browser only. */
  keys?: string;
}) {
  const { setOpen } = useMenu();
  return (
    <Row
      {...props}
      end={keys && Platform.OS === "web" ? <Kbd>{keys}</Kbd> : undefined}
      ink={danger ? "destructive" : undefined}
      down={danger ? "destructiveSoft" : undefined}
      haptic="press"
      onPress={() => {
        if (closeOnPress) setOpen(false);
        onPress?.();
      }}
    />
  );
}
/** Opens an address outside the app. */
export function MenuLink({ href, onPress, ...props }: Line & { href: string }) {
  const { setOpen } = useMenu();
  return (
    <Row
      {...props}
      accessibilityRole="link"
      onPress={() => {
        setOpen(false);
        onPress?.();
        void Linking.openURL(href);
      }}
    />
  );
}
/** The place of the mark, so the words of all lines start at the same height. */
function Mark({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ position: "absolute", start: 10, width: 18, alignItems: "center" }}>
      {children}
    </View>
  );
}
export function MenuCheckboxItem({
  checked,
  defaultChecked = false,
  onCheckedChange,
  children,
  disabled,
}: Pick<Line, "children" | "disabled"> & {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}) {
  const t = useTheme();
  const [on, set] = useKept(checked, defaultChecked, onCheckedChange);
  return (
    <Row
      accessibilityRole="checkbox"
      {...web({ role: "menuitemcheckbox" })}
      aria-checked={on}
      disabled={disabled}
      room={36}
      onPress={() => {
        feel("tick");
        set(!on);
      }}
      icon={<Mark>{on && <IconCheck color={t.colors.link} size={18} strokeWidth={2.6} />}</Mark>}
    >
      {children}
    </Row>
  );
}
const Radio = React.createContext<{ value: unknown; set: (value: unknown) => void } | null>(null);
export function MenuRadioGroup<Value>({
  value,
  defaultValue,
  onValueChange,
  ...props
}: ViewProps & {
  value?: Value;
  defaultValue?: Value;
  onValueChange?: (value: Value) => void;
}) {
  const [now, set] = useKept<unknown>(value, defaultValue, (v) => onValueChange?.(v as Value));
  return (
    <Radio value={{ value: now, set }}>
      <View {...web({ role: "group" })} {...props} />
    </Radio>
  );
}
export function MenuRadioItem<Value>({
  value,
  children,
  disabled,
}: Pick<Line, "children" | "disabled"> & { value: Value }) {
  const t = useTheme();
  const c = React.use(Radio);
  if (!c) throw new Error("This belongs inside a MenuRadioGroup");
  const on = c.value === value;
  return (
    <Row
      accessibilityRole="radio"
      {...web({ role: "menuitemradio" })}
      aria-checked={on}
      disabled={disabled}
      room={36}
      onPress={() => {
        if (on) return;
        feel("tick");
        c.set(value);
      }}
      icon={
        <Mark>
          {on && (
            <View
              style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: t.colors.link }}
            />
          )}
        </Mark>
      }
    >
      {children}
    </Row>
  );
}
export function MenuGroup(props: ViewProps) {
  return <View {...web({ role: "group" })} {...props} />;
}
export function MenuLabel({ children }: { children: string }) {
  const t = useTheme();
  return (
    <Text
      style={[
        letters(t, { size: t.size.fsSmall, weight: "600", ink: "mutedForeground" }),
        { paddingHorizontal: 10, paddingTop: 8, paddingBottom: 4 },
      ]}
    >
      {children}
    </Text>
  );
}
export function MenuSeparator() {
  const t = useTheme();
  return (
    <View
      style={{
        height: 1,
        marginVertical: 4,
        marginHorizontal: -4,
        backgroundColor: t.colors.border,
      }}
    />
  );
}
const Sub = React.createContext<{ open: boolean; setOpen: (open: boolean) => void } | null>(null);
/** Lines that open under theirs. There is no room beside a menu on a phone. */
export function MenuSub({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  return <Sub value={{ open, setOpen }}>{children}</Sub>;
}
export function MenuSubTrigger({ icon, children, disabled }: Omit<Line, "onPress">) {
  const t = useTheme();
  const c = React.use(Sub);
  if (!c) throw new Error("This belongs inside a MenuSub");
  return (
    <Row
      icon={icon}
      disabled={disabled}
      aria-expanded={c.open}
      onPress={() => {
        feel("tick");
        c.setOpen(!c.open);
      }}
      end={
        <Animated.View
          style={[
            moves(t, ["transform"], t.time.pop),
            { transform: [{ rotate: c.open ? "90deg" : t.rtl ? "180deg" : "0deg" }] },
          ]}
        >
          <IconChevronRight color={t.colors.mutedForeground} size={16} />
        </Animated.View>
      }
    >
      {children}
    </Row>
  );
}
export function MenuSubContent({ children, style, ...props }: ViewProps) {
  return React.use(Sub)?.open ? (
    <View style={[{ paddingStart: 28 }, style]} {...props}>
      {children}
    </View>
  ) : null;
}
