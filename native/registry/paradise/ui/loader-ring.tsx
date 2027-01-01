import * as React from "react";
import { StyleSheet } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { type Drawn, Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const PIPE = "M0-39L0-39A39 39 0 0 1 33.78 19.49A39 39 0 0 1-33.77 19.51A39 39 0 0 1-.03-39";
/** Its length, and how it goes in one round: it fills, rests, and runs empty from the tail. */
const LONG = 2 * Math.PI * 39;
const FULL = 0.5;
const REST = 0.58;
const slow = Easing.bezierFn(0.65, 0, 0.35, 1);
const Arc = Animated.createAnimatedComponent(Path);

function Ring({ wide, part, round, base, lead, still }: Drawn) {
  /** Where it is in its round, and how full it is when somebody knows. */
  const at = useSharedValue(0);
  const full = useSharedValue(part ?? 0);
  const runs = part === null && !still;
  const time = round(2200);
  React.useEffect(() => {
    if (!runs) return;
    at.set(0);
    at.set(withRepeat(withTiming(1, { duration: time, easing: Easing.linear }), -1));
    return () => cancelAnimation(at);
  }, [at, runs, time]);
  React.useEffect(() => {
    if (part === null) return;
    full.set(still ? part : withTiming(part, { duration: 400, easing: Easing.out(Easing.cubic) }));
  }, [full, part, still]);
  const known = part !== null;
  const arc = useAnimatedProps(() => {
    const p = at.get();
    const gone = known
      ? 1 - full.get()
      : !runs
        ? 0.4
        : p < FULL
          ? 0.98 * (1 - slow(p / FULL))
          : p < REST
            ? 0
            : 0.98 * slow((p - REST) / (1 - REST));
    return { strokeDashoffset: gone * LONG };
  });
  const turn = useAnimatedStyle(() => {
    const p = at.get();
    const far = runs && p > REST ? slow((p - REST) / (1 - REST)) : 0;
    return { transform: [{ rotate: `${far * 360}deg` }] };
  });
  return (
    <>
      <Svg width={wide} height={wide} viewBox="-50 -50 100 100" style={StyleSheet.absoluteFill}>
        <Path d={PIPE} fill="none" stroke={base} strokeOpacity={0.28} strokeWidth={15} />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, turn]}>
        <Svg width={wide} height={wide} viewBox="-50 -50 100 100">
          <Arc
            d={PIPE}
            fill="none"
            stroke={lead}
            strokeWidth={15}
            strokeLinecap={part === 0 ? "butt" : "round"}
            strokeDasharray={[LONG, LONG]}
            animatedProps={arc}
          />
        </Svg>
      </Animated.View>
    </>
  );
}
/** A round pipe that fills and empties, or fills up to a value. */
export function LoaderRing(props: LoaderProps) {
  return (
    <Loader box={[100, 100]} {...props}>
      {(d) => <Ring {...d} />}
    </Loader>
  );
}
