import * as React from "react";
import {
  AccessibilityInfo,
  Pressable,
  type StyleProp,
  Text,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { mix } from "@/registry/paradise/lib/colour";
import { feel } from "@/registry/paradise/lib/feel";
import { Overlay } from "@/registry/paradise/lib/overlay";
import { bounce, OUT } from "@/registry/paradise/lib/spring";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { Foil } from "@/registry/paradise/ui/tilt-card";

export type InspectorMoment = "pick" | "turn" | "put";
/** Thick enough to be seen from the side, in points. */
const THICK = 3.4;
/** The way through the air, and how a card comes round. */
const FLY = { stiffness: 150, damping: 23 };
const ROUND = { stiffness: 95, damping: 17 };
const HOME = { stiffness: 190, damping: 28 };
const AWAY = 420;
/** Which side one sees at `turn` degrees: 0 the front, 1 the back. */
export const sideAt = (turn: number) => Math.abs(Math.round(turn / 180)) % 2;
/** Where a card that is let go comes to rest: the side that is nearer, or the next one when it was thrown round. */
export const settle = (turn: number, speed: number) =>
  Math.round((turn + Math.max(-540, Math.min(540, speed * 0.24))) / 180) * 180;
type Box = { x: number; y: number; w: number; h: number };

/**
 * A card one can pick up. It comes from its place to the middle of the screen, is turned in the hand to see its back, and
 * goes back to where it was. Drag to turn it, throw it round, or use the button. A press beside it, the back button and the
 * escape gesture of a screen reader put it back. With reduced motion it is simply there.
 */
export function CardInspector({
  name,
  front,
  back,
  children,
  ratio = 5 / 7,
  size = 400,
  width = 160,
  edge = "#efe6d2",
  foil = false,
  note,
  actions,
  turnLabel = "Turn it over",
  putLabel = "Put it back",
  onOpenChange,
  onMoment,
  style,
}: {
  /** What the card is, read aloud. */
  name: string;
  front: React.ReactNode;
  back: React.ReactNode;
  /** What lies in the page. The front, unless you say otherwise. */
  children?: React.ReactNode;
  /** Width of a card for a height of 1. */
  ratio?: number;
  /** Widest it gets in the hand, in points. */
  size?: number;
  /** Of the card in the page. */
  width?: number;
  /** The colour of the card seen from the side. */
  edge?: string;
  /** A quiet film of colour on the front that shows as it is turned. */
  foil?: boolean;
  /** Under the card. */
  note?: React.ReactNode;
  /** More buttons. */
  actions?: React.ReactNode;
  turnLabel?: string;
  putLabel?: string;
  onOpenChange?: (open: boolean) => void;
  onMoment?: (moment: InspectorMoment) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const window = useWindowDimensions();
  const inset = useSafeAreaInsets();
  // `back` is on its way home: the page is dimmed no more, but the card is still in the air.
  const [phase, setPhase] = React.useState<"home" | "out" | "back">("home");
  const [side, setSide] = React.useState(0);
  const lying = React.useRef<React.ComponentRef<typeof View>>(null);
  const body = React.useRef<React.ComponentRef<typeof View>>(null);
  const from = React.useRef<Box | null>(null);
  const way = React.useRef({ x: 0, y: 0, scale: 0.6 });
  const arrived = React.useRef(false);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const scale = useSharedValue(1);
  const turn = useSharedValue(0);
  const lean = useSharedValue(0);
  const dim = useSharedValue(0);
  const goal = React.useRef(0);
  const later = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(later.current), []);
  const roomy = window.height - inset.top - inset.bottom - (note || actions ? 260 : 200);
  const w = Math.max(80, Math.min(size, window.width * 0.82, roomy * ratio));
  const h = w / ratio;

  const pick = () => {
    clearTimeout(later.current);
    feel("press");
    if (phase === "home") {
      arrived.current = false;
      setSide(0);
      goal.current = 0;
    }
    lying.current?.measureInWindow(
      (lx, ly, lw, lh) => (from.current = { x: lx, y: ly, w: lw, h: lh }),
    );
    setPhase("out");
    dim.set(withTiming(1, { duration: still ? 0 : 300, easing: OUT }));
    onOpenChange?.(true);
    onMoment?.("pick");
  };
  /** From where it lay to where it is held. */
  const arrive = () => {
    body.current?.measureInWindow((bx, by, bw, bh) => {
      const at = from.current;
      if (!at || !bw || still || arrived.current) return;
      arrived.current = true;
      way.current = {
        x: at.x + at.w / 2 - (bx + bw / 2),
        y: at.y + at.h / 2 - (by + bh / 2),
        scale: at.w / bw,
      };
      x.set(way.current.x);
      y.set(way.current.y);
      scale.set(way.current.scale);
      // A flick on the way up.
      turn.set(-28);
      lean.set(14);
      x.set(bounce(0, FLY, still));
      y.set(bounce(0, FLY, still));
      scale.set(bounce(1, FLY, still));
      turn.set(bounce(0, FLY, still));
      lean.set(bounce(0, FLY, still));
    });
  };
  const put = () => {
    if (phase !== "out") return;
    feel("stop");
    setPhase("back");
    setSide(0);
    onMoment?.("put");
    dim.set(withTiming(0, { duration: still ? 0 : 300, easing: OUT }));
    x.set(bounce(way.current.x, HOME, still));
    y.set(bounce(way.current.y, HOME, still));
    scale.set(bounce(way.current.scale, HOME, still));
    lean.set(bounce(0, HOME, still));
    // The way home is short the other way round when its back is up.
    goal.current = Math.round(goal.current / 360) * 360;
    turn.set(bounce(goal.current, HOME, still));
    later.current = setTimeout(
      () => {
        setPhase("home");
        onOpenChange?.(false);
      },
      still ? 0 : AWAY,
    );
  };
  const face = (to: number) => {
    const next = sideAt(to);
    if (next !== side) {
      feel("tick");
      onMoment?.("turn");
      AccessibilityInfo.announceForAccessibility(next ? "Its back" : "Its front");
    }
    goal.current = to;
    setSide(next);
    turn.set(bounce(to, ROUND, still));
    lean.set(bounce(0, ROUND, still));
  };
  const turnOver = (dir: 1 | -1 = 1) => face((Math.round(goal.current / 180) + dir) * 180);
  const start = useSharedValue(0);
  const pan = usePanGesture({
    testID: "card-inspector",
    enabled: phase === "out",
    runOnJS: true,
    minDistance: 6,
    onActivate: () => start.set(turn.get()),
    onUpdate: (e) => {
      if (still) return;
      // Half the width turns it as far as it goes in a real hand.
      turn.set(start.get() + (e.translationX / w) * 190);
      lean.set(Math.max(-24, Math.min(24, (-e.translationY / w) * 60)));
    },
    onDeactivate: (e) => {
      if (still) {
        if (Math.abs(e.translationX) > 40) turnOver(e.translationX > 0 ? 1 : -1);
        return;
      }
      face(settle(turn.get(), (e.velocityX / w) * 190));
    },
  });
  const tap = useTapGesture({
    runOnJS: true,
    onDeactivate: (e) => {
      if (!e.canceled) turnOver();
    },
  });
  const gesture = useExclusiveGestures(pan, tap);
  const flight = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }, { scale: scale.get() }],
  }));
  const dimmed = useAnimatedStyle(() => ({ opacity: dim.get() }));
  const round = w * 0.06;
  return (
    <>
      <View style={[{ width, aspectRatio: ratio }, style]}>
        {phase !== "home" && (
          // The empty place it goes back to.
          <View
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: width * 0.06,
              borderWidth: 2,
              borderStyle: "dashed",
              borderColor: t.colors.border,
            }}
          />
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Look at ${name}`}
          onPress={pick}
          style={{ flex: 1 }}
        >
          <View
            ref={lying}
            collapsable={false}
            aria-hidden
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{
              flex: 1,
              overflow: "hidden",
              borderRadius: width * 0.06,
              boxShadow: "0px 3px 10px 0px rgba(20, 12, 20, 0.24)",
              opacity: phase === "home" ? 1 : 0,
            }}
          >
            {children ?? front}
          </View>
        </Pressable>
      </View>
      <Overlay shown={phase !== "home"} onClose={put}>
        <Animated.View
          style={[
            { position: "absolute", inset: 0, backgroundColor: "rgba(20, 18, 30, 0.78)" },
            dimmed,
          ]}
        />
        <Pressable
          accessible={false}
          testID="card-inspector-beside"
          onPress={put}
          style={{ position: "absolute", inset: 0 }}
        />
        <View
          pointerEvents="box-none"
          style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 36, padding: 16 }}
        >
          <GestureDetector gesture={gesture} touchAction="none">
            <Animated.View
              ref={body}
              collapsable={false}
              onLayout={arrive}
              accessible
              accessibilityRole="image"
              accessibilityLabel={`${name}, ${side ? "its back" : "its front"}`}
              style={[{ width: w, height: h }, flight]}
            >
              <Edge turn={turn} lean={lean} color={mix(edge, 0.86, "#4a3b2c")} />
              {[front, back].map((what, i) => (
                <Face key={i} at={i} turn={turn} lean={lean} round={round} shown={side === i}>
                  {what}
                  {foil && i === 0 && <FoilOn turn={turn} lean={lean} />}
                </Face>
              ))}
            </Animated.View>
          </GestureDetector>
          <Animated.View
            style={[
              {
                maxWidth: "100%",
                alignItems: "center",
                gap: 12,
                padding: 12,
                borderRadius: t.radius.box,
                backgroundColor: t.colors.popover,
                borderWidth: 1,
                borderColor: t.colors.edge,
                boxShadow: t.shadow.pop,
              },
              dimmed,
            ]}
          >
            {typeof note === "string" ? (
              <Text
                style={[
                  letters(t, { ink: "popoverForeground" }),
                  { textAlign: "center", maxWidth: 360, paddingHorizontal: 8 },
                ]}
              >
                {note}
              </Text>
            ) : (
              note
            )}
            <View
              style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 }}
            >
              <Button onPress={() => turnOver()}>{turnLabel}</Button>
              {actions}
              <Button variant="outline" onPress={put}>
                {putLabel}
              </Button>
            </View>
          </Animated.View>
        </View>
      </Overlay>
    </>
  );
}
/** One side of the card. */
function Face({
  at,
  turn,
  lean,
  round,
  shown,
  children,
}: {
  at: number;
  turn: SharedValue<number>;
  lean: SharedValue<number>;
  round: number;
  shown: boolean;
  children: React.ReactNode;
}) {
  const style = useAnimatedStyle(() => {
    const deg = turn.get() + at * 180;
    return {
      // A side that looks away is not drawn. Some phones do not do this by themselves.
      opacity: Math.cos((deg * Math.PI) / 180) > 0 ? 1 : 0,
      transform: [{ perspective: 2200 }, { rotateX: `${lean.get()}deg` }, { rotateY: `${deg}deg` }],
    };
  });
  // Light comes from the front: a side that turns away gets darker, on both sides alike.
  const dark = useAnimatedStyle(() => ({
    opacity: Math.sin((turn.get() * Math.PI) / 180) ** 2 * 0.5,
  }));
  return (
    <Animated.View
      pointerEvents="none"
      aria-hidden={!shown}
      accessibilityElementsHidden={!shown}
      importantForAccessibility={shown ? "auto" : "no-hide-descendants"}
      style={[
        {
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          borderRadius: round,
          backfaceVisibility: "hidden",
        },
        style,
      ]}
    >
      {children}
      <Animated.View
        style={[{ position: "absolute", inset: 0, backgroundColor: "#100c18" }, dark]}
      />
    </Animated.View>
  );
}
/** The board between the two faces, which is all that is seen of it when it stands on its edge. */
function Edge({
  turn,
  lean,
  color,
}: {
  turn: SharedValue<number>;
  lean: SharedValue<number>;
  color: string;
}) {
  const style = useAnimatedStyle(() => {
    const over = Math.abs(Math.sin((turn.get() * Math.PI) / 180));
    return {
      opacity: over > 0.9 ? 1 : 0,
      transform: [{ scaleY: Math.cos((lean.get() * Math.PI) / 180) }],
    };
  });
  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", inset: 0, alignItems: "center", paddingVertical: "4.3%" }}
    >
      <Animated.View style={[{ width: THICK, flex: 1, backgroundColor: color }, style]} />
    </View>
  );
}
/** The foil follows how far the card is turned. */
function FoilOn({ turn, lean }: { turn: SharedValue<number>; lean: SharedValue<number> }) {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  useAnimatedReaction(
    () => [
      Math.sin((turn.get() * Math.PI) / 180) * 1.4,
      Math.sin((lean.get() * Math.PI) / 180) * 2,
    ],
    ([over = 0, up = 0]) => {
      x.set(over);
      y.set(up);
    },
  );
  return <Foil x={x} y={y} />;
}
