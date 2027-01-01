import * as React from "react";
import {
  AccessibilityInfo,
  Appearance,
  I18nManager,
  Platform,
  type TextStyle,
  useColorScheme,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { cubicBezier } from "react-native-reanimated";
import { mix } from "@/registry/paradise/lib/colour";
import {
  type AccentId,
  ACCENTS,
  type Colour,
  COLOURS,
  type DensityId,
  type FontId,
  FONTS,
  type Ink,
  type PaintId,
  PAINTS,
  type Role,
  type Shadow,
  type ShadowId,
  SHADOWS,
  SHAPES,
  SIZES,
  type StyleId,
  TOUCH,
  TYPE,
} from "@/registry/paradise/lib/themes";

export type Look = {
  style: StyleId;
  accent: AccentId;
  /** null keeps the density of the style. */
  density: DensityId | null;
  /** `system` follows the phone. */
  mode: "light" | "dark" | "system";
};
export const FIRST_LOOK: Look = { style: "lobby", accent: "red", density: null, mode: "system" };
export { type Colour, FONTS, TOUCH };
/** A shadow nobody sees, for one that goes away under a finger. */
export const FLAT = "0px 0px 0px 0px #00000000";

export function makeTheme(look: Omit<Look, "mode"> & { mode: "light" | "dark" }) {
  const shape = SHAPES[look.style];
  const colors: Record<Colour, string> = {
    ...COLOURS[look.style][look.mode],
    ...ACCENTS[look.accent][look.mode],
  };
  const ink = (name: Ink): string => {
    const [key = "", part] = name.split("/");
    const solid = colors[key as Colour] ?? key;
    return part
      ? `${solid}${Math.round(Number(part) * 2.55)
          .toString(16)
          .padStart(2, "0")}`
      : solid;
  };
  const cast = (s: Shadow) =>
    s.length ? s.map(([at, c]) => `${at} ${ink(c)}`).join(", ") : undefined;
  const size = SIZES[look.density ?? shape.density];
  const { ease, boxPad, depth, ...rest } = shape;
  const inks = PAINTS[look.style][look.mode];
  const casts = SHADOWS[look.style][look.mode];
  const paint = Object.fromEntries(Object.entries(inks).map(([k, v]) => [k, ink(v)])) as Record<
    PaintId,
    string
  >;
  const shadow = Object.fromEntries(Object.entries(casts).map(([k, v]) => [k, cast(v)])) as Record<
    ShadowId,
    string | undefined
  >;
  /** A cap on its own side: a darker tone of the colour it is made of, which goes in with a press. */
  const cap = (face: string) => {
    const { wall, rim, drop } = depth;
    const side = wall > 0 ? mix(face, 0.72, "#000000") : "";
    const drawn = (list: (string | false | undefined)[]) => list.filter(Boolean).join(", ");
    // As many shadows down as up, so that one can turn into the other.
    return {
      up: drawn([
        rim > 0 && `inset 0px ${rim}px 0px 0px ${mix(face, 0.9, "#ffffff")}`,
        wall > 0 && `0px ${wall}px 0px 0px ${side}`,
        shadow.control,
      ]),
      down: drawn([
        rim > 0 && `inset ${FLAT}`,
        wall > 0 && `0px ${Math.max(0, wall - drop)}px 0px 0px ${side}`,
        shadow.press ?? (shadow.control && FLAT),
      ]),
    };
  };
  return {
    ...rest,
    style: look.style,
    mode: look.mode,
    colors,
    size,
    depth,
    ink: paint,
    shadow,
    cap,
    boxPad: boxPad ?? size.padBox,
    ease: cubicBezier(ease[0] ?? 0, ease[1] ?? 0, ease[2] ?? 1, ease[3] ?? 1),
  };
}
export type Theme = ReturnType<typeof makeTheme> & {
  /** The person asked for less movement. Things then change at once. */
  still: boolean;
  /** Written from right to left. */
  rtl: boolean;
};

/** Reduced motion, also when it is changed while the app runs. */
function useStill() {
  const [still, set] = React.useState(false);
  React.useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(set);
    const watch = AccessibilityInfo.addEventListener("reduceMotionChanged", set);
    return () => watch.remove();
  }, []);
  return still;
}
type Kept = Pick<Storage, "getItem" | "setItem">;
/** `localStorage` of a browser, or of `expo-sqlite/localStorage/install` on a phone. Without it nothing is kept. */
const kept = () => (globalThis as { localStorage?: Kept }).localStorage;
function remembered(name: string | null): Partial<Look> {
  try {
    const look = (name ? JSON.parse(kept()?.getItem(name) ?? "{}") : {}) as Partial<Look>;
    // A name from an older version may be gone.
    if (look.style && !(look.style in SHAPES)) delete look.style;
    if (look.accent && !(look.accent in ACCENTS)) delete look.accent;
    return look;
  } catch {
    return {};
  }
}
const Context = React.createContext<{
  look: Look;
  setLook: (next: Partial<Look>) => void;
  theme: Theme;
} | null>(null);

/** Once, round the whole app. Every part below reads its colours, sizes and corners from here. */
export function LookProvider({
  children,
  first,
  remember = "paradise-look",
  rtl = I18nManager.isRTL ?? false,
}: {
  children: React.ReactNode;
  /** The look before someone chooses. */
  first?: Partial<Look>;
  /** The name it is kept under. null keeps nothing. */
  remember?: string | null;
  /** Follows the phone. Give it to try the other direction without starting the app again. */
  rtl?: boolean;
}) {
  const system = useColorScheme();
  const still = useStill();
  const [look, set] = React.useState<Look>(() => ({
    ...FIRST_LOOK,
    ...first,
    ...remembered(remember),
  }));
  const mode = look.mode === "system" ? (system === "dark" ? "dark" : "light") : look.mode;
  // The keyboard, the menus and the scroll bars of the phone follow the app.
  React.useEffect(() => {
    if (Platform.OS !== "web")
      Appearance.setColorScheme(look.mode === "system" ? "unspecified" : look.mode);
  }, [look.mode]);
  const { style, accent, density } = look;
  const value = React.useMemo(
    () => ({
      look,
      setLook: (next: Partial<Look>) => {
        const now = { ...look, ...next };
        set(now);
        try {
          if (remember) kept()?.setItem(remember, JSON.stringify(now));
        } catch {
          // Storage is full or closed. The look still changes.
        }
      },
      theme: { ...makeTheme({ style, accent, density, mode }), still, rtl },
    }),
    [look, style, accent, density, mode, still, rtl, remember],
  );
  return (
    <Context value={value}>
      {/* What follows the finger needs this one above it. */}
      <GestureHandlerRootView
        style={{
          flex: 1,
          direction: rtl ? "rtl" : "ltr",
          backgroundColor: value.theme.colors.background,
        }}
        {...web({ dir: rtl ? "rtl" : "ltr" })}
      >
        {children}
      </GestureHandlerRootView>
    </Context>
  );
}
function useValue() {
  const c = React.use(Context);
  if (!c) throw new Error("Paradise UI needs a LookProvider round the app");
  return c;
}
/** Colours, sizes and corners of the look that is on. */
export const useTheme = () => useValue().theme;
/** The choice itself, for a settings page. */
export function useLook() {
  const { look, setLook } = useValue();
  return { look, setLook };
}

/** Props only a browser knows, such as `aria-labelledby`. A phone never sees them. */
export const web = (props: Record<string, unknown>): object => (Platform.OS === "web" ? props : {});
/** Letters of the theme: a role such as `title` or `body`, and what is different from it. They grow with the text size of the phone. */
export function letters(
  t: Theme,
  {
    role = "small",
    ink = "foreground",
    ...own
  }: {
    role?: Role;
    size?: number;
    weight?: TextStyle["fontWeight"];
    ink?: Colour;
    /** Height of a line, in parts of the size. */
    lead?: number;
    /** Room between letters, in parts of the size. */
    track?: number;
    font?: FontId;
  } = {},
): TextStyle {
  const base = TYPE[role];
  const size = own.size ?? base.size;
  const weight =
    base.weight === "title" || base.weight === "label" ? t.letters[base.weight] : base.weight;
  const track = own.track ?? (base.track === "title" ? t.letters.track : base.track);
  const family = FONTS[own.font ?? base.font];
  return {
    // An empty name takes the letters of the phone.
    ...(family ? { fontFamily: family } : null),
    fontSize: size,
    fontWeight: own.weight ?? weight,
    lineHeight: Math.round(size * (own.lead ?? base.lead)),
    letterSpacing: size * track,
    color: t.colors[ink],
    ...(Platform.OS === "android" ? { includeFontPadding: false } : null),
    // A phone starts at the side the app reads from. A browser looks at the words, and puts Latin ones left.
    ...(Platform.OS === "web" && t.rtl ? { textAlign: "right" } : null),
  };
}
/** The properties that go to their new value in the time and curve of the style, or at once when movement is off. */
export const moves = (t: Theme, properties: string[], time: number = t.time.fast) =>
  t.still
    ? { transitionDuration: 0 }
    : {
        transitionProperty: properties as never,
        transitionDuration: time,
        transitionTimingFunction: t.ease,
      };
