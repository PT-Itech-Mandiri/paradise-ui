import * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { feel } from "@/registry/paradise/lib/feel";
import { IconArrowBackUp, IconCheck, IconX } from "@/registry/paradise/lib/icons";
import { askew } from "@/registry/paradise/lib/seat";
import { bounce } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { IconButton } from "@/registry/paradise/ui/icon-button";

export type DeckSide = "left" | "right";
export type DeckCard = {
  id: string;
  /** Read aloud. */
  name: string;
  face: React.ReactNode;
};
export type DeckChoice = { id: string; side: DeckSide };
/** Which side a card goes to that is let go here, or null when it comes back. Speed counts as much as way. */
export function thrown(x: number, speed: number, w: number): DeckSide | null {
  const far = x + speed * 0.18;
  // Thrown back towards the middle it stays, however far out it was.
  if (Math.abs(far) < w * 0.42 || (x && Math.sign(far) !== Math.sign(x))) return null;
  return far > 0 ? "right" : "left";
}
const LIE = { stiffness: 240, damping: 26 };
const AWAY = { stiffness: 110, damping: 21 };

/**
 * A deck one decides on, card by card: throw it to one side to keep it, to the other to let it go. Every choice can be taken
 * back. The buttons do the same. When the last one is gone, `done` takes its place. From right to left, `right` is the side
 * reading goes to.
 */
export function SwipeDeck({
  label,
  cards,
  left = "Pass",
  right = "Keep",
  onDecide,
  onUndo,
  done,
  ratio = 5 / 7,
  size = 248,
  style,
}: {
  label: string;
  cards: readonly DeckCard[];
  /** What it means to throw it to either side. */
  left?: string;
  right?: string;
  onDecide?: (choice: DeckChoice) => void;
  onUndo?: (choice: DeckChoice) => void;
  /** What is there when all are decided. Words go in a `Text` of their own. */
  done?: React.ReactNode | ((choices: readonly DeckChoice[]) => React.ReactNode);
  /** Width of a card for a height of 1. */
  ratio?: number;
  /** Widest card in points. */
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [width, setWidth] = React.useState(0);
  const w = Math.round(Math.min(size, (width || 360) * 0.66));
  const h = Math.round(w / ratio);
  const [choices, setChoices] = React.useState<readonly DeckChoice[]>([]);
  // The name of the one just taken back, until the next is decided.
  const [back, setBack] = React.useState<string | null>(null);
  const at = choices.length;
  const top = cards[at];
  const decide = (side: DeckSide) => {
    if (!top) return;
    const choice = { id: top.id, side };
    feel(side === "right" ? "on" : "off");
    setChoices([...choices, choice]);
    setBack(null);
    onDecide?.(choice);
  };
  const undo = () => {
    const last = choices.at(-1);
    if (!last) return;
    feel("tick");
    setChoices(choices.slice(0, -1));
    setBack(cards[at - 1]?.name ?? null);
    onUndo?.(last);
  };
  const last = choices.at(-1);
  const said = last && cards.find((c) => c.id === last.id);
  const end = done === undefined ? "All decided" : done;
  const shown = typeof end === "function" ? end(choices) : end;
  const words = back
    ? `${back} is back. `
    : said && last
      ? `${said.name}: ${last.side === "left" ? left : right}. `
      : "";
  return (
    <View
      accessibilityLabel={label}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[{ alignSelf: "stretch", alignItems: "center", gap: 12 }, style]}
    >
      <View style={{ alignSelf: "stretch", alignItems: "center", paddingVertical: 28 }}>
        <View
          accessible={Boolean(top)}
          accessibilityLabel={
            top ? `${top.name}, ${at + 1} of ${cards.length}. ${left} or ${right}.` : undefined
          }
          accessibilityActions={[
            { name: "decrement", label: left },
            { name: "increment", label: right },
          ]}
          onAccessibilityAction={(e) =>
            decide(e.nativeEvent.actionName === "increment" ? "right" : "left")
          }
          {...web({
            tabIndex: 0,
            onKeyDown: (e: { key: string; preventDefault: () => void }) => {
              if (e.key === "ArrowLeft") decide(t.rtl ? "right" : "left");
              else if (e.key === "ArrowRight") decide(t.rtl ? "left" : "right");
              else if (e.key === "Backspace") undo();
              else return;
              e.preventDefault();
            },
          })}
          style={{ width: w, height: h }}
        >
          {!top && (
            <View
              style={{
                position: "absolute",
                inset: 0,
                alignItems: "center",
                justifyContent: "center",
                padding: 20,
                borderRadius: w * 0.06,
                borderWidth: 2,
                borderStyle: "dashed",
                borderColor: t.colors.border,
              }}
            >
              {typeof shown === "string" ? (
                <Text style={[letters(t, { ink: "mutedForeground" }), { textAlign: "center" }]}>
                  {shown}
                </Text>
              ) : (
                shown
              )}
            </View>
          )}
          {cards.map((c, i) => {
            // Two that were thrown are kept in the air, three lie ready.
            if (i < at - 3 || i > at + 3) return null;
            return (
              <Thrown
                key={c.id}
                id={c.id}
                deep={i - at}
                side={i < at ? choices[i]?.side : undefined}
                w={w}
                words={[left, right]}
                onThrow={decide}
              >
                {c.face}
              </Thrown>
            );
          })}
        </View>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Button variant="outline" disabled={!top} onPress={() => decide("left")}>
          <IconX />
          {left}
        </Button>
        <IconButton variant="ghost" label="Take the last one back" disabled={!at} onPress={undo}>
          <IconArrowBackUp />
        </IconButton>
        <Button disabled={!top} onPress={() => decide("right")}>
          <IconCheck />
          {right}
        </Button>
      </View>
      <Text aria-live="polite" style={letters(t, { ink: "mutedForeground" })}>
        {words + (top ? `${at + 1} of ${cards.length}` : "All decided")}
      </Text>
    </View>
  );
}
function Thrown({
  id,
  deep,
  side,
  w,
  words,
  onThrow,
  children,
}: {
  id: string;
  /** 0 on top, below 0 when it was thrown. */
  deep: number;
  side?: DeckSide;
  w: number;
  words: readonly [string, string];
  onThrow: (side: DeckSide) => void;
  children: React.ReactNode;
}) {
  const t = useTheme();
  const { still } = t;
  /** Where `right` is on the screen. */
  const sign = t.rtl ? -1 : 1;
  const out = (side === "left" ? -1 : 1) * sign;
  const place = side
    ? { x: out * w * 2.1, y: w * 0.24, turn: out * 24, scale: 1, there: 1 }
    : {
        x: 0,
        y: deep * 7,
        turn: deep ? askew(id) * 1.6 : 0,
        scale: 1 - deep * 0.035,
        there: deep > 2 ? 0 : 1,
      };
  const x = useSharedValue(place.x);
  const y = useSharedValue(place.y);
  const turn = useSharedValue(place.turn);
  const scale = useSharedValue(place.scale);
  const there = useSharedValue(place.there);
  /** Below 0 when it was taken at its foot: then it turns the other way, as a real one does. */
  const low = useSharedValue(1);
  /** The word that may show while no hand is on it: one that swings past its place says nothing else. */
  const only = useSharedValue(0);
  const now = React.useRef(place);
  now.current = place;
  const go = (thrownNow: boolean) => {
    const to = now.current;
    const set = thrownNow ? AWAY : LIE;
    x.set(bounce(to.x, set, still));
    y.set(bounce(to.y, set, still));
    turn.set(bounce(to.turn * (thrownNow ? low.get() : 1), set, still));
    scale.set(bounce(to.scale, set, still));
    there.set(bounce(to.there, set, still));
  };
  React.useEffect(() => {
    if (side) only.set(side === "left" ? -1 : 1);
    go(Boolean(side));
  }, [deep, side, w, still, sign]);
  const pan = usePanGesture({
    testID: `swipe-deck-${id}`,
    enabled: deep === 0,
    runOnJS: true,
    activeOffsetX: [-8, 8],
    failOffsetY: [-14, 14],
    onActivate: (e) => {
      only.set(0);
      low.set(e.y > (w * 7) / 10 ? -1 : 1);
    },
    onUpdate: (e) => {
      if (still) return;
      x.set(e.translationX);
      y.set(e.translationY * 0.6);
      turn.set((e.translationX / w) * 13 * low.get());
    },
    onDeactivate: (e) => {
      only.set(e.translationX * sign < 0 ? -1 : 1);
      const to = e.canceled ? null : thrown(e.translationX * sign, e.velocityX * sign, w);
      if (to) onThrow(to);
      else go(false);
    },
  });
  const move = useAnimatedStyle(() => {
    // It stays whole as long as it is over the others, and is gone before it stops.
    const far = 1 - (Math.abs(x.get()) / w - 1.3) / 0.6;
    return {
      opacity: Math.max(0, Math.min(1, there.get(), far)),
      transform: [
        { translateX: x.get() },
        { translateY: y.get() },
        { rotate: `${turn.get()}deg` },
        { scale: scale.get() },
      ],
    };
  });
  // The word is printed on the card as it goes, and is clear before the point where it would stay gone.
  const kept = useAnimatedStyle(() => ({
    opacity: only.get() === -1 ? 0 : Math.max(0, Math.min(1, (x.get() * sign) / (w * 0.36))),
  }));
  const passed = useAnimatedStyle(() => ({
    opacity: only.get() === 1 ? 0 : Math.max(0, Math.min(1, (-x.get() * sign) / (w * 0.36))),
  }));
  const mark = {
    position: "absolute",
    top: "7%",
    borderRadius: t.radius.tag,
    borderWidth: 3,
    paddingHorizontal: 10,
    paddingVertical: 2,
  } as const;
  const ink = [letters(t, { size: 18, weight: "800" })] as const;
  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <Animated.View
        pointerEvents={deep === 0 ? "auto" : "none"}
        aria-hidden={deep !== 0}
        accessibilityElementsHidden={deep !== 0}
        importantForAccessibility={deep !== 0 ? "no-hide-descendants" : "auto"}
        style={[{ position: "absolute", inset: 0, zIndex: 20 - deep }, move]}
      >
        <View
          style={{
            flex: 1,
            overflow: "hidden",
            borderRadius: w * 0.06,
            boxShadow: "0px 2px 10px 0px rgba(20, 12, 20, 0.28)",
          }}
        >
          {children}
        </View>
        <Animated.View
          aria-hidden
          pointerEvents="none"
          style={[
            mark,
            {
              // Each word is on the side the card leaves behind.
              [sign > 0 ? "left" : "right"]: "7%",
              transform: [{ rotate: `${-12 * sign}deg` }],
              borderColor: t.colors.primary,
              backgroundColor: t.colors.primary,
            },
            kept,
          ]}
        >
          <Text style={[ink, { color: t.colors.primaryForeground }]}>{words[1]}</Text>
        </Animated.View>
        <Animated.View
          aria-hidden
          pointerEvents="none"
          style={[
            mark,
            {
              [sign > 0 ? "right" : "left"]: "7%",
              transform: [{ rotate: `${12 * sign}deg` }],
              borderColor: t.colors.foreground,
              backgroundColor: t.colors.foreground,
            },
            passed,
          ]}
        >
          <Text style={[ink, { color: t.colors.background }]}>{words[0]}</Text>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}
