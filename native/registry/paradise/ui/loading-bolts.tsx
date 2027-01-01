import * as React from "react";
import { Text, View } from "react-native";
import Animated, { interpolate, type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { mix } from "@/registry/paradise/lib/colour";
import {
  DIGITS,
  LoadingGround,
  type LoadingProps,
  partOf,
  useFollows,
  useLeaving,
  useRoom,
  useRounds,
  YELLOW,
} from "@/registry/paradise/lib/loading";
import { letters, useTheme } from "@/registry/paradise/lib/theme";

/** Place and turn of the eight holes, in the order a fitter runs them on: across, not round. */
const SEATS = [
  [28.13, -67.91, -307.5],
  [-28.13, 67.91, -127.5],
  [67.91, 28.13, -217.5],
  [-67.91, -28.13, -37.5],
  [67.91, -28.13, -262.5],
  [-67.91, 28.13, -82.5],
  [28.13, 67.91, -172.5],
  [-28.13, -67.91, 7.5],
] as const;
const NUT =
  "M14.71-1.2L14.71-1.2A2.4 2.4 0 0 1 14.71 1.2L8.39 12.14A2.4 2.4 0 0 1 6.31 13.34L-6.31 13.34A2.4 2.4 0 0 1-8.39 12.14L-14.71 1.2A2.4 2.4 0 0 1-14.71-1.2L-8.39-12.14A2.4 2.4 0 0 1-6.31-13.34L6.31-13.34A2.4 2.4 0 0 1 8.39-12.14Z";
/** Half the side of the box of a nut. */
const HALF = 17.6;
const ROUND = 5400;

function Nut({
  k,
  unit,
  round,
  full,
  known,
  still,
}: {
  k: number;
  unit: number;
  round: SharedValue<number>;
  full: SharedValue<number>;
  known: boolean;
  still: boolean;
}) {
  const t = useTheme();
  const [x, y, turn] = SEATS[k]!;
  const side = HALF * 2 * unit;
  const place = {
    position: "absolute",
    left: (100 + x - HALF) * unit,
    top: (100 + y - HALF) * unit,
    width: side,
    height: side,
  } as const;
  const on = useAnimatedStyle(() => {
    if (known) {
      const p = Math.min(1, Math.max(0, full.get() * 8 - k));
      return {
        opacity: Math.min(1, p * 4),
        transform: [{ rotate: `${turn + 240 * p}deg` }, { scale: 1.5 - 0.5 * p }],
      };
    }
    if (still) return { opacity: k < 6 ? 1 : 0, transform: [{ rotate: `${turn + 240}deg` }] };
    // Each one starts a twentieth of a round after the one before.
    const p = (round.get() - k * 0.05 + 1) % 1;
    const steps = [0, 0.03, 0.11, 0.56, 0.63, 1];
    return {
      opacity: interpolate(p, steps, [0, 1, 1, 1, 0, 0]),
      transform: [
        { rotate: `${turn + interpolate(p, steps, [0, 90, 240, 240, 480, 480])}deg` },
        { scale: interpolate(p, steps, [1.6, 1.4, 1, 1, 1.6, 1.6]) },
      ],
    };
  });
  const ripple = useAnimatedStyle(() => {
    const p = (round.get() - k * 0.05 + 1) % 1;
    const steps = [0, 0.09, 0.1, 0.2, 1];
    return {
      opacity: known || still ? 0 : interpolate(p, steps, [0, 0, 0.7, 0, 0]),
      transform: [{ scale: interpolate(p, steps, [0.8, 0.8, 0.9, 1.75, 1.75]) }],
    };
  });
  return (
    <>
      <Animated.View
        style={[
          place,
          { borderRadius: side / 2, borderWidth: 2.4 * unit, borderColor: t.colors.primary },
          ripple,
        ]}
      />
      <Animated.View style={[place, on]}>
        <Svg width={side} height={side} viewBox={`${-HALF} ${-HALF} ${HALF * 2} ${HALF * 2}`}>
          <Path d={NUT} fill={t.colors.primary} />
          <Circle r={7} fill={mix(t.colors.primary, 0.78, "#000000")} />
          <Path d="M2.4 0H13" stroke={YELLOW} strokeWidth={3} strokeLinecap="round" />
        </Svg>
      </Animated.View>
    </>
  );
}

/** A flange whose eight nuts are run on crosswise, one after another. */
export function LoadingBolts({
  logo,
  name,
  ...props
}: LoadingProps & {
  /** What the app is called. */
  name?: string;
}) {
  const t = useTheme();
  const { label = "Loading", value, done } = props;
  const part = partOf(value, done);
  const known = part !== null;
  const [room, onLayout] = useRoom();
  const wide = Math.max(0, Math.min(room.width * 0.84, room.height * 0.64, 540));
  const unit = wide / 200;
  const round = useRounds(ROUND, !known);
  const full = useFollows(part, 350);
  const leaving = useLeaving(done);
  const grey = (share: number) => mix(t.colors.mutedForeground, share, t.colors.background);
  const low = grey(0.68);
  return (
    <LoadingGround {...props}>
      <View
        onLayout={onLayout}
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          gap: Math.min(40, room.height * 0.05),
          direction: "ltr",
        }}
      >
        <Animated.View style={[{ width: wide, height: wide }, leaving({ scale: 1.12 }, 400, 200)]}>
          <Svg width={wide} height={wide} viewBox="-100 -100 200 200">
            <Circle r={96} cy={3} fill={low} />
            <Circle r={96} fill={grey(0.48)} />
            <Circle r={53} cy={3} fill={low} />
            <Circle r={53} fill={grey(0.34)} />
            <Circle r={37} fill={low} />
            <Circle r={36} cy={2} fill={t.colors.background} />
            {SEATS.map(([x, y]) => (
              <React.Fragment key={`${x} ${y}`}>
                <Circle cx={x} cy={y} r={HALF} fill={low} />
                <Circle cx={x} cy={y} r={9} fill={mix(t.colors.mutedForeground, 0.55, "#000000")} />
              </React.Fragment>
            ))}
          </Svg>
          {SEATS.map((seat, k) => (
            <Nut
              key={seat[2]}
              k={k}
              unit={unit}
              round={round}
              full={full}
              known={known}
              still={t.still}
            />
          ))}
          <View
            style={{
              position: "absolute",
              top: wide * 0.39,
              left: wide * 0.39,
              width: wide * 0.22,
              height: wide * 0.22,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {logo}
          </View>
        </Animated.View>
        <View style={{ alignItems: "center", gap: 6, paddingHorizontal: 24 }}>
          {name && (
            <Text style={letters(t, { role: "title", size: 24, weight: "800", lead: 1.2 })}>
              {name}
            </Text>
          )}
          <Text style={letters(t, { size: 16, ink: "mutedForeground", lead: 1.5 })}>{label}</Text>
          <Text
            style={[
              letters(t, { role: "title", size: 28, weight: "800", lead: 1.1 }),
              DIGITS,
              { opacity: known ? 1 : 0 },
            ]}
          >
            {Math.round((part ?? 0) * 100)}%
          </Text>
        </View>
      </View>
    </LoadingGround>
  );
}
