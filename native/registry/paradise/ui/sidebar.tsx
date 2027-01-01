import * as React from "react";
import {
  type GestureResponderEvent,
  type LayoutChangeEvent,
  Linking,
  Platform,
  ScrollView,
  Text,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewProps,
} from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { dressed, drawAs } from "@/registry/paradise/lib/children";
import { IconLayoutSidebar, IconMenu2, IconX } from "@/registry/paradise/lib/icons";
import { Shade, useShown } from "@/registry/paradise/lib/open";
import { Overlay } from "@/registry/paradise/lib/overlay";
import { Press } from "@/registry/paradise/lib/press";
import { useSide } from "@/registry/paradise/lib/side";
import { letters, moves, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { Tooltip } from "@/registry/paradise/ui/tooltip";

type State = {
  narrow: boolean;
  setNarrow: (narrow: boolean) => void;
  phone: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
};
const Context = React.createContext<State | null>(null);
export function useSidebar() {
  const state = React.use(Context);
  if (!state) throw new Error("useSidebar needs a SidebarProvider above it");
  return state;
}
/** Holds the page and its sidebar. On a phone the sidebar is a drawer, wide it folds to a row of icons. */
export function SidebarProvider({
  defaultNarrow = false,
  style,
  ...props
}: ViewProps & { defaultNarrow?: boolean }) {
  const [narrow, setNarrow] = React.useState(defaultNarrow);
  const [open, setOpen] = React.useState(false);
  const phone = useWindowDimensions().width < 768;
  const state = React.useMemo(
    () => ({ narrow, setNarrow, phone, open, setOpen }),
    [narrow, phone, open],
  );
  return (
    <Context value={state}>
      <View style={[{ flex: 1, width: "100%", flexDirection: "row" }, style]} {...props} />
    </Context>
  );
}

type Mark = { id: string; y: number; height: number };
/** Where the mark of the open page goes. */
const Marked = React.createContext<React.Dispatch<React.SetStateAction<Mark | null>> | null>(null);
/** How far down the box round a line lies. */
const Above = React.createContext(0);
/** The box round some lines, which tells them where it lies. */
function Box({ onLayout, children, ...props }: ViewProps) {
  const [y, setY] = React.useState(0);
  return (
    <View
      onLayout={(e) => {
        setY(e.nativeEvent.layout.y);
        onLayout?.(e);
      }}
      {...props}
    >
      <Above value={y}>{children}</Above>
    </View>
  );
}
/** The lines of the menu, with the mark that glides to the open one. */
function Lines({ label, children }: { label: string; children: React.ReactNode }) {
  const t = useTheme();
  const side = useSide();
  const [mark, setMark] = React.useState<Mark | null>(null);
  return (
    <ScrollView
      bounces={false}
      overScrollMode="never"
      keyboardShouldPersistTaps="handled"
      style={[{ flex: 1 }, web({ scrollbarWidth: "thin" })]}
      contentContainerStyle={{ flexGrow: 1 }}
    >
      <View
        accessibilityLabel={label}
        {...web({ role: "navigation" })}
        style={{ flexGrow: 1, gap: 12, padding: 12 }}
      >
        {mark && (
          <Animated.View
            pointerEvents="none"
            style={[
              moves(t, ["transform", "height"], t.time.pop),
              {
                position: "absolute",
                top: 0,
                start: 12,
                end: 12,
                height: mark.height,
                borderRadius: Math.min(t.radius.control, 12),
                backgroundColor: side.primary,
                transform: [{ translateY: mark.y }],
              },
            ]}
          >
            <Side />
          </Animated.View>
        )}
        <Marked value={setMark}>{children}</Marked>
      </View>
    </ScrollView>
  );
}
/** The short line beside the open page, in the styles that draw one. */
function Side() {
  const t = useTheme();
  const side = useSide();
  if (!side.mark) return null;
  return (
    <View
      style={{
        position: "absolute",
        start: 0,
        top: 6,
        bottom: 6,
        width: side.mark,
        borderRadius: side.mark,
        backgroundColor: t.colors.primary,
      }}
    />
  );
}
export function Sidebar({
  children,
  label = "Main",
  closeLabel = "Close",
  style,
  ...props
}: ViewProps & { label?: string; closeLabel?: string }) {
  const t = useTheme();
  const side = useSide();
  const { narrow, phone } = useSidebar();
  if (phone)
    return (
      <Panel label={label} closeLabel={closeLabel} style={style} {...props}>
        {children}
      </Panel>
    );
  return (
    <Animated.View
      style={[
        moves(t, ["width"], t.time.pop),
        {
          width: narrow ? Math.max(t.size.hMd, TOUCH) + 24 : 240,
          flexShrink: 0,
          overflow: "hidden",
          borderEndWidth: 1,
          borderColor: side.border,
          backgroundColor: side.back,
        },
        style,
      ]}
      {...props}
    >
      <Lines label={label}>{children}</Lines>
    </Animated.View>
  );
}
/** The drawer of a phone: from the side the app reads from. A finger can push it back. */
function Panel({
  label,
  closeLabel,
  children,
  style,
  ...props
}: ViewProps & { label: string; closeLabel: string }) {
  const t = useTheme();
  const side = useSide();
  const { open, setOpen } = useSidebar();
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { shown, here } = useShown(open, t);
  const width = Math.min(288, window.width - 48);
  const away = t.rtl ? 1 : -1;
  const pulled = useSharedValue(0);
  React.useEffect(() => {
    if (open) pulled.set(0);
  }, [open, pulled]);
  const close = () => setOpen(false);
  const pan = usePanGesture({
    runOnJS: true,
    activeOffsetX: [-12, 12],
    failOffsetY: [-16, 16],
    onUpdate: (e) => pulled.set(Math.max(0, e.translationX * away)),
    onDeactivate: (e) => {
      if (!e.canceled && (e.translationX * away > width * 0.35 || e.velocityX * away > 700))
        close();
      else pulled.set(withTiming(0, { duration: t.still ? 0 : t.time.fast }));
    },
  });
  const pull = useAnimatedStyle(() => ({ transform: [{ translateX: pulled.get() * away }] }));
  return (
    <Overlay shown={shown} onClose={close}>
      <Shade here={here} onPress={close} />
      <GestureDetector gesture={pan} touchAction="pan-y">
        <Animated.View
          pointerEvents="box-none"
          style={[{ position: "absolute", top: 0, bottom: 0, start: 0, width }, pull]}
        >
          <Animated.View
            style={[
              moves(t, ["transform"], t.time.pop),
              {
                flex: 1,
                paddingTop: insets.top,
                paddingBottom: insets.bottom,
                paddingStart: t.rtl ? insets.right : insets.left,
                borderEndWidth: t.line.pop,
                borderColor: side.border,
                backgroundColor: side.back,
                transform: [{ translateX: here ? 0 : away * width }],
              },
              style,
            ]}
            {...props}
          >
            <View style={{ alignItems: "flex-end", paddingHorizontal: 8, paddingTop: 8 }}>
              <Press
                accessibilityRole="button"
                accessibilityLabel={closeLabel}
                onPress={close}
                style={{
                  width: TOUCH,
                  height: TOUCH,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: t.radius.control,
                }}
                look={{ backgroundColor: side.accent }}
              >
                <IconX color={side.ink} size={18} />
              </Press>
            </View>
            <Lines label={label}>{children}</Lines>
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </Overlay>
  );
}
/** Opens the drawer on a phone and folds the sidebar elsewhere. */
export function SidebarTrigger({ style }: { style?: ViewProps["style"] }) {
  const { narrow, setNarrow, phone, setOpen } = useSidebar();
  const own = [{ alignSelf: "flex-start" as const, marginStart: -8 }, style];
  return phone ? (
    <IconButton label="Open the menu" style={own} onPress={() => setOpen(true)}>
      <IconMenu2 />
    </IconButton>
  ) : (
    <IconButton
      label={narrow ? "Widen the menu" : "Fold the menu"}
      aria-expanded={!narrow}
      style={own}
      onPress={() => setNarrow(!narrow)}
    >
      <IconLayoutSidebar />
    </IconButton>
  );
}
export function SidebarHeader({ style, children, ...props }: ViewProps) {
  const t = useTheme();
  const side = useSide();
  return (
    <Box
      style={[
        {
          minHeight: t.size.hMd,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingHorizontal: 6,
          overflow: "hidden",
        },
        style,
      ]}
      {...props}
    >
      {dressed(children, {
        color: side.ink,
        size: 20,
        text: letters(t, { size: t.size.fsControl, weight: "700" }),
        props: { numberOfLines: 1 },
      })}
    </Box>
  );
}
export function SidebarFooter({ style, ...props }: ViewProps) {
  return <Box style={[{ marginTop: "auto", paddingTop: 12 }, style]} {...props} />;
}
export function SidebarGroup({ label, style, children, ...props }: ViewProps & { label?: string }) {
  const t = useTheme();
  const side = useSide();
  const { narrow, phone } = useSidebar();
  return (
    <Box style={[{ gap: 2 }, style]} {...props}>
      {!!label && (
        <Animated.View
          style={[
            moves(t, ["opacity"], t.time.pop),
            { paddingHorizontal: 10, paddingBottom: 4, opacity: narrow && !phone ? 0 : 0.75 },
          ]}
        >
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            style={[letters(t, { size: t.size.fsSmall, weight: "600" }), { color: side.ink }]}
          >
            {label}
          </Text>
        </Animated.View>
      )}
      {children}
    </Box>
  );
}
/** A page. Take `onPress` to go through a router, or `href`. */
export function SidebarItem({
  icon,
  active = false,
  badge,
  href,
  onPress,
  render,
  children,
  style,
  onLayout,
  ...props
}: Omit<React.ComponentProps<typeof Press>, "children" | "onPress" | "style"> & {
  icon: React.ReactNode;
  active?: boolean;
  badge?: React.ReactNode;
  children: string;
  href?: string;
  /** `preventDefault()` keeps it from following `href`. */
  onPress?: (e: GestureResponderEvent) => void;
  render?: React.ReactElement;
  style?: ViewProps["style"];
}) {
  const t = useTheme();
  const side = useSide();
  const { narrow, phone, setOpen } = useSidebar();
  const small = narrow && !phone;
  const id = React.useId();
  const mark = React.use(Marked);
  const above = React.use(Above);
  const [at, setAt] = React.useState<{ y: number; height: number; width: number } | null>(null);
  React.useEffect(() => {
    if (!active || !at || !mark) return;
    mark({ id, y: above + at.y, height: at.height });
    return () => mark((now) => (now?.id === id ? null : now));
  }, [active, at, above, id, mark]);
  const color = active ? side.primaryInk : side.ink;
  const press = (e?: unknown) => {
    const event = e as GestureResponderEvent | undefined;
    if (event) onPress?.(event);
    // A browser follows the address by itself.
    if (Platform.OS !== "web" && href && !event?.defaultPrevented)
      void Linking.openURL(href).catch(() => {});
    if (phone) setOpen(false);
  };
  const words: TextStyle = letters(t, {
    size: t.size.fsControl,
    weight: active ? "700" : "500",
    lead: 1.3,
  });
  const fade = [moves(t, ["opacity"], t.time.pop), { opacity: small ? 0 : 1 }];
  const inside = (
    <>
      {/* The mark that glides draws this once it knows where the line is. */}
      {active && !at && <Side />}
      <View>{dressed(icon, { color, size: 20, text: words })}</View>
      {/* Stays while the menu folds, so the edge cuts it and it does not blink away. */}
      <Animated.View style={[{ flex: 1, minWidth: 0 }, fade]}>
        <Text numberOfLines={1} style={[words, { color }]}>
          {children}
        </Text>
      </Animated.View>
      {badge != null && (
        <Animated.View
          style={fade}
          accessibilityElementsHidden={small}
          importantForAccessibility={small ? "no-hide-descendants" : "auto"}
        >
          {badge}
        </Animated.View>
      )}
    </>
  );
  const laid = (e: LayoutChangeEvent) => {
    const { y, height, width } = e.nativeEvent.layout;
    setAt({ y, height, width });
    onLayout?.(e);
  };
  const line = render ? (
    drawAs(render, render, { children: inside, onPress: press })
  ) : (
    <Press
      accessibilityRole="link"
      accessibilityLabel={small ? children : undefined}
      aria-selected={active}
      shifts={false}
      haptic={active ? null : "tick"}
      onPress={press}
      look={active ? undefined : { backgroundColor: side.accent }}
      {...web({ "aria-current": active ? "page" : undefined, "aria-selected": undefined, href })}
      style={[
        {
          // The tooltip's box is as wide as what is in it, so the line is told.
          width: at?.width,
          minHeight: Math.max(TOUCH, t.size.hItem),
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingHorizontal: 10,
          overflow: "hidden",
          borderRadius: Math.min(t.radius.control, 12),
          backgroundColor: active && !at ? side.primary : "transparent",
        },
        web({ outlineColor: active ? side.primaryInk : side.ring, outlineOffset: -2 }),
        style,
      ]}
      {...props}
    >
      {inside}
    </Press>
  );
  // The tooltip is always there, only switched off: one that comes and goes would make a new link in the middle of the fold.
  return (
    <View onLayout={laid}>
      <Tooltip label={children} side={t.rtl ? "left" : "right"} disabled={!small}>
        {line}
      </Tooltip>
    </View>
  );
}
