import * as React from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated from "react-native-reanimated";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { askew, type Seat, useSeat } from "@/registry/paradise/lib/seat";
import { useTheme, web } from "@/registry/paradise/lib/theme";

export type FanCard = {
  id: string;
  /** Read aloud. */
  name: string;
  face: React.ReactNode;
  disabled?: boolean;
};
export type FanMoment = "deal" | "gather" | "lift" | "choose";
type Size = { w: number; h: number };
/** How far apart the cards of a hand lie. There is always room to part them, so that one is seen whole. */
export function fanStep(n: number, room: number, card: Size): number {
  if (n < 2) return 0;
  const lean = card.h * 0.32;
  const free = room - lean - card.w * 2;
  return Math.max(8, Math.min(card.w * 0.6, n > 2 ? free / (n - 2) : card.w * 0.6));
}
/**
 * The places of a hand of cards, from the middle. The card at `up` stands out: the hand parts beside it, so it is seen whole
 * and still lies between its neighbours. `chosen` stays a little higher.
 */
export function fan(
  n: number,
  room: number,
  card: Size,
  up: number | null = null,
  chosen: number | null = null,
): Seat[] {
  const step = fanStep(n, room, card);
  const each = n > 1 ? Math.min(6.5, 34 / (n - 1)) : 0;
  const round = each ? step / ((each * Math.PI) / 180) : 0;
  const part = up !== null && up < n - 1 ? (card.w * 1.05 - step) / 2 : 0;
  return Array.from({ length: n }, (_, i) => {
    const s = i - (n - 1) / 2;
    const turn = s * each;
    const y = round * (1 - Math.cos((turn * Math.PI) / 180));
    const x = s * step + (up === null ? 0 : i > up ? part : -part);
    if (i === up) return { x, y: y - card.h * 0.17, turn: turn * 0.12, scale: 1.05 };
    return {
      x,
      y: y - (i === chosen ? card.h * 0.11 : 0),
      turn: turn + (up === null ? 0 : (i > up ? 1.6 : -1) / Math.abs(i - up)),
      scale: 1,
    };
  });
}
/** Which card is under a finger at `x` from the middle. Asked of the hand at rest, so what is lifted never slips away. */
export function fanAt(n: number, room: number, card: Size, x: number): number | null {
  const step = fanStep(n, room, card);
  const first = -((n - 1) / 2) * step - card.w / 2;
  if (!n || x < first - 14 || x > -first + 14) return null;
  return Math.max(0, Math.min(n - 1, Math.floor((x - first) / Math.max(1, step))));
}
const GO = { stiffness: 340, damping: 31 };
const DEAL = { stiffness: 170, damping: 26 };

/**
 * A hand of cards. It spreads out when it appears; the one under your finger rises and the others make room. Slide along to
 * look at each, tap to choose. With `open` false they lie in a pile.
 */
export function CardFan({
  label,
  cards,
  value,
  defaultValue = null,
  onValueChange,
  open = true,
  ratio = 5 / 7,
  size = 168,
  onMoment,
  style,
}: {
  label: string;
  cards: readonly FanCard[];
  /** The id of the chosen card. */
  value?: string | null;
  defaultValue?: string | null;
  /** Choosing the same card again lays it back. */
  onValueChange?: (id: string | null) => void;
  /** Spread out, or gathered in a pile. */
  open?: boolean;
  /** Width of a card for a height of 1. */
  ratio?: number;
  /** Widest card in points. */
  size?: number;
  onMoment?: (moment: FanMoment) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [width, setWidth] = React.useState(0);
  const room = width || 360;
  const w = Math.round(Math.min(size, room * 0.3));
  const card = { w, h: Math.round(w / ratio) };
  const n = cards.length;
  const [chosen, choose] = useKept<string | null>(value, defaultValue, onValueChange);
  const [up, setUp] = React.useState<number | null>(null);
  const upNow = React.useRef<number | null>(null);
  // The hand waits until it is on the screen, so that the dealing is seen.
  const [seen, setSeen] = React.useState(false);
  React.useEffect(() => {
    const timer = setTimeout(() => setSeen(true), 120);
    return () => clearTimeout(timer);
  }, []);
  const spread = open && seen;
  const at = cards.findIndex((c) => c.id === chosen);
  const lift = spread && up !== null && up < n ? up : null;
  // The first card lies where reading begins.
  const sign = t.rtl ? -1 : 1;
  const places: Seat[] = (
    spread
      ? fan(n, room, card, lift, at < 0 ? null : at)
      : cards.map((c, i) => ({
          x: askew(c.id) * 3,
          y: (n - i) * -0.7,
          turn: askew(c.id, 1) * 3.4,
          scale: 1,
        }))
  ).map((p) => ({ ...p, x: p.x * sign, turn: p.turn * sign }));
  const was = React.useRef(spread);
  // Only in the draw where it is spread or gathered: then one card follows the other.
  const dealing = was.current !== spread;
  React.useEffect(() => {
    if (was.current === spread) return;
    was.current = spread;
    onMoment?.(spread ? "deal" : "gather");
    feel("press");
  }, [spread]);
  const raise = (i: number | null) => {
    if (i === upNow.current) return;
    upNow.current = i;
    setUp(i);
    if (i !== null) {
      feel("tick");
      onMoment?.("lift");
    }
  };
  const take = (i: number | null) => {
    const c = i === null ? undefined : cards[i];
    if (!c || c.disabled || !open) return;
    feel(c.id === chosen ? "off" : "on");
    choose(c.id === chosen ? null : c.id);
    onMoment?.("choose");
  };
  const under = (x: number) => (spread ? fanAt(n, room, card, (x - room / 2) * sign) : null);
  const look = usePanGesture({
    testID: "card-fan",
    runOnJS: true,
    activeOffsetX: [-6, 6],
    failOffsetY: [-14, 14],
    onBegin: (e) => raise(under(e.x)),
    onUpdate: (e) => raise(under(e.x)),
    onFinalize: () => raise(null),
  });
  const tap = useTapGesture({
    runOnJS: true,
    onDeactivate: (e) => {
      if (!e.canceled) take(under(e.x));
    },
  });
  const gesture = useExclusiveGestures(look, tap);
  const drop = fan(n, room, card)[0]?.y ?? 0;
  const top = card.h * 0.17 + card.h * 0.03 + 6;
  const keys = (key: string) => {
    const now = upNow.current ?? Math.max(0, at);
    const to = {
      ArrowRight: now + sign,
      ArrowLeft: now - sign,
      ArrowDown: now + 1,
      ArrowUp: now - 1,
      Home: 0,
      End: n - 1,
    }[key];
    if (to !== undefined) raise(upNow.current === null ? now : Math.max(0, Math.min(n - 1, to)));
    else if (key === "Enter" || key === " ") take(now);
    else return false;
    return true;
  };
  return (
    <GestureDetector gesture={gesture} touchAction="pan-y">
      <View
        accessibilityLabel={label}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={[
          {
            alignSelf: "stretch",
            alignItems: "center",
            height: Math.ceil(top + card.h + Math.max(drop, 0) + card.h * 0.06 + 12),
          },
          style,
        ]}
        {...web({
          role: "listbox",
          tabIndex: 0,
          onKeyDown: (e: { key: string; preventDefault: () => void }) => {
            if (keys(e.key)) e.preventDefault();
          },
          onBlur: () => raise(null),
        })}
      >
        {cards.map((c, i) => (
          <Dealt
            key={c.id}
            place={places[i] as Seat}
            size={card}
            top={top}
            wait={dealing ? i * 26 : 0}
            card={c}
            order={i}
            chosen={c.id === chosen}
            onTake={() => take(i)}
          />
        ))}
      </View>
    </GestureDetector>
  );
}
/** One card of the hand on its way to its place. */
function Dealt({
  place,
  size,
  top,
  wait,
  card,
  order,
  chosen,
  onTake,
}: {
  place: Seat;
  size: Size;
  top: number;
  wait: number;
  card: FanCard;
  order: number;
  chosen: boolean;
  onTake: () => void;
}) {
  const t = useTheme();
  const seat = useSeat(place, wait ? DEAL : GO, t.still, wait);
  return (
    <Animated.View
      accessible
      accessibilityRole="button"
      accessibilityLabel={card.name}
      accessibilityState={{ selected: chosen, disabled: card.disabled }}
      accessibilityActions={[{ name: "activate" }]}
      onAccessibilityAction={onTake}
      {...web({ role: "option", "aria-selected": chosen })}
      style={[
        {
          position: "absolute",
          top,
          width: size.w,
          height: size.h,
          zIndex: order,
          opacity: card.disabled ? 0.55 : 1,
        },
        seat.style,
      ]}
    >
      <View
        aria-hidden
        pointerEvents="none"
        style={{
          flex: 1,
          overflow: "hidden",
          borderRadius: size.w * 0.06,
          boxShadow: "0px 2px 9px 0px rgba(20, 12, 20, 0.3)",
        }}
      >
        {card.face}
      </View>
      {chosen && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            inset: -3,
            borderRadius: size.w * 0.07,
            borderWidth: 3,
            borderColor: t.colors.primary,
          }}
        />
      )}
    </Animated.View>
  );
}
