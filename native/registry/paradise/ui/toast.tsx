import * as React from "react";
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  GestureHandlerRootView,
  usePanGesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { feel } from "@/registry/paradise/lib/feel";
import {
  IconAlertTriangle,
  IconCircleCheck,
  IconInfoCircle,
  IconX,
  IconXboxX,
} from "@/registry/paradise/lib/icons";
import { TopLayer, useTopLayer } from "@/registry/paradise/lib/overlay";
import { thrown } from "@/registry/paradise/lib/spring";
import { letters, moves, useTheme } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { Spinner } from "@/registry/paradise/ui/spinner";

type Type = "success" | "error" | "warning" | "info" | "loading";
export type ToastWords = {
  title: string;
  description?: string;
  type?: Type;
  /** Milliseconds. 0 stays until someone closes it. */
  timeout?: number;
  actionProps?: { children: string; onPress: () => void };
};
type Item = ToastWords & { id: string; leaving: boolean };

let items: readonly Item[] = [];
let count = 0;
const listeners = new Set<() => void>();
const put = (next: readonly Item[]) => {
  items = next;
  for (const l of listeners) l();
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
const AWAY = 260;
const wordsOf = (w: string | ToastWords): ToastWords => (typeof w === "string" ? { title: w } : w);
const told = ({ type, title, description }: ToastWords) => {
  if (type === "success" || type === "error" || type === "warning") feel(type);
  // Android reads the message out by itself, from its live region.
  if (Platform.OS === "ios")
    AccessibilityInfo.announceForAccessibility([title, description].filter(Boolean).join(". "));
};
/** Call it from anywhere: `toast.add({ title: "Saved", type: "success" })`, or `toast.promise(work, { ... })`. */
export const toast = {
  add(words: ToastWords): string {
    const id = `toast-${++count}`;
    put([{ ...words, id, leaving: false }, ...items]);
    told(words);
    return id;
  },
  update(id: string, words: Partial<ToastWords>) {
    put(items.map((i) => (i.id === id ? { ...i, ...words } : i)));
  },
  close(id: string) {
    if (!items.some((i) => i.id === id && !i.leaving)) return;
    put(items.map((i) => (i.id === id ? { ...i, leaving: true } : i)));
    setTimeout(() => put(items.filter((i) => i.id !== id)), AWAY);
  },
  async promise<T>(
    work: Promise<T>,
    say: {
      loading: string | ToastWords;
      success: string | ToastWords | ((value: T) => string | ToastWords);
      error: string | ToastWords | ((reason: unknown) => string | ToastWords);
    },
  ): Promise<T> {
    const id = toast.add({ type: "loading", timeout: 0, ...wordsOf(say.loading) });
    const end = (words: string | ToastWords, type: Type) => {
      const now = { type, timeout: undefined, ...wordsOf(words) };
      toast.update(id, now);
      told(now);
    };
    try {
      const value = await work;
      end(typeof say.success === "function" ? say.success(value) : say.success, "success");
      return value;
    } catch (reason) {
      end(typeof say.error === "function" ? say.error(reason) : say.error, "error");
      throw reason;
    }
  },
};

function Sign({ type }: { type: Type }) {
  const t = useTheme();
  if (type === "loading") return <Spinner color={t.colors.mutedForeground} size={20} />;
  if (type === "success") return <IconCircleCheck color={t.colors.success} size={20} />;
  if (type === "error") return <IconXboxX color={t.colors.destructive} size={20} />;
  if (type === "warning") return <IconAlertTriangle color={t.colors.warning} size={20} />;
  return <IconInfoCircle color={t.colors.info} size={20} />;
}
const PEEK = 11;
const GAP = 12;
const SHOWN = 3;
function One({
  item,
  index,
  up,
  front,
  open,
  timeout,
  onHeight,
}: {
  item: Item;
  index: number;
  /** How far the ones before it push it up when all are shown. */
  up: number;
  front: number;
  open: boolean;
  timeout: number;
  onHeight: (id: string, height: number) => void;
}) {
  const t = useTheme();
  const [own, setOwn] = React.useState(0);
  const [here, setHere] = React.useState(false);
  const [held, setHeld] = React.useState(false);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const last = useSharedValue(0);
  const { id, leaving } = item;
  React.useEffect(() => {
    if (own) setHere(true);
  }, [own]);
  const time = item.timeout ?? timeout;
  React.useEffect(() => {
    if (!time || open || held || leaving) return;
    const over = setTimeout(() => toast.close(id), time);
    return () => clearTimeout(over);
  }, [id, time, open, held, leaving, item.title]);
  const close = () => toast.close(id);
  const pan = usePanGesture({
    minDistance: 8,
    onBegin: () => {
      "worklet";
      scheduleOnRN(setHeld, true);
    },
    onUpdate: (e) => {
      "worklet";
      last.set(Date.now());
      x.set(e.translationX);
      y.set(e.translationY > 0 ? e.translationY : e.translationY * 0.15);
    },
    onDeactivate: (e) => {
      "worklet";
      const aside = Math.abs(e.translationX) > 90 || Math.abs(thrown(e.velocityX, last)) > 700;
      const down = e.translationY > 40 || thrown(e.velocityY, last) > 700;
      if (!e.canceled && (aside || down)) {
        if (aside) x.set(withTiming(Math.sign(e.translationX) * 500, { duration: AWAY }));
        else y.set(withTiming(200, { duration: AWAY }));
        scheduleOnRN(close);
      } else {
        x.set(withSpring(0, { stiffness: 420, damping: 36 }));
        y.set(withSpring(0, { stiffness: 420, damping: 36 }));
      }
    },
    onFinalize: () => {
      "worklet";
      scheduleOnRN(setHeld, false);
    },
  });
  const pulled = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }],
  }));
  const behind = index > 0 && !open;
  const scale = open ? 1 : Math.max(0, 1 - index * 0.06);
  const height = behind ? front || own : own;
  const shift = open ? -up : -(index * PEEK) - (1 - scale) * height;
  const away = !here || leaving;
  const round = Math.min(t.radius.pop, 14);
  return (
    <Animated.View
      pointerEvents={index < SHOWN || open ? "box-none" : "none"}
      style={[
        moves(t, ["transform", "opacity", "height"], 400),
        {
          position: "absolute",
          start: 0,
          end: 0,
          bottom: 0,
          zIndex: 1000 - index,
          height: own ? height : undefined,
          transformOrigin: "bottom",
          opacity: away || (!open && index >= SHOWN) ? 0 : 1,
          transform: [{ translateY: away && !t.still ? own * 1.2 + 24 : shift }, { scale }],
        },
      ]}
    >
      <GestureDetector gesture={pan}>
        <Animated.View
          accessibilityLiveRegion={item.type === "error" ? "assertive" : "polite"}
          accessibilityRole={item.type === "error" ? "alert" : undefined}
          style={[
            own ? { flex: 1 } : null,
            {
              borderRadius: round,
              borderWidth: t.line.pop,
              borderColor: t.colors.edge,
              backgroundColor: t.colors.popover,
              boxShadow: t.shadow.pop,
            },
            pulled,
          ]}
        >
          <View style={[own ? { flex: 1 } : null, { overflow: "hidden", borderRadius: round }]}>
            <Animated.View
              onLayout={(e) => {
                const h = Math.ceil(e.nativeEvent.layout.height + t.line.pop * 2);
                setOwn(h);
                onHeight(id, h);
              }}
              style={[
                moves(t, ["opacity"], 200),
                {
                  flexDirection: "row",
                  alignItems: "flex-start",
                  gap: 12,
                  padding: 14,
                  opacity: behind ? 0 : 1,
                },
              ]}
            >
              {item.type && <Sign type={item.type} />}
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text
                  style={[
                    letters(t, { size: t.size.fsControl, weight: "600" }),
                    { lineHeight: 20 },
                  ]}
                >
                  {item.title}
                </Text>
                {item.description && (
                  <Text
                    style={letters(t, {
                      size: t.size.fsControl,
                      ink: "mutedForeground",
                      lead: 1.375,
                    })}
                  >
                    {item.description}
                  </Text>
                )}
              </View>
              {item.actionProps && (
                <Button
                  variant="outline"
                  size="sm"
                  style={{ marginVertical: -4 }}
                  onPress={item.actionProps.onPress}
                >
                  {item.actionProps.children}
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon-sm"
                accessibilityLabel="Dismiss"
                haptic={null}
                style={{ marginVertical: -6, marginEnd: -6 }}
                onPress={close}
              >
                <IconX color={t.colors.mutedForeground} />
              </Button>
            </Animated.View>
          </View>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}
const Settings = { timeout: 5000, offset: 0 };
function List() {
  const insets = useSafeAreaInsets();
  const all = React.useSyncExternalStore(
    subscribe,
    () => items,
    () => items,
  );
  const [heights, setHeights] = React.useState<Record<string, number>>({});
  const [open, setOpen] = React.useState(false);
  const [slow, setSlow] = React.useState(false);
  React.useEffect(() => {
    void AccessibilityInfo.isScreenReaderEnabled().then(setSlow);
    const watch = AccessibilityInfo.addEventListener("screenReaderChanged", setSlow);
    return () => watch.remove();
  }, []);
  const there = all.filter((i) => !i.leaving);
  if (open && there.length < 2) setOpen(false);
  const front = heights[there[0]?.id ?? ""] ?? 0;
  if (!all.length) return null;
  return (
    <GestureHandlerRootView style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          top: insets.top,
          start: 16 + insets.left,
          end: 16 + insets.right,
          bottom: Math.max(16, insets.bottom) + Settings.offset,
          maxWidth: 480,
        }}
      >
        {all.map((i) => {
          const index = Math.max(0, there.indexOf(i));
          const up = there.slice(0, index).reduce((n, o) => n + (heights[o.id] ?? 0) + GAP, 0);
          return (
            <One
              key={i.id}
              item={i}
              index={index}
              up={up}
              front={front}
              open={open}
              // Listening takes longer than reading.
              timeout={Settings.timeout * (slow ? 3 : 1)}
              onHeight={(id, h) => setHeights((all) => (all[id] === h ? all : { ...all, [id]: h }))}
            />
          );
        })}
        {there.length > 1 && !open && (
          // Over the ones that look out behind the front one. A press shows them all, and their time stands still.
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Show all ${there.length} messages`}
            onPress={() => setOpen(true)}
            style={{
              position: "absolute",
              start: 0,
              end: 0,
              bottom: front,
              height: 44,
              zIndex: 2000,
            }}
          />
        )}
      </View>
    </GestureHandlerRootView>
  );
}
/** Once, as the last thing in the root of the app. A sheet or a dialog draws the messages over itself. */
export function Toaster({
  timeout = 5000,
  offset = 0,
}: {
  timeout?: number;
  /** Room for a tab bar below. */
  offset?: number;
}) {
  Settings.timeout = timeout;
  Settings.offset = offset;
  useTopLayer(List);
  return <TopLayer />;
}
