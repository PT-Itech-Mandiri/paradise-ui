import * as React from "react";
import {
  AccessibilityInfo,
  Pressable,
  type StyleProp,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Ellipse, Path } from "react-native-svg";
import { mix } from "@/registry/paradise/lib/colour";
import { feel } from "@/registry/paradise/lib/feel";
import { IconArrowBackUp, IconX } from "@/registry/paradise/lib/icons";
import { bounce } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";

export type BinItem = {
  id: string;
  /** Read aloud. */
  name: string;
  node: React.ReactNode;
};
export type BinMoment = "lift" | "open" | "in" | "shut" | "out";
/** The bin as it is drawn, and where its rim is in it. */
const BIN = { w: 124, h: 152, rim: 42 };
/** Air above the bin for a lid that stands open. */
const AIR = 84;
const GAP = 14;
const LIE = { stiffness: 260, damping: 33 };
const LID = { stiffness: 230, damping: 31 };
/** The way to the rim, the fall behind the front of the bin, and the way back. */
const OVER = 260;
const FALL = 240;
/** How far the lid stands open for something this many points from the rim, 0 to 1. */
export const lidAt = (far: number) => Math.max(0, Math.min(1, 1 - (far - 90) / 130));
/** Where each of `n` things lies when `w` points are there: in rows, each row in the middle. */
export function rowsOf(n: number, w: number, [iw, ih]: readonly [number, number]) {
  const cols = Math.max(1, Math.floor((w + GAP) / (iw + GAP)));
  const rows = Math.ceil(n / cols);
  return {
    rows,
    places: Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / cols);
      const here = Math.min(cols, n - row * cols);
      return {
        x: (w - (here * (iw + GAP) - GAP)) / 2 + (i - row * cols) * (iw + GAP),
        y: row * (ih + GAP),
      };
    }),
  };
}

/**
 * Things one throws away by hand. The lid of the bin opens as you come near, what you let go falls in behind its front, and the
 * others close up. The last one can be taken out again. Every thing has a button as well.
 */
export function DragToBin({
  label,
  items,
  cell = [92, 92],
  empty = "Nothing left",
  onRemove,
  onRestore,
  onMoment,
  style,
}: {
  label: string;
  /** All of them. Those in the bin may stay in the list. */
  items: readonly BinItem[];
  /** Width and height of one. */
  cell?: readonly [number, number];
  empty?: string;
  /** It has fallen in. */
  onRemove?: (id: string) => void;
  onRestore?: (id: string) => void;
  onMoment?: (moment: BinMoment) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const [width, setWidth] = React.useState(320);
  const [gone, setGone] = React.useState<readonly string[]>([]);
  const left = items.filter((i) => !gone.includes(i.id));
  const [, ih] = cell;
  const { places } = rowsOf(left.length, width, cell);
  // The bin stays where it is when a row gets empty.
  const high = rowsOf(items.length, width, cell).rows * (ih + GAP) + AIR;
  const rim = { x: width / 2, y: high + BIN.rim };
  const lid = useSharedValue(0);
  const press = useSharedValue(0);
  const open = React.useRef(false);
  const near = (to: number) => {
    const now = to > 0.5;
    if (now !== open.current) {
      open.current = now;
      onMoment?.(now ? "open" : "shut");
      feel(now ? "tick" : "up");
    }
    lid.set(bounce(to, LID, still));
  };
  const drop = (id: string) => {
    setGone((g) => (g.includes(id) ? g : [...g, id]));
  };
  const back = () => {
    const id = gone.at(-1);
    if (id === undefined) return;
    setGone(gone.slice(0, -1));
    onRestore?.(id);
  };
  const landed = (id: string) => {
    onMoment?.("in");
    feel("stamp");
    near(0);
    if (!still) press.set(withSequence(withTiming(1, { duration: 70 }), bounce(0, LIE, false)));
    onRemove?.(id);
  };
  const last = gone.at(-1);
  const name = last === undefined ? undefined : items.find((i) => i.id === last)?.name;
  const said =
    name === undefined ? `${left.length} to sort` : `${name} is in the bin. ${left.length} left.`;
  const moved = React.useRef(false);
  React.useEffect(() => {
    if (moved.current) AccessibilityInfo.announceForAccessibility(said);
    moved.current = true;
  }, [said]);
  const squash = useAnimatedStyle(() => ({
    transform: [{ scaleX: 1 + press.get() * 0.05 }, { scaleY: 1 - press.get() * 0.07 }],
  }));
  const lidStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${lid.get() * 104}deg` }] }));
  const ink = t.colors.foreground;
  const side = mix(ink, 0.62, t.colors.background);
  const dark = mix(ink, 0.82, t.colors.background);
  const place: ViewStyle = {
    position: "absolute",
    left: width / 2 - BIN.w / 2,
    top: high,
    width: BIN.w,
    height: BIN.h,
    transformOrigin: "bottom",
  };
  return (
    <View
      accessibilityLabel={label}
      {...web({
        role: "group",
        onKeyDown: (e: {
          key: string;
          ctrlKey: boolean;
          metaKey: boolean;
          preventDefault: () => void;
        }) => {
          if (e.key !== "z" || !(e.ctrlKey || e.metaKey) || !gone.length) return;
          e.preventDefault();
          back();
        },
      })}
      style={[{ width: "100%", alignItems: "center", gap: 12 }, web({ userSelect: "none" }), style]}
    >
      {/* Places are counted from the left here, and mirrored by hand. */}
      <View
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={{ width: "100%", height: high + BIN.h, direction: "ltr" }}
      >
        {!left.length && (
          <View
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: high - AIR,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={letters(t, { size: t.size.fsControl, ink: "mutedForeground" })}>
              {empty}
            </Text>
          </View>
        )}
        <Animated.View style={[place, { zIndex: 1 }, squash]}>
          <Svg width={BIN.w} height={BIN.h} viewBox="0 0 124 152" aria-hidden>
            <Ellipse cx={62} cy={42} rx={46} ry={9} fill="#17131c" />
          </Svg>
        </Animated.View>
        {items.map((it) => {
          const i = left.indexOf(it);
          const at = places[i] ?? { x: width / 2 - cell[0] / 2, y: 0 };
          return (
            <Thing
              key={it.id}
              item={it}
              gone={i < 0}
              x={t.rtl && i >= 0 ? width - at.x - cell[0] : at.x}
              y={at.y}
              cell={cell}
              rim={rim}
              onNear={near}
              onDrop={() => drop(it.id)}
              onLift={() => {
                feel("down");
                onMoment?.("lift");
              }}
              onOut={() => onMoment?.("out")}
              onIn={() => landed(it.id)}
            />
          );
        })}
        <Animated.View pointerEvents="none" style={[place, { zIndex: 8 }, squash]}>
          <Svg width={BIN.w} height={BIN.h} viewBox="0 0 124 152" aria-hidden>
            <Path
              d="M16 42A46 9 0 0 0 108 42L101 142Q100 150 92 150H32Q24 150 23 142Z"
              fill={side}
            />
            {/* Ribs, and a belt where a hand takes it. */}
            <Path
              d="M40 72L43 134M62 74V136M84 72L81 134"
              stroke={dark}
              strokeWidth={4}
              strokeLinecap="round"
              fill="none"
            />
            <Path d="M17 47A46 9 0 0 0 107 47" stroke={dark} strokeWidth={5} fill="none" />
          </Svg>
          <Animated.View
            style={[
              { position: "absolute", width: BIN.w, height: BIN.h, transformOrigin: "110px 40px" },
              lidStyle,
            ]}
          >
            <Svg width={BIN.w} height={BIN.h} viewBox="0 0 124 152" aria-hidden>
              <Path
                d="M50 25V21Q50 16 55 16H69Q74 16 74 21V25"
                fill="none"
                stroke={dark}
                strokeWidth={5}
              />
              <Path
                d="M11 40Q14 25 62 24Q110 25 113 40Q113 45 108 46.5Q62 57.5 16 46.5Q11 45 11 40Z"
                fill={dark}
              />
            </Svg>
          </Animated.View>
        </Animated.View>
      </View>
      <View
        style={{
          minHeight: 44,
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
        }}
      >
        <Text
          accessibilityLiveRegion="polite"
          style={letters(t, { size: t.size.fsSmall, ink: "mutedForeground" })}
        >
          {said}
        </Text>
        {last !== undefined && (
          <Button size="sm" variant="outline" onPress={back}>
            <IconArrowBackUp />
            Take it back
          </Button>
        )}
      </View>
    </View>
  );
}
function Thing({
  item,
  gone,
  x: px,
  y: py,
  cell: [w, h],
  rim,
  onNear,
  onDrop,
  onLift,
  onIn,
  onOut,
}: {
  item: BinItem;
  gone: boolean;
  /** Its place among the others, and the middle of the rim of the bin. */
  x: number;
  y: number;
  cell: readonly [number, number];
  rim: { x: number; y: number };
  onNear: (open: number) => void;
  onDrop: () => void;
  onLift: () => void;
  onIn: () => void;
  onOut: () => void;
}) {
  const t = useTheme();
  const { still } = t;
  // It is small enough for the rim, and is seen to pass it.
  const small = Math.min(0.62, 74 / Math.hypot(w, h) + 0.12);
  const over = { x: rim.x - w / 2, y: rim.y - h / 2 - (h * small) / 2 - 16 };
  const inside = rim.y - h / 2 + (h * small) / 2 + 24;
  const x = useSharedValue(px);
  const y = useSharedValue(py);
  const scale = useSharedValue(1);
  const turn = useSharedValue(0);
  const there = useSharedValue(1);
  /** 5 lies, 9 is in the air, 6 is behind the front of the bin. */
  const [layer, setLayer] = React.useState(5);
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  const was = React.useRef(gone);
  const held = React.useRef(false);
  const from = React.useRef({ x: 0, y: 0 });
  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const after = (ms: number, f: () => void) => timers.current.push(setTimeout(f, ms));
  React.useEffect(() => clear, []);
  const go = (to: { x: number; y: number; scale: number; turn: number }, ms: number) => {
    const how = { duration: still ? 0 : ms, easing: Easing.bezier(0.3, 0, 0.4, 1) };
    x.set(withTiming(to.x, how));
    y.set(withTiming(to.y, how));
    scale.set(withTiming(to.scale, how));
    turn.set(withTiming(to.turn, how));
  };
  const home = () => {
    x.set(bounce(px, LIE, still));
    y.set(bounce(py, LIE, still));
    scale.set(bounce(1, LIE, still));
    turn.set(bounce(0, LIE, still));
  };
  React.useEffect(() => {
    if (gone === was.current) {
      if (!gone && !held.current && !timers.current.length) home();
      return;
    }
    was.current = gone;
    clear();
    if (gone) {
      if (still) {
        there.set(0);
        onIn();
        return;
      }
      setLayer(9);
      onNear(1);
      go({ ...over, scale: small, turn: 0 }, OVER);
      after(OVER, () => {
        setLayer(6);
        go({ x: over.x, y: inside, scale: small, turn: 24 }, FALL);
      });
      after(OVER + FALL, () => {
        timers.current = [];
        there.set(0);
        onIn();
      });
      return;
    }
    onOut();
    there.set(1);
    if (still) {
      setLayer(5);
      home();
      return;
    }
    setLayer(6);
    onNear(1);
    go({ x: over.x, y: over.y - 8, scale: small, turn: -8 }, OVER);
    after(OVER, () => {
      setLayer(9);
      onNear(0);
      home();
    });
    after(OVER + 300, () => {
      timers.current = [];
      setLayer(5);
    });
  }, [gone, px, py, rim.x, rim.y]);
  const pan = usePanGesture({
    enabled: !gone,
    runOnJS: true,
    minDistance: 6,
    onActivate: () => {
      held.current = true;
      from.current = { x: x.get(), y: y.get() };
      setLayer(9);
      onLift();
    },
    onUpdate: (e) => {
      const nx = from.current.x + e.translationX;
      const ny = from.current.y + e.translationY;
      x.set(nx);
      y.set(ny);
      scale.set(bounce(1.05, LIE, still));
      turn.set(still ? 0 : Math.max(-14, Math.min(14, e.velocityX * 0.012)));
      onNear(lidAt(Math.hypot(nx + w / 2 - rim.x, ny + h / 2 - rim.y)));
    },
    onDeactivate: (e) => {
      held.current = false;
      // Thrown at the bin counts as well: where it would be a moment later.
      const dx = x.get() + w / 2 + e.velocityX * 0.12 - rim.x;
      const dy = y.get() + h / 2 + e.velocityY * 0.12 - rim.y;
      if (!e.canceled && Math.abs(dx) < 95 && dy > -110) return onDrop();
      onNear(0);
      home();
      after(300, () => {
        timers.current = [];
        setLayer(5);
      });
    },
  });
  const moved = useAnimatedStyle(() => ({
    opacity: there.get(),
    transform: [
      { translateX: x.get() },
      { translateY: y.get() },
      { rotate: `${turn.get()}deg` },
      { scale: scale.get() },
    ],
  }));
  return (
    <GestureDetector gesture={pan} touchAction="none">
      <Animated.View
        pointerEvents={gone ? "none" : "auto"}
        accessibilityElementsHidden={gone}
        importantForAccessibility={gone ? "no-hide-descendants" : "auto"}
        aria-hidden={gone || undefined}
        {...web({
          onKeyDown: (e: { key: string; preventDefault: () => void }) => {
            if (gone || (e.key !== "Delete" && e.key !== "Backspace")) return;
            e.preventDefault();
            onDrop();
          },
        })}
        style={[
          { position: "absolute", left: 0, top: 0, width: w, height: h, zIndex: layer },
          web({ cursor: "grab" }),
          moved,
        ]}
      >
        <View style={{ flex: 1, direction: t.rtl ? "rtl" : "ltr" }}>{item.node}</View>
        {!gone && layer === 5 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Throw ${item.name} away`}
            hitSlop={8}
            onPress={onDrop}
            style={{
              position: "absolute",
              top: -8,
              right: -8,
              width: 28,
              height: 28,
              borderRadius: 14,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: t.colors.foreground,
            }}
          >
            <IconX color={t.colors.background} size={16} />
          </Pressable>
        )}
      </Animated.View>
    </GestureDetector>
  );
}
