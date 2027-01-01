import * as React from "react";
import { Linking, Platform, Text, useWindowDimensions, View, type ViewProps } from "react-native";
import Animated from "react-native-reanimated";
import { arrows, Floating } from "@/registry/paradise/lib/anchor";
import { dressed } from "@/registry/paradise/lib/children";
import { IconChevronDown } from "@/registry/paradise/lib/icons";
import { Press } from "@/registry/paradise/lib/press";
import { letters, moves, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";

type Item = { label: string; children: React.ReactNode };
const Context = React.createContext<{
  open: string | null;
  press: (label: string, el: unknown) => void;
  hover: (label: string, el: unknown) => void;
  leave: () => void;
  down: (label: string, el: unknown) => void;
  close: () => void;
} | null>(null);
function useNav() {
  const c = React.use(Context);
  if (!c) throw new Error("This belongs inside a NavigationMenu");
  return c;
}
type Focusable = { focus?: () => void; querySelector?: (s: string) => Focusable | null };
/** The first row of a site, with a panel of links under a word. Opening the next one slides over, it does not blink. */
export function NavigationMenu({
  value,
  onValueChange,
  children,
  style,
  ...props
}: ViewProps & { value?: string | null; onValueChange?: (value: string | null) => void }) {
  const t = useTheme();
  const window = useWindowDimensions();
  const [own, setOwn] = React.useState<string | null>(null);
  const open = value === undefined ? own : value;
  const anchor = React.useRef<unknown>(null);
  const panel = React.useRef<React.ComponentRef<typeof View>>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  // A press keeps it open when the mouse goes away.
  const pinned = React.useRef(false);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  // A browser keeps the handler it had when the mouse came in, so what that reads has to be in a ref.
  const current = React.useRef(open);
  React.useEffect(() => {
    current.current = open;
  });
  const go = (next: string | null, el?: unknown) => {
    clearTimeout(timer.current);
    if (el) anchor.current = el;
    if (next === null) pinned.current = false;
    if (value === undefined) setOwn(next);
    if (next !== current.current) onValueChange?.(next);
    current.current = next;
  };
  const leave = () => {
    clearTimeout(timer.current);
    if (!pinned.current) timer.current = setTimeout(() => go(null), 200);
  };
  const close = () => go(null);
  const api = {
    open,
    press: (label: string, el: unknown) => {
      const shut = open === label && pinned.current;
      pinned.current = !shut;
      go(shut ? null : label, el);
    },
    hover: (label: string, el: unknown) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => go(label, el), current.current === null ? 50 : 0);
    },
    leave,
    down: (label: string, el: unknown) => {
      pinned.current = true;
      go(label, el);
      setTimeout(
        () => (panel.current as Focusable | null)?.querySelector?.("[href], [tabindex]")?.focus?.(),
        t.time.pop,
      );
    },
    close,
  };
  // The panel stays what it was while it goes.
  const [last, setLast] = React.useState(open);
  if (open !== null && open !== last) setLast(open);
  const items = React.Children.toArray(children).flatMap((c) =>
    React.isValidElement<Item>(c) && c.type === NavigationMenuItem ? [c.props] : [],
  );
  const now = items.find((i) => i.label === last);
  const wide = Math.min(544, window.width - 32);
  return (
    <Context value={api}>
      <View
        role="navigation"
        style={[{ maxWidth: "100%", flexDirection: "row", flexWrap: "wrap", gap: 2 }, style]}
        {...props}
      >
        {children}
      </View>
      <Floating
        glides
        open={open !== null}
        anchor={anchor}
        onClose={close}
        align="start"
        onEnter={() => clearTimeout(timer.current)}
        onLeave={leave}
        style={{
          width: wide,
          borderRadius: t.radius.pop,
          borderWidth: t.line.pop,
          borderStyle: "solid",
          borderColor: t.colors.edge,
          backgroundColor: t.colors.popover,
          boxShadow: t.shadow.pop,
        }}
      >
        <View
          ref={panel}
          key={last}
          style={{ flexDirection: "row", flexWrap: "wrap", padding: 8, rowGap: 4 }}
        >
          {React.Children.map(now?.children, (c) => (
            <View style={{ width: wide >= 512 ? "50%" : "100%" }}>{c}</View>
          ))}
        </View>
      </Floating>
    </Context>
  );
}
const useTop = () => {
  const t = useTheme();
  return {
    minHeight: Math.max(t.size.hMd, TOUCH),
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    borderRadius: t.radius.control,
  } as const;
};
const ROW = "[role=navigation]";
const TOPS = "[data-top]";
export function NavigationMenuItem({ label }: Item) {
  const t = useTheme();
  const c = useNav();
  const open = c.open === label;
  const ref = React.useRef<React.ComponentRef<typeof View>>(null);
  const box = useTop();
  return (
    <Press
      {...{ ref }}
      accessibilityRole="button"
      aria-expanded={open}
      shifts={false}
      haptic="press"
      look={{ backgroundColor: t.colors.accent }}
      onPress={() => c.press(label, ref.current)}
      {...web({
        dataSet: { top: "" },
        onHoverIn: () => c.hover(label, ref.current),
        onHoverOut: c.leave,
        onKeyDown: (e: { key: string; preventDefault: () => void }) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            c.down(label, ref.current);
          } else arrows(e, ROW, TOPS, t.rtl);
        },
      })}
      style={[box, { backgroundColor: open ? t.colors.accent : "transparent" }]}
    >
      <Text style={letters(t, { size: t.size.fsControl, weight: "600" })}>{label}</Text>
      <Animated.View
        style={[
          moves(t, ["transform"], t.time.pop),
          { transform: [{ rotate: open ? "180deg" : "0deg" }] },
        ]}
      >
        <IconChevronDown color={t.colors.mutedForeground} size={16} />
      </Animated.View>
    </Press>
  );
}
type Link = { href?: string; onPress?: () => void };
function follow({ href, onPress }: Link) {
  onPress?.();
  // A browser follows the address by itself.
  if (href && Platform.OS !== "web") void Linking.openURL(href).catch(() => {});
}
export function NavigationMenuCard({
  title,
  children,
  icon,
  href,
  onPress,
}: Link & { title: string; children?: React.ReactNode; icon?: React.ReactNode }) {
  const t = useTheme();
  const c = useNav();
  return (
    <Press
      accessibilityRole="link"
      shifts={false}
      {...web({ href })}
      look={{ backgroundColor: t.colors.accent }}
      onPress={() => {
        c.close();
        follow({ href, onPress });
      }}
      style={{
        minHeight: TOUCH,
        flexDirection: "row",
        gap: 12,
        padding: 12,
        borderRadius: t.radius.item,
      }}
    >
      {dressed(icon, {
        color: t.colors.link,
        size: 20,
        text: letters(t, { size: t.size.fsControl }),
      })}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={letters(t, { size: t.size.fsControl, weight: "600" })}>{title}</Text>
        {children ? (
          <Text style={letters(t, { size: t.size.fsSmall, ink: "mutedForeground" })}>
            {children}
          </Text>
        ) : null}
      </View>
    </Press>
  );
}
export function NavigationMenuLink({
  href,
  onPress,
  current,
  children,
}: Link & { current?: boolean; children: React.ReactNode }) {
  const t = useTheme();
  const c = useNav();
  const box = useTop();
  return (
    <Press
      accessibilityRole="link"
      {...(current && { "aria-current": "page" as const })}
      shifts={false}
      look={{ backgroundColor: t.colors.accent }}
      onPress={() => {
        c.close();
        follow({ href, onPress });
      }}
      {...web({
        href,
        dataSet: { top: "" },
        onKeyDown: (e: unknown) => arrows(e, ROW, TOPS, t.rtl),
      })}
      style={box}
    >
      {dressed(children, {
        color: t.colors[current ? "link" : "foreground"],
        size: 16,
        text: letters(t, { size: t.size.fsControl, weight: "600" }),
      })}
    </Press>
  );
}
