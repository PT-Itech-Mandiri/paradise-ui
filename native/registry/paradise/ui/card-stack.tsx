import * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { feel } from "@/registry/paradise/lib/feel";
import { IconChevronLeft, IconChevronRight } from "@/registry/paradise/lib/icons";
import { askew } from "@/registry/paradise/lib/seat";
import { bounce } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";
import { IconButton } from "@/registry/paradise/ui/icon-button";

export type StackCard = {
  id: string;
  /** Written under the pile and read aloud. */
  name: string;
  face: React.ReactNode;
};
export type StackMoment = "lift" | "under" | "land";
const LIE = { stiffness: 210, damping: 25 };
const AWAY = { stiffness: 230, damping: 26 };
/** How far to the side a card has to be, in widths, before it can go under the pile or come out on top of it. */
const CLEAR = 1.12;
const mod = (a: number, n: number) => ((a % n) + n) % n;
/** How deep card `i` of `n` lies when card `on` is on top: 0 on top, n - 1 at the foot. `on` counts on and on. */
export const depthOf = (i: number, on: number, n: number) => mod(i - on, n);
/** The shortest way round to a card, forwards or back. */
export function wayRound(on: number, to: number, n: number): number {
  const ahead = mod(to - on, n);
  return ahead > n / 2 ? ahead - n : ahead;
}

/**
 * A pile of cards to leaf through. Pull the top one aside and let go: it goes round and under the pile. Going back, the last
 * one comes out from below and lies on top. Tap, swipe or use the buttons, as fast as you like.
 */
export function CardStack({
  label,
  cards,
  index: asked,
  defaultIndex = 0,
  onIndexChange,
  ratio = 5 / 7,
  size = 248,
  onMoment,
  style,
}: {
  label: string;
  cards: readonly StackCard[];
  /** The card on top. */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Width of a card for a height of 1. */
  ratio?: number;
  /** Widest card in points. */
  size?: number;
  onMoment?: (moment: StackMoment) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [width, setWidth] = React.useState(0);
  const w = Math.round(Math.min(size, (width || 360) * 0.56));
  const h = Math.round(w / ratio);
  const n = cards.length;
  // Counts on and on, so that a card knows whether it went under the pile or came out of it.
  const [on, setOn] = React.useState(asked ?? defaultIndex);
  const [side, setSide] = React.useState<1 | -1>(-1);
  const go = (by: number, to: 1 | -1 = -1) => {
    if (n < 2 || !by) return;
    feel("tick");
    setSide(to);
    setOn(on + by);
    onIndexChange?.(mod(on + by, n));
  };
  React.useEffect(() => {
    if (asked !== undefined && n) setOn((o) => o + wayRound(o, asked, n));
  }, [asked, n]);
  const top = cards[mod(on, Math.max(1, n))];
  const words = top ? `${mod(on, n) + 1} of ${n}` : "No cards";
  const Back = t.rtl ? IconChevronRight : IconChevronLeft;
  const Next = t.rtl ? IconChevronLeft : IconChevronRight;
  return (
    <View
      accessibilityLabel={label}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[{ alignSelf: "stretch", alignItems: "center", gap: 12 }, style]}
    >
      <View style={{ alignSelf: "stretch", alignItems: "center", paddingVertical: 24 }}>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={`${label}, card ${words}${top ? `, ${top.name}` : ""}`}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(e) => go(e.nativeEvent.actionName === "increment" ? 1 : -1)}
          {...web({
            tabIndex: 0,
            onKeyDown: (e: { key: string; preventDefault: () => void }) => {
              const by = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
              if (!by) return;
              e.preventDefault();
              go(e.key.startsWith("Arrow") && t.rtl ? -by : by);
            },
          })}
          style={{ width: w, height: h }}
        >
          {cards.map((c, i) => {
            const deep = depthOf(i, on, n);
            // In a large pile the middle is never seen.
            if (deep > 5 && deep < n - 6) return null;
            return (
              <Piled
                key={c.id}
                id={c.id}
                deep={deep}
                order={on + deep}
                side={side}
                w={w}
                onNext={(to) => go(1, to)}
                onMoment={onMoment}
              >
                {c.face}
              </Piled>
            );
          })}
        </View>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <IconButton variant="outline" label="Card before" disabled={n < 2} onPress={() => go(-1)}>
          <Back />
        </IconButton>
        <View aria-live="polite" style={{ minWidth: 144, flexShrink: 1, alignItems: "center" }}>
          <Text numberOfLines={1} style={letters(t, { weight: t.letters.label })}>
            {top?.name}
          </Text>
          <Text style={letters(t, { ink: "mutedForeground" })}>{words}</Text>
        </View>
        <IconButton variant="outline" label="Next card" disabled={n < 2} onPress={() => go(1)}>
          <Next />
        </IconButton>
      </View>
    </View>
  );
}
/** One card of the pile. It only changes its height in the pile while it is beside it, never through another card. */
function Piled({
  id,
  deep,
  order,
  side,
  w,
  onNext,
  onMoment,
  children,
}: {
  id: string;
  deep: number;
  /** Of two cards the one with the smaller number lies higher. */
  order: number;
  side: 1 | -1;
  w: number;
  onNext: (side: 1 | -1) => void;
  onMoment?: (moment: StackMoment) => void;
  children: React.ReactNode;
}) {
  const t = useTheme();
  const { still } = t;
  // Nobody piles cards quite straight. The one on top was put there with care.
  const place = {
    x: deep ? askew(id) * w * 0.018 : 0,
    y: deep ? askew(id, 1) * w * 0.016 : 0,
    turn: deep ? askew(id, 2) * 3.4 : askew(id, 2) * 0.5,
  };
  const x = useSharedValue(place.x);
  const y = useSharedValue(place.y);
  const turn = useSharedValue(place.turn);
  /** On its way out, to change its height in the pile there. */
  const away = useSharedValue(false);
  const [lies, setLies] = React.useState(order);
  const liesNow = React.useRef(order);
  const now = React.useRef({ place, order });
  now.current = { place, order };
  const settle = () => {
    x.set(bounce(now.current.place.x, LIE, still));
    y.set(bounce(now.current.place.y, LIE, still));
    turn.set(bounce(now.current.place.turn, LIE, still));
  };
  const lay = () => {
    liesNow.current = now.current.order;
    setLies(now.current.order);
  };
  const under = () => {
    lay();
    feel("stop");
    onMoment?.("under");
    settle();
    onMoment?.("land");
  };
  useAnimatedReaction(
    () => away.get() && Math.abs(x.get()) >= w * CLEAR,
    (gone) => {
      if (!gone) return;
      away.set(false);
      scheduleOnRN(under);
    },
  );
  React.useEffect(() => {
    if (liesNow.current === order || still) {
      away.set(false);
      lay();
      return settle();
    }
    // Out on the side it was thrown to, a little further than it has to go.
    const from = x.get();
    const to = Math.abs(from) > w * 0.12 ? Math.sign(from) : side;
    away.set(true);
    x.set(bounce(to * w * (CLEAR + 0.12), AWAY, false));
    y.set(bounce(y.get() * 0.6 - w * 0.03, AWAY, false));
    turn.set(bounce(to * 5, AWAY, false));
    // A card that is interrupted on the way still gets there.
    const late = setTimeout(() => {
      if (!away.get()) return;
      away.set(false);
      under();
    }, 450);
    return () => clearTimeout(late);
  }, [order, deep, w, still]);
  const pan = usePanGesture({
    testID: `card-stack-${id}`,
    enabled: deep === 0,
    runOnJS: true,
    activeOffsetX: [-6, 6],
    failOffsetY: [-14, 14],
    onActivate: () => onMoment?.("lift"),
    onUpdate: (e) => {
      if (still) return;
      x.set(e.translationX);
      y.set(e.translationY * 0.7);
      turn.set((e.translationX / w) * 11);
    },
    onDeactivate: (e) => {
      const far = e.translationX + e.velocityX * 0.16;
      if (!e.canceled && Math.abs(far) > w * 0.4) onNext(far > 0 ? 1 : -1);
      else settle();
    },
  });
  const tap = useTapGesture({
    enabled: deep === 0,
    runOnJS: true,
    onDeactivate: (e) => {
      if (!e.canceled) onNext(-1);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);
  const move = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }, { rotate: `${turn.get()}deg` }],
  }));
  return (
    <GestureDetector gesture={gesture} touchAction="pan-y">
      <Animated.View
        pointerEvents={deep === 0 ? "auto" : "none"}
        aria-hidden={deep !== 0}
        accessibilityElementsHidden={deep !== 0}
        importantForAccessibility={deep !== 0 ? "no-hide-descendants" : "auto"}
        style={[{ position: "absolute", inset: 0, zIndex: 100000 - lies }, move]}
      >
        <View
          style={{
            flex: 1,
            overflow: "hidden",
            borderRadius: w * 0.06,
            boxShadow: "0px 2px 9px 0px rgba(20, 12, 20, 0.26)",
          }}
        >
          {children}
        </View>
      </Animated.View>
    </GestureDetector>
  );
}
