import * as React from "react";
import { type LayoutRectangle, ScrollView, Text, View, type ViewProps } from "react-native";
import Animated from "react-native-reanimated";
import { dressed, useKept } from "@/registry/paradise/lib/children";
import { Press } from "@/registry/paradise/lib/press";
import { letters, moves, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";

type Place = Pick<LayoutRectangle, "x" | "width">;
const Context = React.createContext<{
  id: string;
  value: string | undefined;
  set: (value: string) => void;
  places: Record<string, Place>;
  place: (value: string, at: Place) => void;
} | null>(null);
function useTabs() {
  const c = React.use(Context);
  if (!c) throw new Error("This belongs inside Tabs");
  return c;
}
export function Tabs({
  value,
  defaultValue,
  onValueChange,
  style,
  ...props
}: ViewProps & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}) {
  const t = useTheme();
  const id = React.useId();
  const [now, set] = useKept<string | undefined>(
    value,
    defaultValue,
    (v) => v !== undefined && onValueChange?.(v),
  );
  const [places, setPlaces] = React.useState<Record<string, Place>>({});
  const place = React.useCallback((v: string, { x, width }: Place) => {
    setPlaces((all) =>
      all[v]?.x === x && all[v]?.width === width ? all : { ...all, [v]: { x, width } },
    );
  }, []);
  return (
    <Context value={{ id, value: now, set, places, place }}>
      <View style={[{ minWidth: 0, gap: t.size.gapBox }, style]} {...props} />
    </Context>
  );
}
/** The mark behind or under the chosen tab moves to the next one. A long list scrolls sideways. */
export function TabsList({ style, children, ...props }: ViewProps) {
  const t = useTheme();
  const { value, places } = useTabs();
  const [wide, setWide] = React.useState(0);
  const [view, setView] = React.useState(0);
  const scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const at = value === undefined ? undefined : places[value];
  // The first place is taken without moving there.
  const [placed, setPlaced] = React.useState(false);
  const known = Boolean(at) && wide > 0;
  React.useEffect(() => setPlaced(known), [known]);
  React.useEffect(() => {
    if (at && view && wide > view)
      scroll.current?.scrollTo({
        x: Math.max(0, at.x + at.width / 2 - view / 2),
        animated: !t.still,
      });
  }, [at, view, wide, t.still]);
  const { pad, markHeight } = t.tab;
  return (
    <ScrollView
      ref={scroll}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      onLayout={(e) => setView(e.nativeEvent.layout.width)}
      style={{ flexGrow: 0 }}
      contentContainerStyle={{ minWidth: "100%" }}
    >
      <View
        accessibilityRole="tablist"
        onLayout={(e) => setWide(e.nativeEvent.layout.width)}
        style={[
          {
            flexGrow: 1,
            flexDirection: "row",
            alignItems: "stretch",
            gap: t.tab.gap,
            padding: pad,
            borderRadius: t.tab.round,
            ...t.tab.line,
            borderStyle: "solid",
            borderColor: t.colors.edge,
            backgroundColor: t.ink.tabList,
            boxShadow: t.shadow.well,
          },
          style,
        ]}
        {...props}
      >
        {at && wide > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              placed && moves(t, ["transform", "width"], t.time.pop),
              {
                position: "absolute",
                start: -(t.tab.line.borderStartWidth ?? t.tab.line.borderWidth ?? 0),
                bottom: pad,
                ...(markHeight === null ? { top: pad } : { height: markHeight }),
                width: at.width,
                // A place is counted from the left. From right to left the mark starts on the right.
                transform: [{ translateX: t.rtl ? at.x + at.width - wide : at.x }],
                ...t.tab.mark,
                borderWidth: t.tab.markLine,
                borderColor: t.colors.edge,
                backgroundColor: t.ink.tabMark,
                boxShadow: t.shadow.tabMark,
              },
            ]}
          />
        )}
        {children}
      </View>
    </ScrollView>
  );
}
export function Tab({
  value,
  disabled,
  children,
  style,
  ...props
}: Omit<React.ComponentProps<typeof Press>, "look" | "height" | "shifts"> & { value: string }) {
  const t = useTheme();
  const c = useTabs();
  const on = c.value === value;
  const color = on ? t.ink.tabOn : t.colors.mutedForeground;
  return (
    <Press
      accessibilityRole="tab"
      aria-selected={on}
      disabled={disabled}
      shifts={false}
      haptic={on ? null : "tick"}
      onLayout={(e) => c.place(value, e.nativeEvent.layout)}
      onPress={() => c.set(value)}
      {...web({
        id: `${c.id}-tab-${value}`,
        "aria-controls": on ? `${c.id}-panel-${value}` : undefined,
      })}
      style={[
        {
          flexGrow: 1,
          minHeight: Math.max(TOUCH, t.size.hMd - t.tab.pad * 2),
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          paddingHorizontal: t.size.padControl,
          ...t.tab.mark,
        },
        style,
      ]}
      {...props}
    >
      {dressed(children, {
        color,
        size: 18,
        text: letters(t, { size: t.size.fsControl, weight: "600", lead: 1.3 }),
        props: { numberOfLines: 1 },
      })}
    </Press>
  );
}
/** Only the chosen one is there. Plain words inside become a paragraph. */
export function TabPanel({ value, children, style, ...props }: ViewProps & { value: string }) {
  const t = useTheme();
  const c = useTabs();
  if (c.value !== value) return null;
  const words = React.Children.toArray(children).every((n) => typeof n !== "object");
  return (
    <View
      {...web({
        role: "tabpanel",
        id: `${c.id}-panel-${value}`,
        "aria-labelledby": `${c.id}-tab-${value}`,
      })}
      style={[{ minWidth: 0 }, style]}
      {...props}
    >
      {words ? <Text style={letters(t, { role: "body" })}>{children}</Text> : children}
    </View>
  );
}
