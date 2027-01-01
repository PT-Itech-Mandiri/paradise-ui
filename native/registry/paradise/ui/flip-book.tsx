import * as React from "react";
import { Pressable, type StyleProp, Text, View, type ViewStyle } from "react-native";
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
  withTiming,
} from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { mix } from "@/registry/paradise/lib/colour";
import { feel } from "@/registry/paradise/lib/feel";
import { IconChevronLeft, IconChevronRight } from "@/registry/paradise/lib/icons";
import { EYE, leafAngles, leafFold } from "@/registry/paradise/lib/leaf";
import { OUT } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { SelectField } from "@/registry/paradise/ui/select";

export type BookSection = { label: string; page: number; color?: string };
export type BookMoment = "lift" | "land";
/** How far a cover stands out round the pages. */
const BOARD = 7;
/** Where the page is wide enough for two of them. */
const TWO = 560;
/** Flat pieces a page in the air is made of. Each one is a copy of the page, so there are few. */
const PIECES = 4;
/** Milliseconds between two leaves on the way to a far part. */
const APART = 95;
/** Never more than this many leaves in the air. */
const MOST = 3;

type Side = {
  key: string;
  kind: "cover" | "inside" | "page" | "blank";
  number?: number;
};
/** The sides of the paper in the order one reads them, and which of them each view shows. */
export function layout(count: number, covers: boolean, two: boolean) {
  const pages = (list: Side[]) => {
    for (let i = 0; i < count; i++) list.push({ key: `p${i}`, kind: "page", number: i + 1 });
    return list;
  };
  if (!two) {
    const sides = pages(covers ? [{ key: "front", kind: "cover" }] : []);
    if (covers) sides.push({ key: "back", kind: "cover" });
    return {
      sides,
      first: 0,
      last: Math.max(0, sides.length - 1),
      at: (view: number) => [null, view] as const,
    };
  }
  // Two and two: right sides are even, left sides are odd. A book without covers begins with a left page.
  const sides = pages(
    covers
      ? [
          { key: "front", kind: "cover" },
          { key: "in-front", kind: "inside" },
        ]
      : [{ key: "none", kind: "blank" }],
  );
  if (count % 2) sides.push({ key: "blank", kind: "blank" });
  if (covers) sides.push({ key: "in-back", kind: "inside" }, { key: "back", kind: "cover" });
  const views = Math.floor(sides.length / 2);
  return {
    sides,
    first: covers ? 0 : 1,
    last: covers ? views : Math.max(1, views),
    at: (view: number) =>
      [
        view > 0 && view * 2 - 1 < sides.length ? view * 2 - 1 : null,
        view * 2 < sides.length ? view * 2 : null,
      ] as const,
  };
}
/** Views a hand would pass on the way: the next one, the one before the goal, the goal. */
export function wayTo(from: number, to: number): number[] {
  const dir = Math.sign(to - from);
  return [...new Set([from + dir, to - dir, to])].filter(
    (v) => (v - from) * dir > 0 && (to - v) * dir >= 0,
  );
}

const Paged = React.createContext({ w: 300, h: 400 });

/** A shade that fades from one side to the other. */
function Fade({ from, stops }: { from: "left" | "right"; stops: readonly [number, number][] }) {
  const id = React.useId();
  const [x1, x2] = from === "left" ? ["0", "1"] : ["1", "0"];
  return (
    <Svg width="100%" height="100%" pointerEvents="none">
      <Defs>
        <LinearGradient id={id} x1={x1} y1="0" x2={x2} y2="0">
          {stops.map(([at, dark]) => (
            <Stop key={at} offset={at} stopColor="#140c08" stopOpacity={dark} />
          ))}
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

type LeafState = {
  id: number;
  /** The views it lies between. */
  from: number;
  to: number;
  goal: 0 | 1;
  /** The side it starts on. */
  start: 0 | 1;
  held: boolean;
  ready: boolean;
};
type Hands = Map<number, SharedValue<number>>;
const lasts = (rigid: boolean) => (rigid ? 640 : 520);
/** One leaf in the air: pieces with the front and the back of the page on them, and what it throws on the pages. */
function Leaf({
  leaf,
  order,
  count,
  rigid,
  w,
  h,
  left,
  front,
  back,
  hands,
  onReady,
  onDone,
}: {
  leaf: LeafState;
  order: number;
  count: number;
  rigid: boolean;
  /** Of the leaf itself; a board is wider than a page. */
  w: number;
  h: number;
  /** Where the spine is in the book. */
  left: number;
  front: React.ReactNode;
  back: React.ReactNode;
  hands: Hands;
  onReady: (id: number) => void;
  onDone: (id: number) => void;
}) {
  const p = useSharedValue<number>(leaf.start);
  const curl = useSharedValue(0);
  const done = React.useRef(onDone);
  done.current = onDone;
  React.useEffect(() => {
    hands.set(leaf.id, p);
    // It lies on its own page for a moment, so it is painted before what it covers goes away.
    const timer = setTimeout(() => onReady(leaf.id), 32);
    return () => {
      clearTimeout(timer);
      hands.delete(leaf.id);
    };
  }, []);
  React.useEffect(() => {
    if (!leaf.ready || leaf.held) return;
    const time = lasts(rigid);
    const dir = leaf.goal ? 1 : -1;
    p.set(withTiming(leaf.goal, { duration: time, easing: Easing.bezier(0.35, 0.1, 0.25, 1) }));
    // The loose edge is picked up first, and then trails in the air.
    curl.set(withTiming(0.55 * dir, { duration: time * 0.3, easing: OUT }));
    const after = setTimeout(
      () => curl.set(withTiming(-0.45 * dir, { duration: time * 0.45 })),
      time * 0.3,
    );
    const end = setTimeout(() => done.current(leaf.id), time + 30);
    return () => {
      clearTimeout(after);
      clearTimeout(end);
    };
  }, [leaf.ready, leaf.held, leaf.goal, rigid]);
  React.useEffect(() => {
    // A hand that leads bends the paper towards the loose edge.
    if (leaf.held) curl.set(withTiming(leaf.start ? -0.9 : 0.9, { duration: 180 }));
  }, [leaf.held]);
  const n = rigid ? 1 : PIECES;
  const z = useAnimatedStyle(() => ({
    zIndex: 5 + Math.round((p.get() * order + (1 - p.get()) * (count - order)) * 2),
  }));
  const shadowRight = useAnimatedStyle(() => {
    const [x, high] = leafFold(leafAngles(p.get(), curl.get(), n), n, w);
    return {
      opacity: Math.min(1, high / (w * 0.3)) * Math.max(0, Math.min(1, 1.25 - p.get())),
      transform: [{ scaleX: Math.max(0, Math.min(1.1, (x + high * 0.34) / w + 0.08)) }],
    };
  });
  const shadowLeft = useAnimatedStyle(() => {
    const [x, high] = leafFold(leafAngles(p.get(), curl.get(), n), n, w);
    return {
      opacity: Math.min(1, high / (w * 0.3)) * Math.max(0, Math.min(1, p.get() * 1.6 - 0.6)),
      transform: [{ scaleX: Math.max(0, Math.min(1.1, (high * 0.1 - x) / w + 0.05)) }],
    };
  });
  const cast: [number, number][] = [
    [0, 0.36],
    [0.62, 0.3],
    [0.84, 0.13],
    [1, 0],
  ];
  return (
    <Animated.View
      pointerEvents="none"
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ position: "absolute", left, top: 0, width: w, height: h }, z]}
    >
      <Animated.View
        style={[{ position: "absolute", inset: 0, transformOrigin: "left" }, shadowRight]}
      >
        <Fade from="left" stops={cast} />
      </Animated.View>
      <Animated.View
        style={[
          { position: "absolute", left: -w, top: 0, width: w, height: h, transformOrigin: "right" },
          shadowLeft,
        ]}
      >
        <Fade from="right" stops={cast} />
      </Animated.View>
      {Array.from({ length: n }, (_, i) => (
        <React.Fragment key={i}>
          <Piece i={i} n={n} w={w} h={h} p={p} curl={curl} face={front} />
          <Piece i={i} n={n} w={w} h={h} p={p} curl={curl} face={back} behind />
        </React.Fragment>
      ))}
    </Animated.View>
  );
}
/** One flat piece, on one of its two sides. The side that looks away has no width and is not drawn. */
function Piece({
  i,
  n,
  w,
  h,
  p,
  curl,
  face,
  behind = false,
}: {
  i: number;
  n: number;
  w: number;
  h: number;
  p: SharedValue<number>;
  curl: SharedValue<number>;
  face: React.ReactNode;
  behind?: boolean;
}) {
  const one = w / n;
  const style = useAnimatedStyle(() => {
    const angles = leafAngles(p.get(), curl.get(), n);
    const [x0, z0] = leafFold(angles, i, w);
    const [x1, z1] = leafFold(angles, i + 1, w);
    const a = (x0 * EYE) / (EYE - z0);
    const b = (x1 * EYE) / (EYE - z1);
    const wide = behind ? a - b : b - a;
    return {
      opacity: wide > 0.01 ? 1 : 0,
      transform: [
        { translateX: (behind ? b : a) - i * one },
        { scaleX: Math.max(0, wide) / one },
        { scaleY: EYE / (EYE - (z0 + z1) / 2) },
      ],
    };
  });
  // The further it stands up, the less light falls on it.
  const dark = useAnimatedStyle(() => {
    const angles = leafAngles(p.get(), curl.get(), n);
    let turned = 0;
    for (let k = 0; k <= i; k++) turned += angles[k] ?? 0;
    return { opacity: Math.abs(Math.sin(turned)) * 0.34 };
  });
  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          left: i * one,
          top: 0,
          // A hair over the next, so that no gap shows between two.
          width: one + 0.7,
          height: h,
          overflow: "hidden",
          transformOrigin: "left",
        },
        style,
      ]}
    >
      <View style={{ position: "absolute", top: 0, left: -(behind ? w - (i + 1) * one : i * one) }}>
        {face}
      </View>
      <Animated.View
        style={[{ position: "absolute", inset: 0, backgroundColor: "#120a06" }, dark]}
      />
    </Animated.View>
  );
}

/**
 * A book with a cover and pages that bend. Pull a page, tap its outer edge or use the buttons. Two pages side by side where
 * there is room, one on a phone. Press Next as fast as you like: every leaf goes on by itself. With reduced motion the next
 * pages are simply there. Read from right to left it is bound on the right.
 */
export function FlipBook({
  label,
  children,
  cover,
  backCover,
  coverColor: given,
  coverInk,
  sections,
  page: asked,
  defaultPage,
  onPageChange,
  onMoment,
  ratio = 0.74,
  maxPage = 400,
  view: mode = "auto",
  style,
}: {
  label: string;
  /** Each child is a page. */
  children: React.ReactNode;
  /** What is on the front. Without it the book has no covers and lies open. */
  cover?: React.ReactNode;
  backCover?: React.ReactNode;
  coverColor?: string;
  /** What is written on it. White, unless the cover has the accent of the app. */
  coverInk?: string;
  sections?: readonly BookSection[];
  /** The first page in sight: 0 is the closed front, one more than there are pages the closed back. */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  onMoment?: (moment: BookMoment) => void;
  /** Width of a page for a height of 1. */
  ratio?: number;
  /** Widest page in points. */
  maxPage?: number;
  view?: "auto" | "one" | "two";
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { still } = t;
  const coverColor = given ?? t.colors.primary;
  const ink = coverInk ?? (given ? "#fff" : t.colors.primaryForeground);
  const pages = React.Children.toArray(children);
  const count = pages.length;
  const covers = cover !== undefined;
  const [width, setWidth] = React.useState(0);
  const W = width || 360;
  const two = mode === "two" || (mode === "auto" && W >= TWO);
  const plan = React.useMemo(() => layout(count, covers, two), [count, covers, two]);
  const tabs = two && sections && sections.length <= 9 ? sections : undefined;

  // From pages to views and back.
  const viewOf = (page: number) => {
    const i = plan.sides.findIndex((s) => s.number === Math.max(1, Math.min(page, count)));
    if (covers && page <= 0) return plan.first;
    if (covers && page > count) return plan.last;
    return two ? Math.ceil(i / 2) : Math.max(0, i);
  };
  const numbers = (view: number) =>
    plan.at(view).flatMap((i) => (i === null ? [] : (plan.sides[i]?.number ?? [])));
  const pageOf = (view: number) => numbers(view)[0] ?? (view <= plan.first ? 0 : count + 1);
  const clamp = (v: number) => Math.min(plan.last, Math.max(plan.first, v));

  const [page, setPage] = React.useState(asked ?? defaultPage ?? (covers ? 0 : 1));
  const view = clamp(viewOf(page));
  const [leaves, setLeaves] = React.useState<readonly LeafState[]>([]);
  const now = React.useRef({ view, leaves, next: 1 });
  now.current.view = view;
  const [hands] = React.useState<Hands>(() => new Map());
  const riffle = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  const stopRiffle = () => {
    for (const timer of riffle.current) clearTimeout(timer);
    riffle.current = [];
  };
  React.useEffect(() => stopRiffle, []);
  const keep = (next: readonly LeafState[]) => {
    now.current.leaves = next;
    setLeaves(next);
  };
  // A book of another size is laid down anew.
  React.useEffect(() => keep([]), [two, count, covers]);

  // Sizes: a page as wide as there is room for, with a margin for the covers and the tabs.
  const beside = tabs ? 38 : two ? 14 : 12;
  const w = Math.max(
    120,
    Math.floor(two ? Math.min(maxPage, (W - beside * 2) / 2) : Math.min(maxPage, W - beside * 2)),
  );
  const h = Math.round(w / ratio);

  /** Puts a leaf in the air towards a view, or turns one back that is on its way. */
  const turn = (to: number, held = false) => {
    const from = now.current.view;
    if (to === from || to < plan.first || to > plan.last) return null;
    const [low, high] = [Math.min(from, to), Math.max(from, to)];
    const goal = to > from ? 1 : 0;
    now.current.view = to;
    setPage(pageOf(to));
    onPageChange?.(pageOf(to));
    if (still) {
      keep([]);
      feel("tick");
      onMoment?.("land");
      return null;
    }
    const there = now.current.leaves.find((l) => l.from === low && l.to === high);
    if (there) {
      keep(now.current.leaves.map((l) => (l === there ? { ...l, goal, held } : l)));
      return there.id;
    }
    // One that would cross another lands them all first.
    const clear = now.current.leaves.filter((l) => l.to <= low || l.from >= high);
    const id = now.current.next++;
    const leaf: LeafState = {
      id,
      from: low,
      to: high,
      goal,
      start: goal ? 0 : 1,
      held,
      ready: false,
    };
    keep([...clear, leaf].slice(-MOST).sort((a, b) => a.from - b.from));
    onMoment?.("lift");
    return id;
  };
  const step = (dir: 1 | -1) => {
    stopRiffle();
    turn(now.current.view + dir);
  };
  const goTo = (to: number) => {
    stopRiffle();
    if (still) return void turn(to);
    // Page by page: one leaf shortly after the other.
    const [first, ...rest] = wayTo(now.current.view, to);
    if (first !== undefined) turn(first);
    riffle.current = rest.map((v, i) => setTimeout(() => turn(v), APART * (i + 1)));
  };
  // The page was changed from outside.
  React.useEffect(() => {
    if (asked !== undefined && asked !== page) goTo(viewOf(asked));
  }, [asked]);
  const ready = (id: number) =>
    keep(now.current.leaves.map((l) => (l.id === id ? { ...l, ready: true } : l)));
  const landed = (id: number) => {
    if (!now.current.leaves.some((l) => l.id === id)) return;
    keep(now.current.leaves.filter((l) => l.id !== id));
    feel("tick");
    onMoment?.("land");
  };

  // What lies flat, as far as the leaves in the air leave it.
  let [flatLeft, flatRight] = [view, view];
  if (leaves.length) {
    const first = leaves[0]!;
    const last = leaves.at(-1)!;
    flatLeft = !first.ready && first.start === 1 ? first.to : first.from;
    flatRight = !last.ready && last.start === 0 ? last.from : last.to;
  }
  const opened = two && covers;
  const end = plan.sides.length - 1;
  const inside = mix(coverColor, 0.16, t.colors.card);

  /** What is on one side of the paper, at its own size. */
  const content = (i: number | null, isLeft: boolean, open: boolean) => {
    const s = i === null ? null : plan.sides[i];
    const hard = s?.kind === "cover" || s?.kind === "inside";
    const wide = hard ? w + BOARD : w;
    const tall = hard ? h + BOARD * 2 : h;
    const front = s?.key === "front" || s?.key === "in-front";
    const round = hard ? 9 : 6;
    return (
      <View
        aria-hidden={!open || s?.kind === "inside"}
        accessibilityElementsHidden={!open}
        importantForAccessibility={open ? "auto" : "no-hide-descendants"}
        pointerEvents={open ? "auto" : "none"}
        style={{
          width: wide,
          height: tall,
          overflow: "hidden",
          backgroundColor: hard ? coverColor : t.colors.card,
          borderTopStartRadius: isLeft ? round : 2,
          borderBottomStartRadius: isLeft ? round : 2,
          borderTopEndRadius: isLeft ? 2 : round,
          borderBottomEndRadius: isLeft ? 2 : round,
          direction: t.rtl ? "rtl" : "ltr",
          transform: [{ scaleX: t.rtl ? -1 : 1 }],
        }}
      >
        {s?.kind === "cover" && (
          <>
            <Inked.Provider value={ink}>
              <View style={{ flex: 1 }}>{front ? cover : backCover}</View>
            </Inked.Provider>
            {/* The groove beside the spine */}
            <View
              pointerEvents="none"
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                // Mirrored with the page, so this is where the spine is from right to left too.
                [front || !two ? "start" : "end"]: wide * 0.06,
                width: 3,
                backgroundColor: "rgba(0, 0, 0, 0.18)",
              }}
            />
          </>
        )}
        {s?.kind === "inside" && (
          <View
            style={{
              position: "absolute",
              top: BOARD,
              bottom: BOARD,
              start: isLeft ? BOARD : 0,
              end: isLeft ? 0 : BOARD,
              backgroundColor: inside,
            }}
          />
        )}
        {s?.kind === "page" && (
          <>
            {/* Under the page, so that a picture that fills it covers the number. */}
            <Text
              style={[
                letters(t, { size: 11, weight: "600", ink: "mutedForeground" }),
                { position: "absolute", bottom: 10, [isLeft ? "start" : "end"]: 16 },
              ]}
            >
              {s.number}
            </Text>
            <View style={{ flex: 1 }}>{pages[(s.number ?? 1) - 1]}</View>
          </>
        )}
        {!hard && (
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              [isLeft ? "end" : "start"]: 0,
              width: wide * 0.17,
            }}
          >
            <Fade
              from={isLeft !== t.rtl ? "right" : "left"}
              stops={[
                [0, 0.2],
                [0.25, 0.07],
                [1, 0],
              ]}
            />
          </View>
        )}
      </View>
    );
  };
  const flat = (i: number | null, isLeft: boolean, z: number, open: boolean) => {
    const s = i === null ? null : plan.sides[i];
    if (!s) return null;
    const hard = s.kind === "cover" || s.kind === "inside";
    return (
      <View
        key={s.key}
        style={{
          position: "absolute",
          top: hard ? -BOARD : 0,
          left: isLeft ? (hard ? -BOARD : 0) : two ? w : 0,
          zIndex: z,
        }}
      >
        {content(i, isLeft, open)}
      </View>
    );
  };
  const leftNow = plan.at(flatLeft)[0];
  const rightNow = plan.at(flatRight)[1];
  const settled = leaves.length === 0;
  // A closed book stands in the middle, and slides to one side as its cover opens.
  const middle = !opened ? 0 : view === 0 ? -w / 2 : view === plan.last ? w / 2 : 0;
  const at = useSharedValue(middle);
  React.useEffect(() => {
    at.set(withTiming(middle, { duration: still ? 0 : lasts(true), easing: OUT }));
  }, [middle, still, at]);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: at.get() }] }));

  // The finger takes a leaf along.
  const drag = React.useRef<{ dir: 1 | -1; id: number | null; p: number } | null>(null);
  const sign = t.rtl ? -1 : 1;
  const pan = usePanGesture({
    testID: "flip-book",
    runOnJS: true,
    activeOffsetX: [-6, 6],
    failOffsetY: [-14, 14],
    onActivate: (e) => {
      stopRiffle();
      const dir = e.translationX * sign < 0 ? 1 : -1;
      const to = now.current.view + dir;
      if (to < plan.first || to > plan.last) return;
      if (still) return void turn(to);
      drag.current = { dir, id: turn(to, true), p: dir > 0 ? 0 : 1 };
    },
    onUpdate: (e) => {
      const d = drag.current;
      if (!d || d.id === null) return;
      // The loose edge is under the finger.
      const gone = Math.max(0, Math.min(1, (-e.translationX * sign * d.dir) / (two ? w * 1.6 : w)));
      const over = Math.acos(1 - 2 * gone) / Math.PI;
      d.p = d.dir > 0 ? over : 1 - over;
      hands.get(d.id)?.set(d.p);
    },
    onDeactivate: (e) => {
      const d = drag.current;
      drag.current = null;
      if (!d || d.id === null) return;
      const gone = (d.dir > 0 ? d.p : 1 - d.p) - ((e.velocityX * sign * d.dir) / (w * 2)) * 0.22;
      // Far enough or fast enough goes on; else it is laid back.
      if (!e.canceled && gone > 0.36)
        keep(now.current.leaves.map((l) => (l.id === d.id ? { ...l, held: false } : l)));
      else turn(now.current.view - d.dir);
    },
  });
  const stage = two ? w * 2 : w;
  const tap = useTapGesture({
    runOnJS: true,
    onDeactivate: (e) => {
      if (e.canceled) return;
      // From the spine, towards the side reading goes to.
      const spine = W / 2 + sign * (at.get() - (two ? 0 : w / 2));
      const x = (e.x - spine) * sign;
      const shut = covers && (view === plan.first || view === plan.last);
      // A tap on the outer edge turns; anywhere else it belongs to what is on the page.
      if (shut || Math.abs(x) > w - 46) step(x < 0 && (two || view === plan.last) ? -1 : 1);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const seen = numbers(view);
  const words = seen.length
    ? `Page ${seen.join(" and ")} of ${count}`
    : view === plan.first
      ? "Front cover"
      : "Back cover";
  const upTo = seen.length ? Math.max(...seen) : view === plan.first ? 0 : count;
  const section = sections?.filter((s) => s.page <= upTo).at(-1);
  // A page that comes up stands out above and below its place.
  const room = Math.ceil(h * 0.075) + BOARD + 4;
  const total = Math.max(1, plan.last - plan.first);
  const part = (view - plan.first) / total;
  const block = (side: "left" | "right") => {
    const there =
      side === "left"
        ? flatLeft > (opened ? 1 : covers ? 0 : plan.first - 1)
        : flatRight < (opened ? plan.last - 1 : covers ? plan.last : plan.last + 1);
    const thick = there ? 5 * Math.max(0.12, Math.min(1, side === "left" ? part : 1 - part)) : 0;
    if (!thick) return null;
    return (
      <View
        aria-hidden
        style={{
          position: "absolute",
          top: 1,
          height: h - 2,
          width: thick,
          left: side === "left" ? -thick : two ? w * 2 : w,
          backgroundColor: mix(t.colors.card, 0.72, "#5b4a3c"),
          borderStartColor: t.colors.card,
          borderStartWidth: 1,
          borderRadius: 2,
          zIndex: 2,
        }}
      />
    );
  };
  const ground = (side: "left" | "right") => {
    // Beside a closed book there is no page to throw a shadow.
    if (opened && ((side === "left" && view === 0) || (side === "right" && view === plan.last)))
      return null;
    return (
      <View
        aria-hidden
        style={{
          position: "absolute",
          top: h * 0.03,
          bottom: -6,
          left: two ? (side === "left" ? 6 : w) : 2,
          width: two ? w - 6 : w - 4,
          borderRadius: 10,
          boxShadow: "0px 14px 26px 0px rgba(30, 20, 14, 0.28)",
        }}
      />
    );
  };
  const Back = t.rtl ? IconChevronRight : IconChevronLeft;
  const Next = t.rtl ? IconChevronLeft : IconChevronRight;
  return (
    <View
      accessibilityLabel={label}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[{ alignSelf: "stretch", alignItems: "center", gap: 12 }, style]}
      {...web({
        role: "group",
        "aria-roledescription": "book",
        onKeyDown: (e: { key: string; preventDefault: () => void }) => {
          const by = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
          if (by) step((e.key.startsWith("Arrow") ? by * sign : by) as 1 | -1);
          else if (e.key === "Home") goTo(plan.first);
          else if (e.key === "End") goTo(plan.last);
          else return;
          e.preventDefault();
        },
      })}
    >
      <Paged value={{ w, h }}>
        <GestureDetector gesture={gesture} touchAction="pan-y">
          {/* The finger is measured on a box that is not mirrored. */}
          <View style={{ alignSelf: "stretch" }} {...web({ tabIndex: 0 })}>
            <View
              style={{
                height: h + room * 2,
                alignItems: "center",
                overflow: two ? "visible" : "hidden",
                // The book is laid out from the left and mirrored as a whole.
                direction: "ltr",
                transform: [{ scaleX: sign }],
              }}
            >
              <Animated.View style={[{ width: stage, height: h, marginTop: room }, slide]}>
                {two && ground("left")}
                {ground("right")}
                {opened && view > 0 && leftNow !== 1 && flat(1, true, 0, false)}
                {opened &&
                  view < plan.last &&
                  rightNow !== end - 1 &&
                  flat(end - 1, false, 0, false)}
                {flat(leftNow, true, leftNow === 1 ? 1 : 3, settled)}
                {flat(rightNow, false, rightNow === end - 1 ? 1 : 3, settled)}
                {two && block("left")}
                {block("right")}
                {leaves.map((l, i) => {
                  const frontAt = plan.at(l.from)[1];
                  const backAt = two ? plan.at(l.to)[0] : null;
                  const kinds = [frontAt, backAt].map((k) => plan.sides[k ?? -1]?.kind);
                  const rigid = kinds.includes("cover");
                  return (
                    <Leaf
                      key={l.id}
                      leaf={l}
                      order={i}
                      count={leaves.length}
                      rigid={rigid}
                      w={rigid ? w + BOARD : w}
                      h={h}
                      left={two ? w : 0}
                      front={
                        <View style={{ marginTop: rigid ? -BOARD : 0 }}>
                          {content(frontAt, false, false)}
                        </View>
                      }
                      back={
                        <View style={{ marginTop: rigid && backAt !== null ? -BOARD : 0 }}>
                          {content(backAt, true, false)}
                        </View>
                      }
                      hands={hands}
                      onReady={ready}
                      onDone={landed}
                    />
                  );
                })}
                {tabs?.map((s, i) => {
                  const passed = viewOf(s.page) <= view && view < plan.last;
                  const shut = covers && (view === plan.first || view === plan.last);
                  if (shut) return null;
                  const tall = (h - 32) / tabs.length - 6;
                  const out = section === s ? 0 : passed ? 5 : -5;
                  return (
                    <Pressable
                      key={s.label}
                      accessibilityRole="button"
                      accessibilityLabel={s.label}
                      accessibilityState={{ selected: section === s }}
                      hitSlop={6}
                      onPress={() => goTo(viewOf(s.page))}
                      style={{
                        position: "absolute",
                        top: 16 + (i * (h - 32)) / tabs.length,
                        height: tall,
                        width: 36,
                        left: passed ? -32 + out : stage - 4 + out,
                        zIndex: -1,
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: 6,
                        backgroundColor: s.color ?? mix(coverColor, 0.82, "#000000"),
                      }}
                    >
                      <Text
                        numberOfLines={1}
                        allowFontScaling={false}
                        style={[
                          letters(t, { size: 11, weight: "700" }),
                          {
                            color: "#ffffff",
                            width: tall,
                            textAlign: "center",
                            transform: [{ scaleX: sign }, { rotate: passed ? "-90deg" : "90deg" }],
                          },
                        ]}
                      >
                        {s.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </Animated.View>
            </View>
          </View>
        </GestureDetector>
      </Paged>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, maxWidth: "100%" }}>
        <IconButton
          variant="outline"
          label="Page back"
          disabled={view <= plan.first}
          onPress={() => step(-1)}
        >
          <Back />
        </IconButton>
        {sections && !tabs && (
          <SelectField
            accessibilityLabel="Part of the book"
            style={{ width: 112 }}
            value={section?.label ?? ""}
            placeholder="Cover"
            onValueChange={(l) => {
              const s = sections.find((x) => x.label === l);
              if (s) goTo(viewOf(s.page));
            }}
            options={sections.map((s) => ({ value: s.label, label: s.label }))}
          />
        )}
        <Text
          aria-live="polite"
          style={[
            letters(t, { weight: "600", ink: "mutedForeground" }),
            { minWidth: 96, flexShrink: 1, textAlign: "center", fontVariant: ["tabular-nums"] },
          ]}
        >
          {words}
        </Text>
        <IconButton
          variant="outline"
          label="Page on"
          disabled={view >= plan.last}
          onPress={() => step(1)}
        >
          <Next />
        </IconButton>
      </View>
    </View>
  );
}

/** The colour of what is written on the cover. */
const Inked = React.createContext("#fff");

/** What is stamped on a cover: a title, a line under it, a picture. */
export function BookCover({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children?: React.ReactNode;
}) {
  const t = useTheme();
  const { w } = React.use(Paged);
  const color = React.use(Inked);
  return (
    <View style={{ flex: 1, gap: 16, padding: w * 0.09, paddingStart: w * 0.14 }}>
      <View style={{ flex: 1, minHeight: 0 }}>{children}</View>
      <View>
        <Text
          style={[
            letters(t, {
              font: "heading",
              size: Math.max(20, Math.min(34, w * 0.09)),
              weight: "800",
              lead: 1.05,
              track: -0.025,
            }),
            { color },
          ]}
        >
          {title}
        </Text>
        {note && (
          <Text style={[letters(t, { weight: "600" }), { color, opacity: 0.85, marginTop: 6 }]}>
            {note}
          </Text>
        )}
      </View>
    </View>
  );
}
/** A page with a heading, room at its edges and at the foot for its number. */
export function BookPage({
  title,
  note,
  children,
  style,
}: {
  title?: string;
  note?: string;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  return (
    <View style={[{ flex: 1, minHeight: 0, gap: 12, padding: 16, paddingBottom: 32 }, style]}>
      {title && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "baseline",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            style={[letters(t, { font: "heading", weight: "800" }), { flexShrink: 1 }]}
          >
            {title}
          </Text>
          {note && (
            <Text style={letters(t, { size: 12, weight: "600", ink: "mutedForeground" })}>
              {note}
            </Text>
          )}
        </View>
      )}
      {children}
    </View>
  );
}
/** Places on a page, as many as fit in columns and rows. Those without a child stay empty and are still drawn. */
export function BookSlots({
  columns = 2,
  rows = 2,
  ratio = 5 / 7,
  start = 1,
  children,
}: {
  columns?: number;
  rows?: number;
  /** Width of a place for a height of 1. */
  ratio?: number;
  /** The number of the first place. */
  start?: number;
  /** `null` for a place that is still empty. */
  children?: React.ReactNode;
}) {
  const t = useTheme();
  const page = React.use(Paged);
  const all = Array.isArray(children) ? (children.flat() as React.ReactNode[]) : [children];
  const one = Math.floor(
    Math.min(
      (page.w - 32 - (columns - 1) * 8) / columns,
      ((page.h - 92 - (rows - 1) * 8) / rows) * ratio,
    ),
  );
  return (
    <View
      style={{
        flex: 1,
        minHeight: 0,
        flexDirection: "row",
        flexWrap: "wrap",
        alignSelf: "center",
        width: columns * one + (columns - 1) * 8,
        alignContent: "space-evenly",
        columnGap: 8,
        rowGap: 8,
      }}
    >
      {Array.from({ length: columns * rows }, (_, i) => {
        const child = all[i];
        const there = child !== null && child !== undefined && child !== false;
        return (
          <View key={i} style={{ width: one, aspectRatio: ratio }}>
            {there ? (
              child
            ) : (
              <View
                accessible
                accessibilityLabel={`Empty place ${start + i}`}
                style={{
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: one * 0.06,
                  borderWidth: 2,
                  borderStyle: "dashed",
                  borderColor: t.colors.border,
                }}
              >
                <Text style={letters(t, { weight: "700", ink: "mutedForeground" })}>
                  {start + i}
                </Text>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}
