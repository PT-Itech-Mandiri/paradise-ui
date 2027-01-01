import * as React from "react";
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  Text,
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
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from "react-native-svg";
import { Burst } from "@/registry/paradise/lib/bits";
import { mix } from "@/registry/paradise/lib/colour";
import { feel } from "@/registry/paradise/lib/feel";
import { type Seat, useSeat } from "@/registry/paradise/lib/seat";
import { bounce, OUT } from "@/registry/paradise/lib/spring";
import { letters, moves, useTheme } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { Pagination } from "@/registry/paradise/ui/pagination";

export type PackCard = {
  id: string;
  /** Read aloud. What one sees of it is on the card. */
  name: string;
  rarity?: string;
  face: React.ReactNode;
  /** A mark beside the rarity at the end, such as "New". */
  mark?: string;
};
export type Pack = {
  id: string;
  label: string;
  /** What is printed on the wrapper. It fills it. */
  front: React.ReactNode;
  cards: readonly PackCard[];
};
/** `level` says how much is made of it: 0 nothing, 1 a glow, 2 the rays, 3 the rays and all the time in the world. */
export type Rarity = { label: string; color: string; level: 0 | 1 | 2 | 3 };
export type PackMoment = "grab" | "tear" | "open" | "turn" | "rare" | "next" | "end";
export const RARITIES: Record<string, Rarity> = {
  common: { label: "Common", color: "#8A8F98", level: 0 },
  uncommon: { label: "Uncommon", color: "#2B8A72", level: 0 },
  rare: { label: "Rare", color: "#3E74C9", level: 1 },
  epic: { label: "Epic", color: "#8A56C4", level: 2 },
  legendary: { label: "Legendary", color: "#E0962A", level: 3 },
};

export type Flow = { phase: "sealed" | "cards" | "end"; at: number; up: boolean };
/** What comes after what. A press turns the top card over, the next one puts it away, and after the last all are laid out. */
export function flow(
  s: Flow,
  did: "open" | "turn" | "next" | "skip" | "again",
  cards: number,
): Flow {
  if (did === "again") return { phase: "sealed", at: 0, up: false };
  if (did === "skip") return s.phase === "cards" ? { ...s, phase: "end", up: false } : s;
  if (did === "open")
    return s.phase === "sealed" ? { phase: cards ? "cards" : "end", at: 0, up: false } : s;
  if (s.phase !== "cards") return s;
  if (did === "turn") return s.up ? s : { ...s, up: true };
  if (!s.up) return s;
  return s.at + 1 < cards
    ? { phase: "cards", at: s.at + 1, up: false }
    : { ...s, phase: "end", up: false };
}
/** In the pack. */
const SEALED: Seat = { x: 0, y: -8, scale: 0.86, turn: 0 };
/** Rows for the cards at the end: as large as the room allows, the last row in the middle. */
export function spread(
  n: number,
  w: number,
  h: number,
  card: { w: number; h: number },
  label = 30,
  gap = 12,
): Seat[] {
  let best = { columns: 1, scale: 0 };
  for (let columns = 1; columns <= Math.max(1, n); columns++) {
    const rows = Math.ceil(n / columns);
    const scale = Math.min(
      (w - gap * (columns - 1)) / columns / card.w,
      ((h - gap * (rows - 1)) / rows - label) / card.h,
      0.72,
    );
    if (scale > best.scale + 0.001) best = { columns, scale };
  }
  const { columns, scale } = best;
  const rows = Math.ceil(n / columns);
  const [cw, ch] = [card.w * scale + gap, card.h * scale + label + gap];
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / columns);
    const inRow = Math.min(columns, n - row * columns);
    return {
      x: ((i % columns) - (inRow - 1) / 2) * cw,
      y: (row - (rows - 1) / 2) * ch - label / 2,
      scale,
      turn: 0,
    };
  });
}
/** Pieces the strip on a pack is made of. */
const STRIP = 8;
/** How the strip hangs when `part` of it is torn off, from the right to the left. */
export function curl(part: number, folds = STRIP): number[] {
  "worklet";
  const over = (s: number) => (s <= 0 ? 0 : 3.35 * (1 - Math.exp(-s / 0.17)));
  const tear = 1 - part;
  return Array.from({ length: folds }, (_, k) =>
    k ? over((k + 0.5) / folds - tear) - over((k - 0.5) / folds - tear) : 0,
  );
}
type Size = { w: number; h: number };
const TEETH = 22;

/** What is printed on the wrapper, with its seals and cut edges. Matte: light falls on it, nothing shines. */
const Wrapper = React.memo(function Wrapper({
  front,
  w,
  h,
  stage,
}: {
  front: React.ReactNode;
  w: number;
  h: number;
  /** The colour behind the pack, which the teeth of its edges show. */
  stage: string;
}) {
  const id = React.useId();
  const seal = h * 0.07;
  const zig = (y: number, by: number) =>
    `M0 ${y}${Array.from({ length: TEETH }, (_, i) => `L${((i + 0.5) / TEETH) * w} ${y + by}L${((i + 1) / TEETH) * w} ${y}`).join("")}Z`;
  const ridges = Array.from(
    { length: Math.floor(w / 5) },
    (_, i) => `M${i * 5 + 0.75} 0V${seal}M${i * 5 + 0.75} ${h - seal}V${h}`,
  ).join("");
  return (
    <View style={{ width: w, height: h, overflow: "hidden" }}>
      <View style={{ position: "absolute", inset: 0 }}>{front}</View>
      <Svg width={w} height={h} style={{ position: "absolute" }} pointerEvents="none">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#000" stopOpacity={0.28} />
            <Stop offset="0.07" stopColor="#000" stopOpacity={0.07} />
            <Stop offset="0.22" stopColor="#000" stopOpacity={0} />
            <Stop offset="0.52" stopColor="#000" stopOpacity={0} />
            <Stop offset="0.86" stopColor="#000" stopOpacity={0.06} />
            <Stop offset="1" stopColor="#000" stopOpacity={0.26} />
          </LinearGradient>
        </Defs>
        <Rect width={w} height={h} fill={`url(#${id})`} />
        <Path d={`M0 0H${w}V${seal}H0ZM0 ${h - seal}H${w}V${h}H0Z`} fill="#000" opacity={0.08} />
        <Path d={ridges} stroke="#000" strokeWidth={1.5} opacity={0.22} />
        <Path
          d={`M0 ${seal}H${w}M0 ${h - seal}H${w}`}
          stroke="#000"
          strokeWidth={1.5}
          opacity={0.22}
        />
        <Path d={zig(0, h * 0.012)} fill={stage} />
        <Path d={zig(h, -h * 0.012)} fill={stage} />
      </Svg>
    </View>
  );
});

/** One piece of the strip, hanging from the one before it. */
function Slice({
  k,
  dir,
  part,
  wide,
  tall,
  w,
  children,
}: {
  k: number;
  /** 1 tears from the right to the left, -1 from the left to the right. */
  dir: 1 | -1;
  part: SharedValue<number>;
  wide: number;
  tall: number;
  w: number;
  children: React.ReactNode;
}) {
  // Counted from the side that stays on.
  const left = dir > 0 ? k * wide : w - (k + 1) * wide;
  const style = useAnimatedStyle(() => {
    const angles = curl(part.get());
    let [x, y, a] = [0, 0, 0];
    for (let i = 0; i <= k; i++) {
      if (i) {
        x += Math.cos(a) * wide;
        y -= Math.sin(a) * wide;
      }
      a += angles[i] ?? 0;
    }
    return {
      transform: [
        { translateX: (x - k * wide) * dir },
        { translateY: y },
        { rotate: `${-a * dir}rad` },
      ],
    };
  });
  // Turned right over, the foil under the print shows.
  const inside = useAnimatedStyle(() => {
    const angles = curl(part.get());
    let a = 0;
    for (let i = 0; i <= k; i++) a += angles[i] ?? 0;
    return { opacity: a > Math.PI / 2 ? 1 : a * 0.18 };
  });
  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          top: 0,
          left,
          width: wide + 0.6,
          height: tall,
          overflow: "hidden",
          transformOrigin: dir > 0 ? "left" : "right",
        },
        style,
      ]}
    >
      <View style={{ position: "absolute", left: -left, top: 0 }}>{children}</View>
      <Animated.View
        style={[{ position: "absolute", inset: 0, backgroundColor: "#c3c6cc" }, inside]}
      />
    </Animated.View>
  );
}

/** A sealed pack. Pull along its upper edge from either side and the foil comes off in a strip; it stays as far torn as you left it. */
function Sealed({
  pack,
  size,
  seat,
  step,
  off,
  open,
  away,
  auto,
  onOpen,
  onMoment,
}: {
  pack: Pack;
  size: Size;
  seat: number;
  step: number;
  off: number;
  open: boolean;
  away: boolean;
  auto: number;
  onOpen: () => void;
  onMoment: (m: PackMoment) => void;
}) {
  const t = useTheme();
  const { still } = t;
  const { w, h } = size;
  const tear = h * 0.115;
  const [torn, setTorn] = React.useState<1 | -1 | null>(null);
  const part = useSharedValue(0);
  const ticked = React.useRef(0);
  const gone = React.useRef(false);
  const later = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const from = React.useRef({ x: 0.5, tears: false });
  React.useEffect(() => () => clearTimeout(later.current), []);
  const place = {
    x: seat * step + (away ? off : 0),
    y: seat * -7,
    turn: seat * 5 + (away ? 9 : 0),
    scale: 1 - seat * 0.05,
  };
  const move = useSeat(place, { stiffness: 190, damping: 27 }, still);
  const pull = (to: number) => {
    if (to <= ticked.current + 0.05) return;
    ticked.current = to;
    feel("tick");
    onMoment("tear");
  };
  const whole = (dir: 1 | -1 = -1) => {
    if (seat || open || gone.current) return;
    gone.current = true;
    const done = () => {
      feel("success");
      onMoment("open");
      onOpen();
    };
    if (still) return done();
    setTorn((d) => d ?? dir);
    part.set(withTiming(1.02, { duration: 460, easing: Easing.inOut(Easing.quad) }));
    later.current = setTimeout(done, 480);
  };
  React.useEffect(() => {
    if (auto) whole(torn ?? -1);
  }, [auto]);
  const pan = usePanGesture({
    testID: `pack-${pack.id}`,
    enabled: !seat && !open,
    runOnJS: true,
    activeOffsetX: [-6, 6],
    failOffsetY: [-18, 18],
    onBegin: (e) => {
      from.current = { x: e.x / w, tears: e.y / h < 0.34 };
      onMoment("grab");
    },
    onUpdate: (e) => {
      const p = from.current;
      if (!p.tears || still || gone.current) return;
      const dir = torn ?? (e.translationX < 0 ? 1 : -1);
      if (!torn) setTorn(dir);
      // The tear is under the finger, and what is torn stays torn.
      const start = dir > 0 ? Math.max(0.7, p.x) : Math.min(0.3, p.x);
      const now = start + e.translationX / w;
      const to = dir > 0 ? 1 - now : now;
      if (to > 0.93) return whole(dir);
      if (to > part.get()) {
        part.set(to);
        pull(to);
      }
    },
    onDeactivate: () => {
      if (still) return whole();
      if (ticked.current > 0.65) whole(torn ?? -1);
    },
  });
  const tap = useTapGesture({
    enabled: !seat && !open,
    runOnJS: true,
    onDeactivate: (e) => {
      if (!e.canceled) whole(e.x < w / 2 ? -1 : 1);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);
  // The rest of the wrapper falls away and leaves the cards; the strip is let go by the hand.
  const fall = useSharedValue(0);
  React.useEffect(() => {
    fall.set(open ? withTiming(1, { duration: still ? 0 : 900, easing: Easing.linear }) : 0);
  }, [open, still, fall]);
  const dir = torn ?? -1;
  const body = useAnimatedStyle(() => {
    const p = fall.get();
    const drop = p * p * p;
    return {
      opacity: p < 0.9 ? 1 : (1 - p) * 10,
      transform: [
        { translateX: -w * 0.09 * drop },
        { translateY: h * 1.35 * drop },
        { rotate: `${-8 * drop}deg` },
      ],
    };
  });
  const strip = useAnimatedStyle(() => {
    const p = fall.get();
    return {
      opacity: p < 0.9 ? 1 : (1 - p) * 10,
      transform: [
        { translateX: -w * 0.6 * p * dir },
        { translateY: h * (-0.5 * p + 1.5 * p * p) },
        { rotate: `${-100 * p * dir}deg` },
      ],
    };
  });
  const stage = t.colors.muted;
  const paper = <Wrapper front={pack.front} w={w} h={h} stage={stage} />;
  return (
    <GestureDetector gesture={gesture} touchAction="pan-y">
      <Animated.View
        pointerEvents={seat || open ? "none" : "auto"}
        accessible={!seat && !open}
        accessibilityRole="button"
        accessibilityLabel={`${pack.label}, sealed pack`}
        accessibilityActions={[{ name: "activate" }]}
        onAccessibilityAction={() => whole()}
        aria-hidden={seat > 0 || open}
        accessibilityElementsHidden={seat > 0 || open}
        importantForAccessibility={seat > 0 || open ? "no-hide-descendants" : "auto"}
        style={[
          {
            position: "absolute",
            width: w,
            height: h,
            marginBottom: 40,
            zIndex: open ? 90 : 30 - seat,
            opacity: seat > 2 ? 0 : 1,
          },
          move.style,
        ]}
      >
        {!open && (
          <View
            style={{
              position: "absolute",
              left: "4%",
              right: "4%",
              top: "14%",
              bottom: "2%",
              boxShadow: "0px 18px 30px 0px rgba(20, 12, 20, 0.34)",
            }}
          />
        )}
        {torn === null ? (
          // Whole until it is touched: the tear does not show before it is there.
          <Animated.View style={body}>{paper}</Animated.View>
        ) : (
          <>
            <Animated.View
              style={[
                {
                  position: "absolute",
                  top: tear,
                  width: w,
                  height: h - tear,
                  overflow: "hidden",
                  borderTopWidth: 2,
                  borderColor: "#d9dade",
                },
                body,
              ]}
            >
              <View style={{ position: "absolute", top: -tear - 2 }}>{paper}</View>
            </Animated.View>
            <Animated.View
              style={[{ position: "absolute", top: 0, width: w, height: tear }, strip]}
            >
              {Array.from({ length: STRIP }, (_, k) => (
                <Slice key={k} k={k} dir={dir} part={part} wide={w / STRIP} tall={tear} w={w}>
                  {paper}
                </Slice>
              ))}
            </Animated.View>
          </>
        )}
      </Animated.View>
    </GestureDetector>
  );
}
const SOFT = { stiffness: 190, damping: 25 };
const FLIP = [
  { stiffness: 170, damping: 25 },
  { stiffness: 110, damping: 20 },
  { stiffness: 62, damping: 16 },
  { stiffness: 34, damping: 12 },
] as const;
/** One card on its way from the pack to the pile, to the row and to its place at the end. */
function Card({
  card,
  back,
  size,
  seat,
  open,
  order,
  flipped,
  level,
  hold,
  wait,
  onTurn,
  onNext,
}: {
  card: PackCard;
  back: React.ReactNode;
  size: Size;
  seat: Seat;
  open: boolean;
  order: number;
  flipped: boolean;
  level: number;
  /** On top of the pile: it goes with the hand. */
  hold: boolean;
  wait: number;
  onTurn: () => void;
  onNext: () => void;
}) {
  const t = useTheme();
  const { still } = t;
  const m = useSeat(seat, SOFT, still, wait);
  const flip = useSharedValue(flipped ? 1 : 0);
  const side = React.useRef<1 | -1>(1);
  const turnTo = (to: number) =>
    // The rarer, the longer it takes to come round.
    flip.set(bounce(to, FLIP[hold ? level : 0]!, still));
  React.useEffect(() => {
    const go = () => turnTo(flipped ? side.current : 0);
    if (!wait || still) return go();
    const timer = setTimeout(go, wait);
    return () => clearTimeout(timer);
  }, [flipped, still]);
  const pan = usePanGesture({
    testID: `pack-card-${card.id}`,
    enabled: hold,
    runOnJS: true,
    minDistance: 6,
    onUpdate: (e) => {
      if (still) return;
      const [dx, dy] = [e.translationX, e.translationY];
      if (flipped) {
        m.x.set(seat.x + dx);
        m.y.set(seat.y + dy * 0.35);
        m.turn.set(dx / 17);
      } else {
        // Turned by hand: it can be looked under, and laid back.
        flip.set(Math.max(-1, Math.min(1, dx / (size.w * 1.05))));
        m.y.set(seat.y + dy * 0.12);
      }
    },
    onDeactivate: (e) => {
      const dx = e.translationX;
      const speed = e.velocityX;
      if (!flipped) {
        const dir = (Math.sign(dx) as 1 | -1) || 1;
        if (!e.canceled && (Math.abs(dx) > size.w * 0.44 || Math.abs(speed) > 500 || still)) {
          side.current = dir;
          return onTurn();
        }
        turnTo(0);
        m.go(seat, SOFT);
      } else if (!e.canceled && (Math.abs(dx) > size.w * 0.3 || Math.abs(speed) > 600)) onNext();
      else m.go(seat, SOFT);
    },
  });
  const tap = useTapGesture({
    enabled: hold,
    runOnJS: true,
    onDeactivate: (e) => {
      if (e.canceled) return;
      if (flipped) return onNext();
      side.current = 1;
      onTurn();
    },
  });
  const gesture = useExclusiveGestures(pan, tap);
  const lifted = useAnimatedStyle(() => {
    const over = Math.sin(Math.PI * Math.min(1, Math.abs(flip.get())));
    return { transform: [{ translateY: -over * 12 }, { scale: 1 + over * 0.07 }] };
  });
  const behind = useAnimatedStyle(() => {
    const deg = flip.get() * 180;
    return {
      opacity: Math.cos((deg * Math.PI) / 180) > 0 ? 1 : 0,
      transform: [{ perspective: 1100 }, { rotateY: `${deg}deg` }],
    };
  });
  const before = useAnimatedStyle(() => {
    const deg = flip.get() * 180 + 180;
    return {
      opacity: Math.cos((deg * Math.PI) / 180) > 0 ? 1 : 0,
      transform: [{ perspective: 1100 }, { rotateY: `${deg}deg` }],
    };
  });
  const face = {
    position: "absolute",
    inset: 0,
    overflow: "hidden",
    borderRadius: size.w * 0.06,
    boxShadow: "0px 4px 12px 0px rgba(20, 12, 20, 0.26)",
    backfaceVisibility: "hidden",
  } as const;
  return (
    <GestureDetector gesture={gesture} touchAction="none">
      <Animated.View
        pointerEvents={hold ? "auto" : "none"}
        style={[
          {
            position: "absolute",
            width: size.w,
            height: size.h,
            zIndex: order,
            opacity: open ? 1 : 0,
          },
          m.style,
        ]}
      >
        <Animated.View style={[{ flex: 1 }, lifted]}>
          <Animated.View style={[face, behind]}>{back}</Animated.View>
          <Animated.View style={[face, before]}>{card.face}</Animated.View>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}
/** A sun of paper that comes up behind a rare one, and slowly goes round. */
function Rays({
  shown,
  color,
  size,
  still,
}: {
  shown: boolean;
  color: string;
  size: number;
  still: boolean;
}) {
  const id = React.useId();
  const at = useSharedValue(0);
  const up = useSharedValue(0);
  React.useEffect(() => {
    up.set(withTiming(shown ? 1 : 0, { duration: still ? 0 : 900, easing: OUT }));
    if (shown && !still)
      at.set(
        withRepeat(withTiming(at.get() + 360, { duration: 46000, easing: Easing.linear }), -1),
      );
  }, [shown, still, at, up]);
  const style = useAnimatedStyle(() => ({
    opacity: up.get(),
    transform: [{ scale: 0.12 + up.get() * 0.88 }, { rotate: `${at.get()}deg` }],
  }));
  const r = size / 2;
  const wedge = (i: number) => {
    const point = (a: number) => `${r + Math.cos(a) * r} ${r + Math.sin(a) * r}`;
    const one = Math.PI / 20;
    return `M${r} ${r}L${point(i * 2 * one)}A${r} ${r} 0 0 1 ${point((i * 2 + 1) * one)}Z`;
  };
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: "absolute", width: size, height: size, marginBottom: 92 }, style]}
    >
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={id} cx={r} cy={r} r={r} gradientUnits="userSpaceOnUse">
            <Stop offset="0.22" stopColor={color} stopOpacity={1} />
            <Stop offset="0.42" stopColor={color} stopOpacity={0.55} />
            <Stop offset="0.68" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        {Array.from({ length: 20 }, (_, i) => (
          <Path key={i} d={wedge(i)} fill={`url(#${id})`} />
        ))}
      </Svg>
    </Animated.View>
  );
}
/** The edge of light round a card that is worth waiting for. */
function Halo({ color, level, size }: { color: string; level: number; size: Size }) {
  const { still } = useTheme();
  const at = useSharedValue(1);
  React.useEffect(() => {
    if (!still)
      at.set(
        withRepeat(
          withSequence(withTiming(0.5, { duration: 1000 }), withTiming(1, { duration: 1000 })),
          -1,
        ),
      );
  }, [still, at]);
  const style = useAnimatedStyle(() => ({ opacity: at.get() }));
  const blur = [0, 34, 52, 74][level] ?? 0;
  const wide = [0, 4, 9, 16][level] ?? 0;
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          width: size.w,
          height: size.h,
          marginBottom: 92,
          borderRadius: 18,
          boxShadow: `0px 0px 0px 4px ${color}, 0px 0px ${blur}px ${wide}px ${color}`,
        },
        style,
      ]}
    />
  );
}

const middle = {
  position: "absolute",
  inset: 0,
  alignItems: "center",
  justifyContent: "center",
} as const;
/**
 * Packs that are torn open. Pull the strip off, turn each card over by hand or with a press, throw it away to see the next,
 * and at the end all of them lie side by side. There is a button for everything, and with reduced motion each step is
 * simply there.
 */
export function PackOpening({
  packs,
  back,
  rarities = RARITIES,
  cardRatio = 5 / 7,
  height = 580,
  onOpen,
  onReveal,
  onEnd,
  onCard,
  onFinish,
  finishLabel = "Done",
  onMoment,
  style,
}: {
  packs: readonly Pack[];
  /** What is on the back of every card. */
  back: React.ReactNode;
  rarities?: Record<string, Rarity>;
  /** Width of a card for a height of 1. */
  cardRatio?: number;
  /** Of the stage, in points. */
  height?: number;
  onOpen?: (pack: Pack) => void;
  onReveal?: (card: PackCard, pack: Pack) => void;
  onEnd?: (pack: Pack) => void;
  /** A card that was chosen at the end. */
  onCard?: (card: PackCard) => void;
  /** After the last pack. */
  onFinish?: () => void;
  finishLabel?: string;
  /** For sounds of your own. */
  onMoment?: (moment: PackMoment) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const [width, setWidth] = React.useState(0);
  const [index, setIndex] = React.useState(0);
  const [s, setS] = React.useState<Flow>({ phase: "sealed", at: 0, up: false });
  const [auto, setAuto] = React.useState(0);
  const [round, setRound] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const [burst, setBurst] = React.useState<{ key: number; color: string; count: number }>();
  const later = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(later.current), []);
  const pack = packs[index];
  const cards = pack?.cards ?? [];
  const n = cards.length;
  const left = packs.length - index - 1;
  const W = width || 360;
  const narrow = W < 560;
  const sign = t.rtl ? -1 : 1;

  // Sizes: the open card leaves room for the row under it and the buttons.
  const h = Math.round(Math.min(height - 210, 372, (W * 0.6) / cardRatio));
  const card = { w: Math.round(h * cardRatio), h };
  const wrapper = { w: Math.round(card.w * 1.06), h: Math.round(card.h * 1.13) };
  // Half the width of the last pack behind, which is smaller and leans.
  const reach = 0.45 * (wrapper.w * 0.985 + wrapper.h * 0.174);
  const tiny = Math.min(0.17, (W - 40) / Math.max(1, n) / card.w - 0.02);
  const perPage = narrow ? 9 : 12;
  const shown = cards.slice((page - 1) * perPage, page * perPage);
  const many = n > perPage;
  const seats = spread(shown.length, W - (narrow ? 24 : 56), height - 118 - (many ? 44 : 0), card);
  const topOf = -46;
  const seatOf = (i: number): Seat => {
    if (s.phase === "sealed") return SEALED;
    if (s.phase === "end") {
      const seat = seats[i - (page - 1) * perPage];
      return seat
        ? { ...seat, x: seat.x * sign, y: seat.y - 26 }
        : { x: 0, y: height * 0.7, scale: 0.3, turn: 0 };
    }
    if (i < s.at)
      return {
        x: (i - (n - 1) / 2) * (card.w * tiny + 8) * sign,
        y: height / 2 - 92,
        scale: tiny,
        turn: 0,
      };
    const under = i - s.at;
    const lean = [0, -2.2, 1.7, -1.1][Math.min(3, under)] ?? 0;
    return {
      x: under ? lean * 1.2 : 0,
      y: topOf + Math.min(3, under) * -1.5,
      scale: under ? 0.985 : 1,
      turn: under ? lean : 0,
    };
  };
  const kind = (c?: PackCard) => (c?.rarity ? rarities[c.rarity] : undefined);
  const top = s.phase === "cards" ? cards[s.at] : undefined;
  const rare = kind(top);
  const level = rare?.level ?? 0;
  // Its colour stays while the sun goes down.
  const glow = kind(cards[s.phase === "end" ? n - 1 : s.up ? s.at : s.at - 1])?.color ?? "#8A8F98";
  const say = (m: PackMoment) => onMoment?.(m);
  const go = (did: Parameters<typeof flow>[1]) => {
    const next = flow(s, did, n);
    if (next === s) return;
    setS(next);
    if (did === "turn" && top && pack) {
      feel(level ? "success" : "tick");
      say(level ? "rare" : "turn");
      onReveal?.(top, pack);
      if (level) {
        clearTimeout(later.current);
        later.current = setTimeout(
          () =>
            setBurst({
              key: Date.now(),
              color: rare?.color ?? "#888",
              count: [0, 14, 30, 54][level] ?? 0,
            }),
          [0, 200, 330, 520][level],
        );
      }
    }
    if (did === "next") {
      feel("press");
      say("next");
    }
    if (next.phase === "end" && pack) {
      say("end");
      setPage(1);
      onEnd?.(pack);
    }
  };
  const opened = () => {
    if (pack) onOpen?.(pack);
    go("open");
  };
  const again = (to: number) => {
    setS({ phase: "sealed", at: 0, up: false });
    setIndex(to);
    setAuto(0);
    setPage(1);
    setBurst(undefined);
  };
  const main =
    s.phase === "sealed"
      ? { label: "Tear it open", run: () => (still ? opened() : setAuto(auto + 1)) }
      : s.phase === "cards"
        ? s.up
          ? { label: s.at + 1 < n ? "Next card" : "See them all", run: () => go("next") }
          : { label: "Turn it over", run: () => go("turn") }
        : left > 0
          ? { label: `Next pack, ${left} left`, run: () => again(index + 1) }
          : onFinish
            ? {
                label: finishLabel,
                run: () => {
                  again(0);
                  setRound(round + 1);
                  onFinish();
                },
              }
            : null;
  const words =
    s.phase === "sealed"
      ? `${pack?.label ?? "Pack"}, sealed`
      : s.phase === "cards"
        ? `Card ${s.at + 1} of ${n}${s.up && top ? `: ${top.name}${rare ? `, ${rare.label}` : ""}` : ", face down"}`
        : `${n} cards from ${pack?.label ?? "the pack"}`;
  const big = s.phase === "cards" && s.up && level >= 2;
  const sealed = s.phase === "sealed";
  return (
    <View
      accessibilityLabel={pack ? `Open ${pack.label}` : "Open packs"}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      style={[
        {
          alignSelf: "stretch",
          height,
          overflow: "hidden",
          borderRadius: Math.min(t.radius.box, 18),
          backgroundColor: t.colors.muted,
        },
        style,
      ]}
    >
      {/* The room grows dark behind a rare one, and a sun of paper comes up. */}
      <Animated.View
        pointerEvents="none"
        style={[
          { position: "absolute", inset: 0, backgroundColor: "#15121c" },
          moves(t, ["opacity"], 450),
          { opacity: big ? (level > 2 ? 0.86 : 0.62) : 0 },
        ]}
      />
      <View pointerEvents="none" style={middle}>
        <Rays shown={big} color={glow} size={h * 3} still={still} />
      </View>
      {s.phase === "cards" && !s.up && level > 0 && (
        <View pointerEvents="none" style={middle}>
          <Halo key={top?.id} color={rare!.color} level={level} size={card} />
        </View>
      )}
      <View pointerEvents="box-none" style={[middle, { zIndex: sealed ? 2 : 3 }]}>
        {packs.slice(index, index + 4).map((p, seat) => (
          <Sealed
            key={`${round} ${p.id}`}
            pack={p}
            size={wrapper}
            seat={seat}
            step={Math.max(0, Math.min(wrapper.w * 0.17, (W / 2 - reach - 6) / 2)) * sign}
            off={(W / 2 + wrapper.w * 0.8) * sign}
            open={!sealed && seat === 0}
            away={!sealed && seat > 0}
            auto={seat ? 0 : auto}
            onOpen={opened}
            onMoment={say}
          />
        ))}
        {/* The cards of this pack, under its wrapper until it is torn. What is on them is said in words. */}
        <View
          key={`${round} ${pack?.id ?? "none"}`}
          pointerEvents="box-none"
          aria-hidden
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[middle, { zIndex: sealed ? -1 : 40 }]}
        >
          {cards.map((c, i) => (
            <Card
              key={c.id}
              card={c}
              back={back}
              size={card}
              seat={seatOf(i)}
              open={
                !sealed && (s.phase === "cards" ? i < s.at + 3 : !!seats[i - (page - 1) * perPage])
              }
              // The pile keeps its order while it is laid out: the card on top stays on top.
              order={i < s.at ? (s.phase === "end" ? 20 + i : 40 + n + i) : 40 + n - i}
              flipped={!sealed && (s.phase === "end" || i < s.at || (i === s.at && s.up))}
              level={kind(c)?.level ?? 0}
              hold={s.phase === "cards" && i === s.at}
              wait={s.phase === "end" ? (i % perPage) * 38 : 0}
              onTurn={() => go("turn")}
              onNext={() => go("next")}
            />
          ))}
        </View>
      </View>
      {burst && (
        <Burst
          key={burst.key}
          count={burst.count}
          reach={h * 0.8}
          colors={[
            burst.color,
            mix(burst.color, 0.55, "#F7ECD8"),
            "#F7ECD8",
            mix(burst.color, 0.78, "#000000"),
          ]}
        />
      )}
      {s.phase === "end" && (
        <View accessibilityLabel={words} pointerEvents="box-none" style={[middle, { zIndex: 7 }]}>
          {shown.map((c, i) => {
            const seat = seats[i];
            if (!seat) return null;
            const r = kind(c);
            const [cw, ch] = [card.w * seat.scale, card.h * seat.scale];
            const said = [c.name, r?.label, c.mark].filter(Boolean).join(", ");
            return (
              <Pressable
                key={c.id}
                accessible
                accessibilityRole={onCard ? "button" : "text"}
                accessibilityLabel={said}
                disabled={!onCard}
                onPress={() => onCard?.(c)}
                style={{
                  position: "absolute",
                  width: cw,
                  height: ch + 28,
                  justifyContent: "flex-end",
                  transform: [{ translateX: seat.x * sign }, { translateY: seat.y - 26 + 14 }],
                }}
              >
                <View
                  style={{
                    height: 28,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                  }}
                >
                  {r && (
                    <View
                      style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: r.color }}
                    />
                  )}
                  {r && (
                    <Text
                      numberOfLines={1}
                      style={[letters(t, { size: 12, weight: "700" }), { flexShrink: 1 }]}
                    >
                      {r.label}
                    </Text>
                  )}
                  {c.mark ? (
                    <View
                      style={{
                        borderRadius: t.radius.tag,
                        backgroundColor: t.colors.primary,
                        paddingHorizontal: 4,
                      }}
                    >
                      <Text
                        style={letters(t, { size: 10, weight: "700", ink: "primaryForeground" })}
                      >
                        {c.mark}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          start: 0,
          end: 0,
          bottom: 14,
          zIndex: 100,
          alignItems: "center",
          gap: 8,
          paddingHorizontal: 12,
        }}
      >
        {s.phase === "end" && many && (
          <Pagination page={page} total={n} size={perPage} onPageChange={setPage} noun="cards" />
        )}
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
          {main && <Button onPress={main.run}>{main.label}</Button>}
          {s.phase === "cards" && s.at < n - 1 && (
            <Button variant="outline" onPress={() => go("skip")}>
              Skip to all
            </Button>
          )}
        </View>
      </View>
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          start: 0,
          end: 0,
          top: 12,
          zIndex: 100,
          alignItems: "center",
        }}
      >
        <Text
          aria-live="polite"
          style={[
            letters(t, { weight: "600", ink: "mutedForeground" }),
            { textAlign: "center" },
            big && { color: "#ffffff" },
          ]}
        >
          {words}
        </Text>
        {sealed && (
          <Text style={[letters(t, { ink: "mutedForeground" }), { textAlign: "center" }]}>
            Pull along the upper edge, from either side
          </Text>
        )}
      </View>
    </View>
  );
}
