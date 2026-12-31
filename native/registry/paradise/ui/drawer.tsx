import * as React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  type TextProps,
  useWindowDimensions,
  View,
  type ViewProps,
} from "react-native";
import {
  GestureDetector,
  type PanGesture,
  ScrollView,
  usePanGesture,
} from "react-native-gesture-handler";
import Animated, {
  Easing,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { drawAs, useKept } from "@/registry/paradise/lib/children";
import { IconX } from "@/registry/paradise/lib/icons";
import { Overlay } from "@/registry/paradise/lib/overlay";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";

const Open = React.createContext<{ open: boolean; setOpen: (open: boolean) => void } | null>(null);
type Pull = {
  title: string;
  pan: PanGesture;
  /** How far the body is scrolled. Only from its top can the sheet be pulled down. */
  scrolled: SharedValue<number>;
  inBody: SharedValue<boolean>;
};
const Sheet = React.createContext<Pull | null>(null);
function useOpen() {
  const c = React.use(Open);
  if (!c) throw new Error("This belongs inside a Drawer");
  return c;
}
/** A sheet from below. It can be pulled down, and follows the finger. */
export function Drawer({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The web also has left and right. A phone has a page for that. */
  side?: "bottom";
  children: React.ReactNode;
}) {
  const [now, setOpen] = useKept(open, defaultOpen, onOpenChange);
  return <Open value={{ open: now, setOpen }}>{children}</Open>;
}
type Part = { render?: React.ReactElement; children?: React.ReactNode };
export function DrawerTrigger({ render, children }: Part) {
  const { open, setOpen } = useOpen();
  return drawAs(render, <Button />, {
    children,
    "aria-expanded": open,
    onPress: () => setOpen(true),
  });
}
export function DrawerClose({ render, children }: Part) {
  const { setOpen } = useOpen();
  return drawAs(render, <Button variant="outline" />, { children, onPress: () => setOpen(false) });
}
const TIME = { duration: 300, easing: Easing.bezier(0.32, 0.72, 0, 1) };
const BACK = { stiffness: 420, damping: 40 };
/** Below the sheet, so nothing shows through when it is pulled up a little. */
const SPARE = 80;
export function DrawerContent({
  children,
  closeLabel = "Close",
  showClose = true,
  style,
  ...props
}: ViewProps & { closeLabel?: string; showClose?: boolean }) {
  const t = useTheme();
  const { open, setOpen } = useOpen();
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const title = React.useId();
  const [shown, setShown] = React.useState(open);
  if (open && !shown) setShown(true);
  const [ready, setReady] = React.useState(false);
  const height = useSharedValue(0);
  const y = useSharedValue(window.height);
  const scrolled = useSharedValue(0);
  const inBody = useSharedValue(false);
  const start = useSharedValue(0);
  const gone = () => {
    setShown(false);
    setReady(false);
  };
  React.useEffect(() => {
    if (!ready) return;
    if (t.still) {
      y.set(open ? 0 : height.get());
      if (!open) gone();
      return;
    }
    if (open) y.set(withTiming(0, TIME));
    else
      y.set(
        withTiming(height.get(), TIME, (finished) => {
          "worklet";
          if (finished) scheduleOnRN(gone);
        }),
      );
  }, [open, ready, t.still, y, height]);
  const close = () => setOpen(false);
  const browser = Platform.OS === "web";
  const pan = usePanGesture({
    activeOffsetY: 10,
    failOffsetX: [-24, 24],
    onActivate: () => {
      "worklet";
      start.set(0);
    },
    onUpdate: (e) => {
      "worklet";
      // The body scrolls first. From its top on, the same finger takes the sheet along.
      if (inBody.get() && (browser || scrolled.get() > 0)) {
        start.set(e.translationY);
        return;
      }
      const by = e.translationY - start.get();
      // Further up than open it gives way less and less.
      y.set(by > 0 ? by : -40 * (1 - 1 / (1 - by / 120)));
    },
    onDeactivate: (e) => {
      "worklet";
      const flung = e.velocityY > 700 && y.get() > 0;
      if (!e.canceled && (flung || y.get() > height.get() * 0.35)) scheduleOnRN(close);
      else y.set(withSpring(0, { ...BACK, velocity: e.velocityY }));
    },
    onFinalize: () => {
      "worklet";
      inBody.set(false);
    },
  });
  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  const shade = useAnimatedStyle(() => ({
    opacity: interpolate(y.get(), [0, Math.max(height.get(), 1)], [1, 0], "clamp"),
  }));
  const value = React.useMemo(
    () => ({ title, pan, scrolled, inBody }),
    [title, pan, scrolled, inBody],
  );
  const round = { borderTopStartRadius: t.radius.box, borderTopEndRadius: t.radius.box };
  return (
    <Overlay shown={shown} onClose={close} title={title}>
      <Animated.View
        style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(20, 18, 30, 0.5)" }, shade]}
      >
        {/* A finger beside the sheet closes it. A screen reader has the button for that. */}
        <Pressable
          style={{ flex: 1 }}
          onPress={close}
          accessible={false}
          importantForAccessibility="no"
          {...web({ tabIndex: -1, "aria-hidden": true })}
        />
      </Animated.View>
      <KeyboardAvoidingView
        behavior="padding"
        pointerEvents="box-none"
        style={{
          flex: 1,
          justifyContent: "flex-end",
          alignItems: "center",
          paddingTop: Math.max(insets.top + 12, window.height * 0.12),
        }}
      >
        <GestureDetector gesture={pan} touchAction="none" userSelect="auto">
          <Animated.View
            onLayout={(e) => {
              const h = e.nativeEvent.layout.height;
              if (!ready) y.set(h);
              height.set(h);
              setReady(true);
            }}
            style={[
              {
                width: "100%",
                maxWidth: 576,
                flexShrink: 1,
                minHeight: 0,
                ...round,
                borderTopWidth: t.line.pop,
                borderColor: t.colors.edge,
                backgroundColor: t.colors.popover,
                boxShadow: "0px 0px 40px 0px rgba(20, 18, 30, 0.25)",
                paddingBottom: insets.bottom,
                opacity: ready ? 1 : 0,
              },
              sheet,
              style,
            ]}
            {...props}
          >
            <View
              style={{
                alignSelf: "center",
                marginTop: 10,
                width: 44,
                height: 6,
                borderRadius: 3,
                backgroundColor: t.colors.input,
                opacity: 0.5,
              }}
            />
            <Sheet value={value}>{children}</Sheet>
            {showClose && (
              <View style={{ position: "absolute", top: 14, end: 14 }}>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  accessibilityLabel={closeLabel}
                  haptic={null}
                  onPress={close}
                >
                  <IconX color={t.colors.mutedForeground} />
                </Button>
              </View>
            )}
            <View
              pointerEvents="none"
              style={{
                position: "absolute",
                start: 0,
                end: 0,
                bottom: -SPARE,
                height: SPARE,
                backgroundColor: t.colors.popover,
              }}
            />
          </Animated.View>
        </GestureDetector>
      </KeyboardAvoidingView>
    </Overlay>
  );
}
export function DrawerHeader({ style, ...props }: ViewProps) {
  return (
    <View style={[{ gap: 4, padding: 20, paddingEnd: 56, paddingBottom: 12 }, style]} {...props} />
  );
}
export function DrawerTitle({ style, ...props }: TextProps) {
  const t = useTheme();
  return (
    <Text
      nativeID={React.use(Sheet)?.title}
      accessibilityRole="header"
      style={[
        letters(t, {
          size: 18,
          role: "title",
          lead: 1.25,
        }),
        style,
      ]}
      {...props}
    />
  );
}
export function DrawerDescription({ style, ...props }: TextProps) {
  const t = useTheme();
  return (
    <Text
      style={[letters(t, { size: t.size.fsControl, ink: "mutedForeground" }), style]}
      {...props}
    />
  );
}
/** What is long scrolls here, and the head and the buttons stay. */
export function DrawerBody({ style, children, ...props }: ViewProps) {
  const sheet = React.use(Sheet);
  return (
    <ScrollView
      simultaneousWith={sheet?.pan}
      bounces={false}
      overScrollMode="never"
      keyboardShouldPersistTaps="handled"
      scrollEventThrottle={16}
      onScroll={(e) => sheet?.scrolled.set(e.nativeEvent.contentOffset.y)}
      onTouchStart={() => sheet?.inBody.set(true)}
      style={[{ flexGrow: 0, flexShrink: 1 }, web({ touchAction: "pan-y" })]}
      contentContainerStyle={[{ paddingHorizontal: 20, paddingVertical: 8 }, style]}
      {...props}
    >
      {children}
    </ScrollView>
  );
}
export function DrawerFooter({ style, children, ...props }: ViewProps) {
  const t = useTheme();
  return (
    <View
      style={[
        {
          flexDirection: "row",
          gap: 8,
          padding: 20,
          borderTopWidth: 1,
          borderColor: t.colors.border,
        },
        style,
      ]}
      {...props}
    >
      {React.Children.map(children, (c) => c && <View style={{ flex: 1 }}>{c}</View>)}
    </View>
  );
}
