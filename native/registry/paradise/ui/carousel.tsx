import * as React from "react";
import { AppState, ScrollView, type StyleProp, Text, View, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import {
  IconChevronLeft,
  IconChevronRight,
  IconPlayerPause,
  IconPlayerPlay,
} from "@/registry/paradise/lib/icons";
import { Picture } from "@/registry/paradise/lib/picture";
import { Press } from "@/registry/paradise/lib/press";
import { OUT } from "@/registry/paradise/lib/spring";
import { letters, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
import { Button, type ButtonProps } from "@/registry/paradise/ui/button";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { pageList } from "@/registry/paradise/ui/pagination";

type State = {
  index: number;
  count: number;
  loop: boolean;
  autoplay: number;
  stopped: boolean;
  setStopped: (stopped: boolean) => void;
  setHeld: (held: boolean) => void;
  go: (to: number) => void;
  setCount: (count: number) => void;
};
const Context = React.createContext<State | null>(null);
function useCarousel() {
  const state = React.use(Context);
  if (!state) throw new Error("Carousel parts belong inside <Carousel>");
  return state;
}
const GAP = 12;

/**
 * Slides side by side that snap into place: swipe or drag, press the buttons or use the arrow keys. It only moves by itself
 * when `autoplay` says so, and waits under the mouse, with the focus inside, and for a reader who wants less movement.
 */
export function Carousel({
  label,
  index: given,
  defaultIndex = 0,
  onIndexChange,
  loop = false,
  autoplay = 0,
  style,
  children,
}: {
  label: string;
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** From the last on to the first. */
  loop?: boolean;
  /** Milliseconds on each slide. 0 stays still. */
  autoplay?: number;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}) {
  const t = useTheme();
  const [own, setOwn] = React.useState(defaultIndex);
  const [count, setCount] = React.useState(0);
  const [over, setOver] = React.useState(false);
  const [within, setWithin] = React.useState(false);
  const [held, setHeld] = React.useState(false);
  const [away, setAway] = React.useState(false);
  const [stopped, setStopped] = React.useState(false);
  const index = Math.min(Math.max(0, given ?? own), Math.max(0, count - 1));
  const go = (to: number) => {
    if (!count) return;
    const next = loop ? ((to % count) + count) % count : Math.min(Math.max(0, to), count - 1);
    if (next === index) return;
    setOwn(next);
    onIndexChange?.(next);
  };
  React.useEffect(() => {
    const watch = AppState.addEventListener("change", (s) => setAway(s !== "active"));
    return () => watch.remove();
  }, []);
  const runs =
    autoplay > 0 && count > 1 && !over && !within && !held && !away && !stopped && !t.still;
  const next = React.useRef(() => {});
  next.current = () => {
    if ((globalThis as { document?: { hidden?: boolean } }).document?.hidden) return;
    go(index === count - 1 ? 0 : index + 1);
  };
  React.useEffect(() => {
    if (!runs) return;
    const timer = setTimeout(() => next.current(), autoplay);
    return () => clearTimeout(timer);
  }, [runs, autoplay, index]);
  return (
    <Context value={{ index, count, loop, autoplay, stopped, setStopped, setHeld, go, setCount }}>
      <View
        accessibilityLabel={label}
        style={[{ alignSelf: "stretch", minWidth: 0, gap: 12 }, style]}
        {...web({
          role: "region",
          "aria-roledescription": "carousel",
          onPointerEnter: (e: { nativeEvent: { pointerType?: string }; pointerType?: string }) =>
            (e.pointerType ?? e.nativeEvent?.pointerType) !== "touch" && setOver(true),
          onPointerLeave: () => setOver(false),
          onFocus: () => setWithin(true),
          onBlur: (e: {
            currentTarget: { contains?: (n: unknown) => boolean };
            relatedTarget: unknown;
          }) => !e.currentTarget.contains?.(e.relatedTarget) && setWithin(false),
          onKeyDown: (e: {
            key: string;
            defaultPrevented: boolean;
            preventDefault: () => void;
          }) => {
            const back = t.rtl ? 1 : -1;
            const to = {
              ArrowLeft: index + back,
              ArrowRight: index - back,
              Home: 0,
              End: count - 1,
            }[e.key];
            if (e.defaultPrevented || to === undefined) return;
            e.preventDefault();
            go(to);
          },
        })}
      >
        {children}
      </View>
    </Context>
  );
}

type SlideProps = {
  /** Part of the box it fills. Less than 1 shows several. */
  size?: number;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
};
/** The box that slides. Its children are `CarouselSlide`s. */
export function CarouselViewport({
  style,
  children,
}: {
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}) {
  const t = useTheme();
  const { index, count, autoplay, stopped, setCount, setHeld, go } = useCarousel();
  const [wide, setWide] = React.useState(0);
  const slides = React.Children.toArray(children).filter(
    React.isValidElement,
  ) as React.ReactElement<SlideProps>[];
  // Where each stop lies. With several slides in view the last ones share a place, and that is one stop.
  const widths = slides.map((s) => {
    const part = s.props.size ?? 1;
    return wide * part - GAP * (1 - part);
  });
  const end = Math.max(0, widths.reduce((sum, w) => sum + w + GAP, -GAP) - wide);
  const starts = widths.map((_, i) => widths.slice(0, i).reduce((sum, w) => sum + w + GAP, 0));
  const places = wide
    ? [...new Set(starts.map((s) => Math.round(Math.min(s, end))))]
    : slides.map((_, i) => i);
  React.useEffect(() => setCount(places.length), [places.length, setCount]);
  const place = wide ? (places[index] ?? 0) : 0;
  const sign = t.rtl ? -1 : 1;
  const x = useSharedValue(0);
  const from = useSharedValue(0);
  const measured = React.useRef(0);
  React.useEffect(() => {
    const to = -place * sign;
    // A new width is taken at once, a new slide is gone to.
    if (t.still || measured.current !== wide) x.set(to);
    else x.set(withTiming(to, { duration: 300, easing: OUT }));
    measured.current = wide;
  }, [place, sign, wide, t.still, x]);
  const settle = (pulled: number, at: number) => {
    setHeld(false);
    let to = 0;
    places.forEach((p, i) => {
      if (Math.abs(p - at) < Math.abs((places[to] ?? 0) - at)) to = i;
    });
    // A short pull is enough to go one on.
    if (to === index && Math.abs(pulled) > 40)
      to = Math.min(Math.max(0, index - Math.sign(pulled)), places.length - 1);
    const back = -(places[to] ?? 0) * sign;
    x.set(t.still ? back : withTiming(back, { duration: 300, easing: OUT }));
    if (to !== index) go(to);
  };
  const pan = usePanGesture({
    testID: "carousel",
    enabled: count > 1,
    runOnJS: true,
    activeOffsetX: [-10, 10],
    failOffsetY: [-14, 14],
    onActivate: () => {
      setHeld(true);
      from.set(x.get());
    },
    onUpdate: (e) => x.set(from.get() + e.translationX),
    onDeactivate: (e) => {
      const pulled = e.canceled ? 0 : e.translationX * sign;
      settle(pulled, -x.get() * sign);
    },
  });
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <View
        onLayout={(e) => setWide(e.nativeEvent.layout.width)}
        aria-live={autoplay && !stopped ? "off" : "polite"}
        style={[{ overflow: "hidden", borderRadius: t.radius.box }, style]}
        {...web({ tabIndex: 0 })}
      >
        <Animated.View style={[{ flexDirection: "row", gap: GAP }, move]}>
          {slides.map((slide, i) => {
            const start = starts[i]!;
            const seen = !wide || (start < place + wide - 1 && start + widths[i]! > place + 1);
            return (
              <View
                key={slide.key}
                style={{ width: wide ? widths[i] : "100%", flexShrink: 0 }}
                aria-hidden={!seen}
                accessibilityElementsHidden={!seen}
                importantForAccessibility={seen ? "auto" : "no-hide-descendants"}
              >
                {slide}
              </View>
            );
          })}
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

/** One slide. It fills the box; give it `size={0.5}` or less to show several. */
export function CarouselSlide({ accessibilityLabel, style, children }: SlideProps) {
  return (
    <View
      accessibilityLabel={accessibilityLabel}
      style={style}
      {...web({ role: "group", "aria-roledescription": "slide" })}
    >
      {children}
    </View>
  );
}

function Arrow({ by, label, ...props }: ButtonProps & { by: -1 | 1; label: string }) {
  const { index, count, loop, go } = useCarousel();
  const t = useTheme();
  const Icon = by < 0 !== t.rtl ? IconChevronLeft : IconChevronRight;
  return (
    <IconButton
      label={label}
      variant="outline"
      disabled={count < 2 || (!loop && (by < 0 ? index <= 0 : index >= count - 1))}
      onPress={() => go(index + by)}
      {...props}
    >
      <Icon />
    </IconButton>
  );
}
export function CarouselPrevious(props: ButtonProps) {
  return <Arrow by={-1} label="Previous slide" {...props} />;
}
export function CarouselNext(props: ButtonProps) {
  return <Arrow by={1} label="Next slide" {...props} />;
}

/** Stops and starts what moves by itself. Nothing without `autoplay`. */
export function CarouselPlay(props: ButtonProps) {
  const { autoplay, stopped, setStopped } = useCarousel();
  if (!autoplay) return null;
  return (
    <IconButton
      label={stopped ? "Start the slides" : "Stop the slides"}
      onPress={() => setStopped(!stopped)}
      {...props}
    >
      {stopped ? <IconPlayerPlay /> : <IconPlayerPause />}
    </IconButton>
  );
}

/** The numbers of the slides. */
export function CarouselPages({ style }: { style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const { index, count, go } = useCarousel();
  if (count < 2) return null;
  return (
    <View
      role="navigation"
      accessibilityLabel="Slides"
      style={[
        {
          flex: 1,
          minWidth: 0,
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
        },
        style,
      ]}
    >
      {pageList(index + 1, count, 5).map((p) =>
        typeof p === "number" ? (
          <Button
            key={p}
            size="sm"
            variant={p === index + 1 ? "secondary" : "ghost"}
            accessibilityLabel={`Slide ${p}`}
            accessibilityState={{ selected: p === index + 1 }}
            {...web({ "aria-current": p === index + 1 ? "true" : undefined })}
            onPress={() => go(p - 1)}
            style={{ minWidth: t.size.hSm, paddingHorizontal: 6 }}
          >
            {p}
          </Button>
        ) : (
          <Text
            key={p}
            aria-hidden
            style={[
              letters(t, { ink: "mutedForeground" }),
              { width: t.size.hSm, textAlign: "center" },
            ]}
          >
            …
          </Text>
        ),
      )}
    </View>
  );
}

/** Small pictures of the slides, in the order of the slides. */
export function CarouselThumbnails({
  items,
  style,
}: {
  items: readonly { src: string; alt: string; thumb?: string; poster?: string }[];
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { index, go } = useCarousel();
  const row = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const wide = React.useRef(0);
  const at = React.useRef<number[]>([]);
  const size = Math.max(TOUCH, 56);
  React.useEffect(() => {
    // Only the row scrolls, never the page.
    const x = at.current[index];
    if (x !== undefined)
      row.current?.scrollTo?.({ x: x - (wide.current - size) / 2, animated: !t.still });
  }, [index, size, t.still]);
  return (
    <ScrollView
      ref={row}
      horizontal
      onLayout={(e) => (wide.current = e.nativeEvent.layout.width)}
      style={[{ flexGrow: 0 }, style]}
      contentContainerStyle={{ gap: 8, padding: 4 }}
    >
      {items.map((item, i) => {
        const on = i === index;
        return (
          <View
            // oxlint-disable-next-line react/no-array-index-key
            key={i}
            onLayout={(e) => (at.current[i] = e.nativeEvent.layout.x)}
          >
            <Press
              accessibilityRole="button"
              accessibilityLabel={`Show ${item.alt}`}
              accessibilityState={{ selected: on }}
              {...web({ "aria-current": on ? "true" : undefined })}
              height={size}
              haptic="tick"
              onPress={() => go(i)}
              style={{
                width: size,
                height: size,
                overflow: "hidden",
                borderRadius: t.radius.control,
                borderWidth: 2,
                borderColor: on ? t.colors.primary : t.colors.edge,
                backgroundColor: t.colors.muted,
                opacity: on ? 1 : 0.6,
              }}
            >
              <Picture src={item.thumb ?? item.poster ?? item.src} />
            </Press>
          </View>
        );
      })}
    </ScrollView>
  );
}
