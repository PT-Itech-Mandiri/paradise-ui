import * as React from "react";
import {
  Linking,
  Platform,
  ScrollView,
  type StyleProp,
  Text,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native";
import {
  GestureDetector,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { drawAs, useKept } from "@/registry/paradise/lib/children";
import {
  IconChevronLeft,
  IconChevronRight,
  IconDownload,
  IconExternalLink,
  IconX,
  IconZoomIn,
  IconZoomOut,
} from "@/registry/paradise/lib/icons";
import { arrives, Shade, useShown } from "@/registry/paradise/lib/open";
import { Overlay } from "@/registry/paradise/lib/overlay";
import { Picture } from "@/registry/paradise/lib/picture";
import { letters, moves, useTheme, web } from "@/registry/paradise/lib/theme";
import { Button, type ButtonProps } from "@/registry/paradise/ui/button";
import { IconButton } from "@/registry/paradise/ui/icon-button";

export type MediaItem = {
  src: string;
  /** What is seen, read aloud. */
  alt: string;
  /** A picture unless said otherwise. */
  type?: "image" | "video";
  caption?: React.ReactNode;
  /** A still of a video. */
  poster?: string;
  /** A smaller picture for a grid. */
  thumb?: string;
  /** The name of the file when it is saved. */
  name?: string;
};

const MAX = 5;
type Seen = { src: string; s: number; x: number; y: number };
type Box = {
  open: boolean;
  setOpen: (open: boolean) => void;
  items: readonly MediaItem[];
  index: number;
  item: MediaItem | undefined;
  loop: boolean;
  go: (to: number) => void;
  view: Seen;
  /** `px` and `py` are from the middle of the stage: that point stays where it is. */
  zoom: (to: (s: number) => number, px?: number, py?: number) => void;
  pan: (dx: number, dy: number) => void;
  size: React.RefObject<{ width: number; height: number }>;
};
const Context = React.createContext<Box | null>(null);
function useBox() {
  const box = React.use(Context);
  if (!box) throw new Error("Lightbox parts belong inside <Lightbox>");
  return box;
}

/** One picture or video at a time over the page. The parts inside read the same list and place. */
export function Lightbox({
  items,
  index: given,
  defaultIndex = 0,
  onIndexChange,
  loop = false,
  open,
  defaultOpen = false,
  onOpenChange,
  children,
}: {
  items: readonly MediaItem[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** From the last on to the first. */
  loop?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}) {
  const [shown, setShown] = useKept(open, defaultOpen, onOpenChange);
  const [own, setOwn] = React.useState(defaultIndex);
  const last = Math.max(0, items.length - 1);
  const index = Math.min(Math.max(0, given ?? own), last);
  const item = items[index];
  const src = item?.src ?? "";
  const [kept, setView] = React.useState<Seen>({ src, s: 1, x: 0, y: 0 });
  // Another picture starts as a whole again.
  if (kept.src !== src) setView({ src, s: 1, x: 0, y: 0 });
  const view = kept.src === src ? kept : { src, s: 1, x: 0, y: 0 };
  const size = React.useRef({ width: 0, height: 0 });
  const bound = (v: Seen): Seen => {
    const x = (size.current.width * (v.s - 1)) / 2;
    const y = (size.current.height * (v.s - 1)) / 2;
    return { ...v, x: Math.min(x, Math.max(-x, v.x)), y: Math.min(y, Math.max(-y, v.y)) };
  };
  const zoom: Box["zoom"] = (to, px = 0, py = 0) =>
    setView((v) => {
      const s = Math.min(MAX, Math.max(1, to(v.s)));
      const k = s / v.s;
      return bound({ ...v, s, x: px - (px - v.x) * k, y: py - (py - v.y) * k });
    });
  const pan = (dx: number, dy: number) => setView((v) => bound({ ...v, x: v.x + dx, y: v.y + dy }));
  const go = (to: number) => {
    const n = items.length;
    if (!n) return;
    const next = loop ? ((to % n) + n) % n : Math.min(Math.max(0, to), n - 1);
    if (next === index) return;
    setOwn(next);
    onIndexChange?.(next);
  };
  const setOpen = (next: boolean) => {
    if (!next) setView({ src, s: 1, x: 0, y: 0 });
    setShown(next);
  };
  return (
    <Context value={{ open: shown, setOpen, items, index, item, loop, go, view, zoom, pan, size }}>
      {children}
    </Context>
  );
}

/** Opens the box at one of the items. */
export function LightboxTrigger({
  index = 0,
  render,
  onPress,
  children,
  ...props
}: Omit<ButtonProps, "onPress" | "children"> & {
  index?: number;
  /** Draws that instead of a button, with the press of the trigger. */
  render?: React.ReactElement;
  onPress?: () => void;
  children?: React.ReactNode;
}) {
  const box = useBox();
  return drawAs(render, <Button {...props} />, {
    children,
    "aria-haspopup": "dialog",
    onPress: () => {
      onPress?.();
      box.go(index);
      box.setOpen(true);
    },
  });
}

/** The whole screen of it. Without children: the bar, the stage and the caption. */
export function LightboxContent({
  label = "Media viewer",
  style,
  children,
}: {
  label?: string;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}) {
  const t = useTheme();
  const box = useBox();
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const title = React.useId();
  const { shown, here } = useShown(box.open, t);
  const close = () => box.setOpen(false);
  const room = window.width >= 640 ? 24 : 8;
  const keys = (e: {
    key: string;
    altKey?: boolean;
    ctrlKey?: boolean;
    metaKey?: boolean;
    target?: { tagName?: string };
    preventDefault: () => void;
  }) => {
    // A video answers its own keys.
    if (e.target?.tagName === "VIDEO" || e.altKey || e.ctrlKey || e.metaKey) return;
    const zoomed = box.view.s > 1;
    const back = t.rtl ? 1 : -1;
    const act: Record<string, () => void> = {
      ArrowLeft: () => (zoomed ? box.pan(60, 0) : box.go(box.index + back)),
      ArrowRight: () => (zoomed ? box.pan(-60, 0) : box.go(box.index - back)),
      ArrowUp: () => box.pan(0, 60),
      ArrowDown: () => box.pan(0, -60),
      Home: () => box.go(0),
      End: () => box.go(box.items.length - 1),
      "+": () => box.zoom((s) => s * 1.5),
      "=": () => box.zoom((s) => s * 1.5),
      "-": () => box.zoom((s) => s / 1.5),
      "0": () => box.zoom(() => 1),
      Escape: close,
    };
    const run = act[e.key];
    if (!run) return;
    e.preventDefault();
    run();
  };
  return (
    <Overlay shown={shown} onClose={close} title={title}>
      <Shade here={here} onPress={close} />
      <View
        pointerEvents="box-none"
        style={{
          flex: 1,
          paddingTop: insets.top + room,
          paddingBottom: insets.bottom + room,
          paddingHorizontal: room,
        }}
      >
        <Animated.View
          accessibilityLabel={label}
          style={[
            {
              flex: 1,
              overflow: "hidden",
              borderRadius: t.radius.pop,
              borderWidth: t.line.pop,
              borderColor: t.colors.edge,
              backgroundColor: t.colors.popover,
              boxShadow: t.shadow.pop,
            },
            moves(t, ["opacity", "transform"], t.time.pop),
            arrives(t, here),
            style,
          ]}
          {...web({ onKeyDown: keys })}
        >
          <Text nativeID={title} style={{ position: "absolute", opacity: 0, height: 0 }}>
            {label}
          </Text>
          {children ?? (
            <>
              <LightboxBar />
              <LightboxStage />
              <LightboxCaption />
            </>
          )}
        </Animated.View>
      </View>
    </Overlay>
  );
}

/** Keeps the file: the browser saves it, a phone opens it where it can be saved. */
function download(item: MediaItem) {
  if (Platform.OS !== "web") return void Linking.openURL(item.src);
  const page = (globalThis as unknown as { document: Document }).document;
  const a = page.createElement("a");
  a.href = item.src;
  a.download = item.name ?? "";
  a.click();
}

/** Where in the list one is, zoom, save and close. */
export function LightboxBar({
  closeLabel = "Close",
  style,
  children,
}: {
  closeLabel?: string;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}) {
  const t = useTheme();
  const { item, index, items, view, zoom, setOpen } = useBox();
  const picture = item && item.type !== "video";
  // A phone cannot hand a drawing written into the address to anything else.
  const saves = item && (Platform.OS === "web" || !item.src.startsWith("data:"));
  return (
    <View
      style={[
        { flexDirection: "row", alignItems: "center", gap: 2, padding: 4, paddingStart: 16 },
        style,
      ]}
    >
      <Text
        aria-live="polite"
        numberOfLines={1}
        style={[
          letters(t, { size: t.size.fsSmall, ink: "mutedForeground" }),
          { flex: 1, fontVariant: ["tabular-nums"] },
        ]}
      >
        {items.length ? `${index + 1} of ${items.length}` : "Nothing to show"}
      </Text>
      {children}
      {picture && (
        <>
          <IconButton label="Zoom out" disabled={view.s <= 1} onPress={() => zoom((s) => s / 1.5)}>
            <IconZoomOut />
          </IconButton>
          <IconButton label="Zoom in" disabled={view.s >= MAX} onPress={() => zoom((s) => s * 1.5)}>
            <IconZoomIn />
          </IconButton>
        </>
      )}
      {saves && (
        <IconButton label="Download" onPress={() => download(item)}>
          <IconDownload />
        </IconButton>
      )}
      <IconButton label={closeLabel} onPress={() => setOpen(false)}>
        <IconX />
      </IconButton>
    </View>
  );
}

/** A browser has a player of its own. A phone shows the still and opens the video in the player of the phone. */
function Video({ item }: { item: MediaItem }) {
  const t = useTheme();
  if (Platform.OS === "web")
    return React.createElement("video", {
      src: item.src,
      poster: item.poster,
      "aria-label": item.alt,
      controls: true,
      playsInline: true,
      preload: "metadata",
      style: { width: "100%", height: "100%", objectFit: "contain" },
    });
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 12 }}>
      {item.poster && (
        <View style={{ position: "absolute", inset: 0 }}>
          <Picture src={item.poster} alt={item.alt} fit="contain" />
        </View>
      )}
      <Button
        variant="outline"
        accessibilityLabel={`Play ${item.alt}`}
        onPress={() => void Linking.openURL(item.src)}
        style={{ backgroundColor: t.colors.popover }}
      >
        <IconExternalLink />
        Play
      </Button>
    </View>
  );
}

/** The picture or video. Wheel, pinch and a double tap zoom, a drag pans, and a swipe goes on. */
export function LightboxStage({ style }: { style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const { item, index, items, loop, go, view, zoom, pan, size } = useBox();
  const video = item?.type === "video";
  const node = React.useRef<React.ComponentRef<typeof View>>(null);
  const fingers = React.useRef(1);
  const act = React.useRef({ view, zoom });
  act.current = { view, zoom };
  const [held, setHeld] = React.useState(false);
  const from = (x: number, y: number) =>
    [x - size.current.width / 2, y - size.current.height / 2] as const;
  const drag = usePanGesture({
    testID: "lightbox-drag",
    enabled: !video,
    runOnJS: true,
    minDistance: 6,
    onActivate: () => {
      fingers.current = 1;
      setHeld(true);
    },
    onUpdate: (e) => {
      fingers.current = Math.max(fingers.current, e.numberOfPointers);
      if (act.current.view.s > 1) pan(e.changeX, e.changeY);
    },
    onDeactivate: (e) => {
      // Two fingers zoom, they never turn the page.
      if (e.canceled || act.current.view.s > 1 || fingers.current > 1) return;
      const dx = e.translationX;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.translationY))
        go(index - Math.sign(dx) * (t.rtl ? -1 : 1));
    },
    onFinalize: () => setHeld(false),
  });
  const pinch = usePinchGesture({
    enabled: !video,
    runOnJS: true,
    onActivate: () => {
      fingers.current = 2;
    },
    onUpdate: (e) => zoom((s) => s * e.scaleChange, ...from(e.focalX, e.focalY)),
  });
  const twice = useTapGesture({
    enabled: !video,
    runOnJS: true,
    numberOfTaps: 2,
    onActivate: (e) => zoom((s) => (s > 1 ? 1 : 2.5), ...from(e.x, e.y)),
  });
  const all = useSimultaneousGestures(drag, pinch, twice);
  React.useEffect(() => {
    if (Platform.OS !== "web" || video) return;
    const el = node.current as unknown as HTMLElement | null;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const to = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002));
      const r = el.getBoundingClientRect();
      act.current.zoom(
        (s) => s * to,
        e.clientX - r.left - r.width / 2,
        e.clientY - r.top - r.height / 2,
      );
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [video, item?.src]);
  const end = (by: number) => !loop && (by < 0 ? index <= 0 : index >= items.length - 1);
  const picture = (
    <View
      ref={node}
      collapsable={false}
      testID="lightbox-zoom"
      onLayout={(e) => (size.current = e.nativeEvent.layout)}
      {...web({ dataSet: { zoom: view.s } })}
      style={[
        { position: "absolute", inset: 0 },
        web({ userSelect: "none", cursor: view.s > 1 ? (held ? "grabbing" : "grab") : "auto" }),
      ]}
    >
      {item &&
        (video ? (
          <Video key={item.src} item={item} />
        ) : (
          <Animated.View
            key={item.src}
            style={[
              { flex: 1 },
              !held && moves(t, ["transform"]),
              {
                transform: [{ translateX: view.x }, { translateY: view.y }, { scale: view.s }],
              },
            ]}
          >
            <Picture src={item.src} alt={item.alt} fit="contain" />
          </Animated.View>
        ))}
    </View>
  );
  return (
    <View
      style={[
        { flex: 1, minHeight: 0, overflow: "hidden", backgroundColor: t.colors.muted },
        style,
      ]}
    >
      <GestureDetector gesture={all} touchAction={video ? "auto" : "none"}>
        {picture}
      </GestureDetector>
      {items.length > 1 &&
        ([-1, 1] as const).map((by) => {
          const Icon = by < 0 !== t.rtl ? IconChevronLeft : IconChevronRight;
          return (
            <View
              key={by}
              pointerEvents="box-none"
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                justifyContent: "center",
                ...(by < 0 ? { start: 8 } : { end: 8 }),
              }}
            >
              <IconButton
                label={by < 0 ? "Previous" : "Next"}
                variant="outline"
                disabled={end(by)}
                onPress={() => go(index + by)}
              >
                <Icon />
              </IconButton>
            </View>
          );
        })}
    </View>
  );
}

export function LightboxCaption({
  style,
  children,
}: {
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}) {
  const t = useTheme();
  const { item } = useBox();
  const words = children ?? item?.caption;
  if (!words) return null;
  return (
    <ScrollView
      style={[{ flexGrow: 0, maxHeight: 112 }, style]}
      contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12 }}
    >
      {typeof words === "string" || typeof words === "number" ? (
        <Text
          style={[
            letters(t, { size: t.size.fsControl, ink: "mutedForeground" }),
            { textAlign: "center" },
          ]}
        >
          {words}
        </Text>
      ) : (
        words
      )}
    </ScrollView>
  );
}
