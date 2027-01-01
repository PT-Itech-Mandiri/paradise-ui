import * as React from "react";
import { type StyleProp, View, type ViewProps, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { dressed, drawAs, useKept } from "@/registry/paradise/lib/children";
import { IconChevronLeft, IconChevronRight } from "@/registry/paradise/lib/icons";
import { Press } from "@/registry/paradise/lib/press";
import { letters, moves, TOUCH, useTheme } from "@/registry/paradise/lib/theme";

const Context = React.createContext<{
  open: boolean;
  toggle: () => void;
  disabled: boolean;
} | null>(null);
function useCollapsible() {
  const c = React.use(Context);
  if (!c) throw new Error("This belongs inside a Collapsible");
  return c;
}
/** A part that opens under its own button. */
export function Collapsible({
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  style,
  ...props
}: ViewProps & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
}) {
  const [now, set] = useKept(open, defaultOpen, onOpenChange);
  return (
    <Context value={{ open: now, toggle: () => set(!now), disabled }}>
      <View style={[{ width: "100%" }, style]} {...props} />
    </Context>
  );
}
export function CollapsibleTrigger({
  render,
  style,
  children,
}: {
  render?: React.ReactElement;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}) {
  const t = useTheme();
  const { open, toggle, disabled } = useCollapsible();
  if (render)
    return drawAs(render, render, { children, "aria-expanded": open, disabled, onPress: toggle });
  const Chevron = t.rtl ? IconChevronLeft : IconChevronRight;
  return (
    <Press
      accessibilityRole="button"
      aria-expanded={open}
      disabled={disabled}
      shifts={false}
      haptic="tick"
      onPress={toggle}
      look={{ backgroundColor: t.colors.accent }}
      style={[
        {
          alignSelf: "flex-start",
          maxWidth: "100%",
          minHeight: Math.max(TOUCH, t.size.hSm),
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          paddingEnd: 8,
          borderRadius: t.radius.item,
        },
        style,
      ]}
    >
      <Animated.View
        style={[
          moves(t, ["transform"], t.time.pop),
          { transform: [{ rotate: open ? (t.rtl ? "-90deg" : "90deg") : "0deg" }] },
        ]}
      >
        <Chevron color={t.colors.mutedForeground} size={18} />
      </Animated.View>
      {dressed(children, {
        color: t.colors.foreground,
        size: 18,
        text: letters(t, { size: t.size.fsControl, weight: "600", lead: 1.4 }),
      })}
    </Press>
  );
}
/** The room opens at once and the words come in after it. */
export function CollapsibleContent(props: ViewProps) {
  return useCollapsible().open ? <Panel {...props} /> : null;
}
function Panel({ children, style, ...props }: ViewProps) {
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
          paddingTop: 8,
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
        text: letters(t, { role: "body" }),
      })}
    </Animated.View>
  );
}
