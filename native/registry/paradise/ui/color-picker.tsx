import * as React from "react";
import { type StyleProp, View, type ViewProps, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { feel } from "@/registry/paradise/lib/feel";
import { IconCheck } from "@/registry/paradise/lib/icons";
import { Press } from "@/registry/paradise/lib/press";
import { letters, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
import { Input } from "@/registry/paradise/ui/input";
import { Slider } from "@/registry/paradise/ui/slider";

/** Hue 0 to 359, saturation and brightness 0 to 1. */
export type Hsv = { h: number; s: number; v: number };

/** `#abc`, `AABBCC` and the like as `#aabbcc`, or null for what is not a colour. */
export function normalHex(text: string): string | null {
  const raw = text.trim().replace(/^#/, "").toLowerCase();
  if (!/^(?:[\da-f]{3}|[\da-f]{6})$/.test(raw)) return null;
  return `#${raw.length === 3 ? raw.replace(/./g, "$&$&") : raw}`;
}
export function hsvToHex({ h, s, v }: Hsv): string {
  const part = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))))
      .toString(16)
      .padStart(2, "0");
  };
  return `#${part(5)}${part(3)}${part(1)}`;
}
export function hexToHsv(hex: string): Hsv {
  const n = Number.parseInt((normalHex(hex) ?? "#000000").slice(1), 16);
  const [r, g, b] = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  const v = Math.max(r, g, b);
  const d = v - Math.min(r, g, b);
  const h = !d ? 0 : v === r ? (g - b) / d : v === g ? (b - r) / d + 2 : (r - g) / d + 4;
  // Not rounded: a whole degree would change some colours on the way back.
  return { h: (h * 60 + 360) % 360, s: v ? d / v : 0, v };
}
const within = (n: number, high: number) => Math.min(high, Math.max(0, n));

type State = { hex: string; hsv: Hsv; set: (next: Partial<Hsv> | string) => void; off: boolean };
const Context = React.createContext<State | null>(null);
function usePicker() {
  const state = React.use(Context);
  if (!state) throw new Error("The parts of a colour picker need a ColorPicker above them");
  return state;
}
export type Swatch = { value: string; label: string };

/**
 * One colour, as `#rrggbb`. Without children it shows the area, the brightness, the field and, when there are some, the
 * swatches; with children only those you put in.
 */
export function ColorPicker({
  value,
  defaultValue = "#3366cc",
  onValueChange,
  swatches,
  label = "Colour",
  disabled = false,
  children,
  style,
  ...props
}: Omit<ViewProps, "children"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  swatches?: readonly Swatch[];
  label?: string;
  disabled?: boolean;
  children?: React.ReactNode;
}) {
  const [own, setOwn] = React.useState(() => hexToHsv(defaultValue));
  const hex = value === undefined ? hsvToHex(own) : (normalHex(value) ?? "#000000");
  // Grey and black have no hue of their own. The one that was chosen is kept while the colour stays the same.
  const hsv = hsvToHex(own) === hex ? own : hexToHsv(hex);
  const set = (next: Partial<Hsv> | string) => {
    if (disabled) return;
    const to = typeof next === "string" ? hexToHsv(next) : { ...hsv, ...next };
    setOwn(to);
    if (hsvToHex(to) !== hex) onValueChange?.(hsvToHex(to));
  };
  return (
    <Context value={{ hex, hsv, set, off: disabled }}>
      <View
        accessibilityLabel={label}
        {...web({ role: "group" })}
        style={[
          { width: "100%", maxWidth: 288, minWidth: 0, gap: 12 },
          disabled && { opacity: 0.5 },
          style,
        ]}
        {...props}
      >
        {children ?? (
          <>
            <ColorArea />
            <ColorBrightness />
            <ColorHex />
            {swatches && <ColorSwatches swatches={swatches} />}
          </>
        )}
      </View>
    </Context>
  );
}
/** A point under the finger, from 0 to 1 both ways. The finger takes it along, also outside. */
function useFinger(off: boolean, to: (x: number, y: number) => void) {
  const box = React.useRef({ width: 0, height: 0 });
  const at = (e: { x: number; y: number }) => {
    const { width, height } = box.current;
    if (width && height) to(within(e.x / width, 1), within(e.y / height, 1));
  };
  const pan = usePanGesture({
    runOnJS: true,
    enabled: !off,
    minDistance: 0,
    onBegin: at,
    onUpdate: at,
  });
  return {
    pan,
    onLayout: (e: { nativeEvent: { layout: { width: number; height: number } } }) => {
      box.current = e.nativeEvent.layout;
    },
  };
}
/** Any colour of the rainbow is written out here: it is what is being chosen, not a colour of the theme. */
const HUES = ["#f00", "#ff0", "#0f0", "#0ff", "#00f", "#f0f", "#f00"];
const AREA = 160;
/** Hue goes across, saturation up. Left and right change the hue, up and down the saturation; with shift in steps of ten. */
export function ColorArea({
  label = "Hue and saturation",
  style,
}: {
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { hex, hsv, set, off } = usePicker();
  const id = React.useId().replace(/\W/g, "");
  const finger = useFinger(off, (x, y) => set({ h: Math.round(x * 359), s: 1 - y }));
  const h = Math.round(hsv.h);
  const s = Math.round(hsv.s * 100);
  const keys = (e: { key: string; shiftKey?: boolean; preventDefault: () => void }) => {
    const step = e.shiftKey ? 10 : 1;
    const to: Partial<Record<string, Partial<Hsv>>> = {
      ArrowLeft: { h: within(h - step, 359) },
      ArrowRight: { h: within(h + step, 359) },
      ArrowUp: { s: within(s + step, 100) / 100 },
      ArrowDown: { s: within(s - step, 100) / 100 },
      PageUp: { s: within(s + 10, 100) / 100 },
      PageDown: { s: within(s - 10, 100) / 100 },
      Home: { h: 0 },
      End: { h: 359 },
    };
    const next = to[e.key];
    if (!next) return;
    e.preventDefault();
    set(next);
  };
  const said = `Hue ${h} degrees, saturation ${s} percent, ${hex}`;
  return (
    <GestureDetector gesture={finger.pan} touchAction="none">
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: 359, now: h, text: said }}
        accessibilityState={{ disabled: off }}
        aria-disabled={off || undefined}
        accessibilityActions={[
          { name: "increment", label: "Next hue" },
          { name: "decrement", label: "Hue before" },
          { name: "more", label: "More saturation" },
          { name: "less", label: "Less saturation" },
        ]}
        onAccessibilityAction={(e) => {
          const name = e.nativeEvent.actionName;
          if (name === "increment") set({ h: within(h + 10, 359) });
          else if (name === "decrement") set({ h: within(h - 10, 359) });
          else if (name === "more") set({ s: within(s + 10, 100) / 100 });
          else if (name === "less") set({ s: within(s - 10, 100) / 100 });
        }}
        onLayout={finger.onLayout}
        {...web({
          role: "slider",
          tabIndex: off ? -1 : 0,
          onKeyDown: keys,
          "aria-roledescription": "two way slider",
        })}
        style={[
          {
            width: "100%",
            height: AREA,
            borderRadius: t.radius.field,
            borderWidth: 1,
            borderColor: t.colors.edge,
            // A hue runs the same way in every language.
            direction: "ltr",
          },
          web({
            outlineColor: t.colors.ring,
            outlineOffset: 2,
            cursor: off ? "not-allowed" : "crosshair",
            userSelect: "none",
          }) as ViewStyle,
          style,
        ]}
      >
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            borderRadius: Math.max(0, t.radius.field - 1),
          }}
        >
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id={`${id}h`} x1="0" y1="0" x2="1" y2="0">
                {HUES.map((c, i) => (
                  <Stop key={i} offset={i / 6} stopColor={c} />
                ))}
              </LinearGradient>
              <LinearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
                <Stop offset={0} stopColor="#ffffff" stopOpacity={0} />
                <Stop offset={1} stopColor="#ffffff" stopOpacity={1} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill={`url(#${id}h)`} />
            <Rect width="100%" height="100%" fill={`url(#${id}s)`} />
          </Svg>
        </View>
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: `${(hsv.h / 359) * 100}%`,
            top: `${(1 - hsv.s) * 100}%`,
            width: 20,
            height: 20,
            marginLeft: -10,
            marginTop: -10,
            borderRadius: 10,
            borderWidth: 2,
            borderColor: t.colors.card,
            backgroundColor: hex,
            boxShadow: [t.shadow.knob, `0px 0px 0px 1px ${t.colors.foreground}`]
              .filter(Boolean)
              .join(", "),
          }}
        />
      </View>
    </GestureDetector>
  );
}
export function ColorBrightness({
  label = "Brightness",
  style,
}: {
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { hsv, set, off } = usePicker();
  return (
    <Slider
      label={label}
      style={style}
      disabled={off}
      value={Math.round(hsv.v * 100)}
      onValueChange={(v) => set({ v: v / 100 })}
    />
  );
}
/** The colour as text. It takes three or six digits; escape puts back what was there. */
export function ColorHex({
  label = "Hex colour",
  style,
}: {
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { hex, set, off } = usePicker();
  // What is typed counts for the colour it was typed over. Another one from elsewhere takes its place.
  const [draft, setDraft] = React.useState<{ text: string; over: string; wrong: boolean } | null>(
    null,
  );
  const typed = draft?.over === hex ? draft : null;
  const done = () => {
    if (!typed) return;
    const next = normalHex(typed.text);
    if (!next) return setDraft({ ...typed, wrong: true });
    set(next);
    setDraft(null);
  };
  const size = Math.max(t.size.hMd, TOUCH);
  return (
    <View style={[{ flexDirection: "row", alignItems: "center", gap: 8, minWidth: 0 }, style]}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: t.radius.field,
          borderWidth: 1,
          borderColor: t.colors.edge,
          backgroundColor: hex,
        }}
      />
      <Input
        accessibilityLabel={label}
        invalid={typed?.wrong}
        spellCheck={false}
        autoCorrect={false}
        autoCapitalize="none"
        autoComplete="off"
        maxLength={7}
        disabled={off}
        style={{ flex: 1, minWidth: 0 }}
        textStyle={{ fontFamily: letters(t, { font: "mono" }).fontFamily }}
        value={typed?.text ?? hex}
        onChangeText={(text) => {
          // Six digits are a whole colour. Three may be the start of six, so they wait for enter.
          const whole = /^#?[\da-f]{6}$/i.test(text.trim()) ? normalHex(text) : null;
          if (whole) set(whole);
          setDraft({ text, over: whole ?? hex, wrong: false });
        }}
        onBlur={done}
        onSubmitEditing={done}
        onKeyPress={(e) => {
          if (e.nativeEvent.key === "Escape" && typed) {
            e.preventDefault();
            e.stopPropagation();
            setDraft(null);
          }
        }}
      />
    </View>
  );
}
/** Black or white, whichever is read on that colour. */
const on = (hex: string) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return (n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 150 ? "#000" : "#fff";
};
/** Ready colours, one of them chosen. The arrows go between them. */
export function ColorSwatches({
  swatches,
  label = "Swatches",
  style,
}: {
  swatches: readonly Swatch[];
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { hex, set, off } = usePicker();
  const list = swatches.map((s) => ({ ...s, colour: normalHex(s.value) ?? "#000000" }));
  const at = list.findIndex((s) => s.colour === hex);
  const dots = React.useRef<({ focus?: () => void } | null)[]>([]);
  const choose = (colour: string) => {
    if (colour !== hex) feel("tick");
    set(colour);
  };
  const keys = (e: { key: string; preventDefault: () => void }) => {
    const way = t.rtl ? -1 : 1;
    const by = { ArrowLeft: -way, ArrowRight: way, ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (by === undefined || off || !list.length) return;
    e.preventDefault();
    const next = (Math.max(at, 0) + by + list.length) % list.length;
    choose(list[next]!.colour);
    dots.current[next]?.focus?.();
  };
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      {...web({ onKeyDown: keys })}
      style={[{ flexDirection: "row", flexWrap: "wrap" }, style]}
    >
      {list.map((swatch, i) => (
        <Press
          key={swatch.value}
          {...({
            ref: (el: { focus?: () => void } | null) => {
              dots.current[i] = el;
            },
          } as object)}
          accessibilityRole="radio"
          accessibilityLabel={swatch.label}
          aria-checked={i === at}
          disabled={off}
          haptic={null}
          {...web({ tabIndex: i === Math.max(at, 0) ? 0 : -1 })}
          onPress={() => choose(swatch.colour)}
          style={{
            width: TOUCH,
            height: TOUCH,
            borderRadius: TOUCH / 2,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: t.colors.edge,
              backgroundColor: swatch.colour,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {i === at && <IconCheck color={on(swatch.colour)} size={16} strokeWidth={3} />}
          </View>
        </Press>
      ))}
    </View>
  );
}
