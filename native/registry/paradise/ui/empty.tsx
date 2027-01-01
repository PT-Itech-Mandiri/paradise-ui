import type * as React from "react";
import { type ColorValue, type StyleProp, Text, View, type ViewStyle } from "react-native";
import Svg, { Circle, G, Path } from "react-native-svg";
import { dressed, OWN_SIZE } from "@/registry/paradise/lib/children";
import { letters, useTheme } from "@/registry/paradise/lib/theme";

/** The colours of a drawing: what looks at you, what lies in the shade, and the one thing that matters. */
type Paints = { face: string; shade: string; mark: string; onMark: string };
const GONE = { fill: "none", strokeDasharray: "4 5", opacity: 0.75 } as const;
export type DrawingName = "crate" | "rack" | "joint" | "packed" | "wheel" | "line";

const Ground = ({ y, from, to }: { y: number; from: number; to: number }) => (
  <Path d={`M${from} ${y}H${to}`} fill="none" />
);
/** The front of a crate of 76 by 50, from its upper left corner. */
const Boards = ({ c }: { c: Paints }) => (
  <>
    <Path d="M0 0h76v50H0z" fill={c.face} />
    <Path d="M10 17h56M10 33h56" fill="none" />
    <Path d="M0 0h10v50H0zM66 0h10v50H66z" fill={c.shade} />
    <Path d="M5 8v.01M5 25v.01M5 42v.01M71 8v.01M71 25v.01M71 42v.01" strokeWidth={3} />
  </>
);
/** A pipe seen on its end. */
const End = ({ c, x, y }: { c: Paints; x: number; y: number }) => (
  <G fill={c.shade}>
    <Circle cx={x} cy={y} r={16} />
    <Circle cx={x} cy={y} r={11} fill={c.face} />
  </G>
);
/** A pipe with its flange, ending at the right. */
const Half = ({ c }: { c: Paints }) => (
  <>
    <Path d="M4 44h40v32H4z" fill={c.face} />
    <Path d="M44 44l10-6v44l-10-6z" fill={c.shade} />
    <Path d="M54 28h10v64H54z" fill={c.face} />
    <Path d="M18 44v32" fill="none" />
    <Path d="M12 104c0-14 28-14 28 0z" fill={c.shade} transform="matrix(1 0 0 -1 0 180)" />
    <Path d="M26 86.5v17.5M16 104h20" fill="none" />
  </>
);
/** A hand wheel on its stem. The foot is at 0 0. */
const Wheel = ({ c }: { c: Paints }) => (
  <>
    <Path d="M-5-46h10v26H-5z" fill={c.face} />
    <Path d="M-12-22h24l5 13h-34z" fill={c.shade} />
    <Path d="M-21-9h42v9h-42z" fill={c.face} />
    <Path d="M-30-56h60a5 5 0 0 1 0 10h-60a5 5 0 0 1 0-10z" fill={c.mark} />
    <Path d="M-5-62H5v6H-5z" fill={c.shade} />
  </>
);
/** A flange face to face with another, across a pipe of 36 that runs from left to right. */
const Pair = ({ c }: { c: Paints }) => (
  <>
    <Path d="M-9-27h9v54h-9zM0-27h9v54H0z" fill={c.face} />
    <Path d="M-13-21h4v8h-4zM9-21h4v8H9zM-13 13h4v8h-4zM9 13h4v8H9z" fill={c.shade} />
  </>
);
const RUN = "M58 236V104a40 40 0 0 1 40-40h124a40 40 0 0 1 40 40v132";
const DRAWINGS: Record<DrawingName, { box: string; art: (c: Paints) => React.ReactNode }> = {
  /** An open crate with nothing in it. */
  crate: {
    box: "0 0 160 120",
    art: (c) => (
      <>
        <Ground y={112} from={10} to={150} />
        <Circle cx={92} cy={22} r={13} {...GONE} />
        <Circle cx={92} cy={22} r={7} {...GONE} />
        <Path d="M44 62l14-15h76l-14 15z" fill={c.shade} />
        <Path d="M120 62l14-15v50l-14 15z" fill={c.shade} />
        <Path d="M58 47v15" fill="none" />
        <G transform="translate(44 62)">
          <Boards c={c} />
        </G>
        <Path d="M14 112L34 60l7 3-20 49z" fill={c.face} />
        <Path d="M70 82h24v10H70z" fill={c.mark} />
      </>
    ),
  },
  /** A rack with room for the pipe that was looked for. */
  rack: {
    box: "0 0 160 120",
    art: (c) => (
      <>
        <Ground y={112} from={10} to={150} />
        <Path d="M22 112V74h8v38zM130 112V74h8v38z" fill={c.face} />
        <Path d="M26 104h108v8H26z" fill={c.shade} />
        <End c={c} x={48} y={88} />
        <End c={c} x={80} y={88} />
        <End c={c} x={112} y={88} />
        <End c={c} x={64} y={60.3} />
        <Circle cx={96} cy={60.3} r={16} {...GONE} />
        <Circle cx={80} cy={32.6} r={16} {...GONE} />
        <Path d="M70 105h20v6H70z" fill={c.mark} />
      </>
    ),
  },
  /** Two pipes that are not joined yet. */
  joint: {
    box: "0 0 160 120",
    art: (c) => (
      <>
        <Ground y={104} from={10} to={150} />
        <Half c={c} />
        <G transform="matrix(-1 0 0 1 160 0)">
          <Half c={c} />
        </G>
        <Path d="M68 36h24M68 84h24" {...GONE} />
        <Path d="M77.5 40h5v40h-5z" fill={c.mark} />
      </>
    ),
  },
  /** A crate that is closed, strapped and ready. */
  packed: {
    box: "0 0 160 120",
    art: (c) => (
      <>
        <Ground y={112} from={10} to={150} />
        <Path d="M120 58l14-15v50l-14 15z" fill={c.shade} />
        <Path d="M34 50l16-15h94l-16 15z" fill={c.face} />
        <Path d="M128 50l16-15v8l-16 15zM34 50h94v8H34z" fill={c.shade} />
        <G transform="translate(44 58)">
          <Boards c={c} />
        </G>
        <Path d="M46 108h12v4H46zM106 108h12v4h-12z" fill={c.face} />
        <Path d="M66 35l-16 15v8M130 35l-16 15v8" fill="none" />
        <Circle cx={82} cy={82} r={17} fill={c.mark} />
        <Path d="M74 82.5l6 6 11-12" fill="none" stroke={c.onMark} strokeWidth={3.5} />
      </>
    ),
  },
  /** A hand wheel, to stand on a pipe. */
  wheel: {
    box: "-40 -66 80 67",
    art: (c) => <Wheel c={c} />,
  },
  /** A whole line with a valve and a gauge, for a page with room. */
  line: {
    box: "0 0 320 256",
    art: (c) => (
      <>
        <Ground y={248} from={8} to={312} />
        <Path d={RUN} fill="none" strokeLinecap="butt" strokeWidth={36} />
        <Path d={RUN} fill="none" stroke={c.face} strokeLinecap="butt" strokeWidth={32} />
        <Path d="M40 104h36M98 46v36M222 46v36M244 104h36" fill="none" />
        <Path d="M31 236h54v12H31zM235 236h54v12h-54z" fill={c.shade} />
        <G transform="translate(58 168) rotate(90)">
          <Pair c={c} />
        </G>
        <Path
          d="M134 42c8 0 10-8 18-8h16c8 0 10 8 18 8v44c-8 0-10 10-26 10s-18-10-26-10z"
          fill={c.shade}
        />
        <G transform="translate(130 64)">
          <Pair c={c} />
        </G>
        <G transform="translate(190 64)">
          <Pair c={c} />
        </G>
        <G transform="translate(160 54) scale(.9)">
          <Wheel c={c} />
        </G>
        <Circle cx={262} cy={152} r={23} fill={c.face} />
        <Circle cx={262} cy={152} r={16} fill={c.shade} />
        <Path d="M262 152l8-9" fill="none" stroke={c.mark} strokeWidth={3.5} />
        <Path d="M262 152v.01" strokeWidth={6} />
        <G transform="translate(108 198)">
          <Boards c={c} />
        </G>
        <Path d="M134 218h24v10h-24z" fill={c.mark} />
        <End c={c} x={204} y={231} />
        <End c={c} x={146} y={181} />
      </>
    ),
  },
};
/** A line drawing from the yard in the colours of the theme. */
export function Drawing({
  of = "crate",
  size = 120,
  color,
}: {
  of?: DrawingName;
  /** Its height. */
  size?: number;
  /** The lines. */
  color?: ColorValue;
}) {
  const t = useTheme();
  const { box, art } = DRAWINGS[of];
  const [, , wide = 1, high = 1] = box.split(" ").map(Number);
  return (
    <Svg
      viewBox={box}
      width={(size * wide) / high}
      height={size}
      stroke={color ?? t.colors.mutedForeground}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      // What it means is said by the words below it.
      accessible={false}
      aria-hidden
    >
      {art({
        face: t.colors.card,
        shade: t.colors.muted,
        mark: t.colors.primary,
        onMark: t.colors.primaryForeground,
      })}
    </Svg>
  );
}
OWN_SIZE.add(Drawing);

/** Nothing here yet: who, why, and the one thing to do about it. */
export function Empty({
  picture = <Drawing />,
  title,
  children,
  action,
  style,
}: {
  /** One of our drawings, an icon, which is drawn large and quiet, or a picture of your own. null for none. */
  picture?: React.ReactNode;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  return (
    <View
      style={[{ alignItems: "center", gap: 4, paddingHorizontal: 24, paddingVertical: 40 }, style]}
    >
      {picture && (
        <View style={{ marginBottom: 12 }}>
          {dressed(picture, { color: t.colors.mutedForeground, size: 40, text: letters(t) })}
        </View>
      )}
      <Text
        accessibilityRole="header"
        style={[letters(t, { role: "title", size: 16, lead: 1.5 }), { textAlign: "center" }]}
      >
        {title}
      </Text>
      {children && (
        <Text
          style={[
            letters(t, { size: t.size.fsControl, ink: "mutedForeground", lead: 1.625 }),
            { textAlign: "center", maxWidth: 340 },
          ]}
        >
          {children}
        </Text>
      )}
      {action && (
        <View
          style={{
            marginTop: 16,
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 8,
          }}
        >
          {action}
        </View>
      )}
    </View>
  );
}
