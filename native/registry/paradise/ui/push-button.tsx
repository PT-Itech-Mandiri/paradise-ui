import * as React from "react";
import { Pressable, type PressableProps, type StyleProp, View, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { dressed } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { paintOf, type Tone } from "@/registry/paradise/lib/paint";
import { DrawnTick, PUSH, PushBody, type PushSize, usePush } from "@/registry/paradise/lib/push";
import { letters, moves, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";

/** The handwheel of a valve, as in our own icons. */
const WHEEL =
  "M46 0L46 0A46 46 0 0 1 -23 39.8A46 46 0 0 1 -23 -39.8A46 46 0 0 1 46 0ZZM5.4 0L5.4 0A5.4 5.4 0 0 0 -2.7 -4.6A5.4 5.4 0 0 0 -2.7 4.6A5.4 5.4 0 0 0 5.4 0ZZM4.4 -15.9L4.4 -15.9A4 4 0 0 0 6.5 -12.3L6.5 -12.3A14 14 0 0 1 9.7 -10.0L9.7 -10.0A4 4 0 0 0 13.7 -9.1L27.0 -13.4A4 4 0 0 0 29.1 -19.4L29.1 -19.4A35 35 0 0 0 9.4 -33.6L9.4 -33.6A4 4 0 0 0 4.4 -29.8ZM16.5 -0.7L16.5 -0.7A4 4 0 0 0 13.7 2.3L13.7 2.3A14 14 0 0 1 12.5 6.1L12.5 6.1A4 4 0 0 0 12.9 10.2L21.0 21.5A4 4 0 0 0 27.4 21.6L27.4 21.6A35 35 0 0 0 34.9 -1.3L34.9 -1.3A4 4 0 0 0 29.7 -5.0ZM5.7 15.4L5.7 15.4A4 4 0 0 0 1.9 13.8L1.9 13.8A14 14 0 0 1 -1.9 13.8L-1.9 13.8A4 4 0 0 0 -5.7 15.4L-13.9 26.7A4 4 0 0 0 -12.1 32.8L-12.1 32.8A35 35 0 0 0 12.1 32.8L12.1 32.8A4 4 0 0 0 13.9 26.7ZM-12.9 10.2L-12.9 10.2A4 4 0 0 0 -12.5 6.1L-12.5 6.1A14 14 0 0 1 -13.7 2.3L-13.7 2.3A4 4 0 0 0 -16.5 -0.7L-29.7 -5.0A4 4 0 0 0 -34.9 -1.3L-34.9 -1.3A35 35 0 0 0 -27.4 21.6L-27.4 21.6A4 4 0 0 0 -21.0 21.5ZM-13.7 -9.1L-13.7 -9.1A4 4 0 0 0 -9.7 -10.0L-9.7 -10.0A14 14 0 0 1 -6.5 -12.3L-6.5 -12.3A4 4 0 0 0 -4.4 -15.9L-4.4 -29.8A4 4 0 0 0 -9.4 -33.6L-9.4 -33.6A35 35 0 0 0 -29.1 -19.4L-29.1 -19.4A4 4 0 0 0 -27.0 -13.4Z";
const TURN = {
  from: { transform: [{ rotate: "0deg" }] },
  to: { transform: [{ rotate: "360deg" }] },
};
const BREATHE = { "0%": { opacity: 1 }, "50%": { opacity: 0.5 }, "100%": { opacity: 1 } };
type State = "idle" | "busy" | "done";
export type PushButtonProps = Omit<PressableProps, "children" | "style" | "onPress"> & {
  tone?: Tone;
  size?: PushSize;
  /** Only an icon, as wide as it is high. Give it an `accessibilityLabel`. */
  square?: boolean;
  /** Kept from outside. Without it a promise from `onPress` sets it. */
  state?: State;
  onPress?: () => void | Promise<unknown>;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
};
/**
 * A button with a depth. It goes down under the finger, leans to where it is pressed, and comes up on a spring. When `onPress`
 * gives a promise it stays down while the wheel turns, and comes up with a tick.
 */
export function PushButton({
  tone = "red",
  size = "md",
  square = false,
  state: given,
  onPress,
  onPressIn,
  onPressOut,
  disabled,
  style,
  children,
  ...props
}: PushButtonProps) {
  const t = useTheme();
  const paint = paintOf(t, tone);
  const [own, setOwn] = React.useState<State>("idle");
  const state = given ?? own;
  const { at, lean, down, up, width } = usePush({
    rest: state === "busy" ? 0.72 : 0,
    disabled: Boolean(disabled) || state === "busy",
  });
  const back = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(back.current), []);
  const click = () => {
    if (state === "busy") return;
    const work = onPress?.();
    if (!(work instanceof Promise)) return;
    setOwn("busy");
    work.then(
      () => {
        setOwn("done");
        feel("success");
        back.current = setTimeout(() => setOwn("idle"), 1500);
      },
      () => {
        setOwn("idle");
        feel("error");
      },
    );
  };
  const { font, gap, height, depth } = PUSH[size];
  const part = (on: boolean, from: number): ViewStyle => ({
    ...(moves(t, ["transform", "opacity"], 200) as ViewStyle),
    opacity: on ? 1 : 0,
    transform: [{ translateY: on || t.still ? 0 : from }],
  });
  const middle = {
    position: "absolute",
    inset: 0,
    alignItems: "center",
    justifyContent: "center",
  } as const;
  return (
    <Pressable
      accessibilityRole="button"
      aria-busy={state === "busy" || undefined}
      aria-disabled={Boolean(disabled) || state === "busy" || undefined}
      disabled={disabled}
      hitSlop={Math.max(0, Math.ceil((TOUCH - height - depth) / 2))}
      onPress={click}
      onPressIn={(e) => {
        down(e);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        up();
        onPressOut?.(e);
      }}
      style={[
        { alignSelf: "flex-start", opacity: disabled ? 0.5 : 1 },
        web({ outlineColor: t.colors.ring, outlineOffset: 3 }),
        style,
      ]}
      {...props}
    >
      <PushBody
        at={at}
        lean={lean}
        paint={paint}
        size={size}
        square={square}
        onWidth={(w) => {
          width.current = w;
        }}
        under={
          <Animated.View
            style={[
              { position: "absolute", inset: 0, backgroundColor: "#1f7672" },
              part(state === "done", 0),
            ]}
          />
        }
      >
        <View>
          <Animated.View
            style={[
              { flexDirection: "row", alignItems: "center", justifyContent: "center", gap },
              part(state === "idle", -12),
            ]}
          >
            {dressed(children, {
              color: paint.on,
              size: font * 1.3,
              text: {
                ...letters(t, { size: font, weight: "800", lead: 1.3 }),
                textAlign: "center",
              },
            })}
          </Animated.View>
          <Animated.View style={[middle, part(state === "busy", state === "idle" ? 12 : 0)]}>
            {state === "busy" && (
              <Animated.View
                style={{
                  animationName: t.still ? BREATHE : TURN,
                  animationDuration: "1.6s",
                  animationIterationCount: "infinite",
                  animationTimingFunction: "linear",
                }}
              >
                <Svg width={font * 1.55} height={font * 1.55} viewBox="-52 -52 104 104">
                  <Path d={WHEEL} fill={paint.on} fillRule="evenodd" />
                </Svg>
              </Animated.View>
            )}
          </Animated.View>
          <View style={[middle, { opacity: state === "done" ? 1 : 0 }]}>
            <DrawnTick on={state === "done"} size={font * 1.6} color="#ffffff" />
          </View>
        </View>
      </PushBody>
    </Pressable>
  );
}
export type { Tone };
