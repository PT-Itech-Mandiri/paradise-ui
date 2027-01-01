import * as React from "react";
import { type StyleProp, Text, useWindowDimensions, View, type ViewStyle } from "react-native";
import Svg, { Circle, Defs, G, Line, Mask, Path, Rect } from "react-native-svg";
import { letters, useTheme } from "@/registry/paradise/lib/theme";

/** Painted pipes of the yard: one flat colour and one shade that leans to violet. No light on them, no outline. */
const PIPE = {
  steel: {
    base: "#9aa0a8",
    shade: "#807f93",
    joint: "#a9aeb6",
    jointShade: "#85849a",
    nut: "#6d6a86",
  },
  yellow: {
    base: "#efbf0a",
    shade: "#c5931a",
    joint: "#f6cd2f",
    jointShade: "#cb9b1e",
    nut: "#8f7030",
  },
  red: {
    base: "#d21a24",
    shade: "#a0153a",
    joint: "#de2a33",
    jointShade: "#a71a3f",
    nut: "#6f1540",
  },
  blue: {
    base: "#2f62b5",
    shade: "#264488",
    joint: "#3d70c2",
    jointShade: "#2b4c93",
    nut: "#243263",
  },
} as const;
export type PipeTone = keyof typeof PIPE;
const SIGN = {
  navy: ["#22426f", "#1a2f5a"],
  red: ["#d2161d", "#a51532"],
  teal: ["#1f6f6c", "#1c5260"],
} as const;

const R = 13;
/** Room round the pipe for the joints and the shadow. */
const PAD = 10;
const BEND = 44;
/** Where the joints of a side sit: one at each bend, and more between them when the side is long. */
export function joints(length: number, every = 420): number[] {
  const [a, b] = [PAD + R + BEND + 9, length - PAD - R - BEND - 9];
  if (b - a < 60) return b > a ? [(a + b) / 2] : [];
  const parts = Math.max(1, Math.round((b - a) / every));
  return Array.from({ length: parts + 1 }, (_, i) => a + ((b - a) * i) / parts);
}
type Paint = (typeof PIPE)[PipeTone];
/** Two flanges face to face with their bolts, on a pipe that runs from left to right. */
function Joint({ x, y, turn = 0, p }: { x: number; y: number; turn?: number; p: Paint }) {
  // The light comes from the upper left whichever way the pipe runs: on one that stands, "up" of the drawing is left.
  const flip = turn ? -1 : 1;
  return (
    <G transform={`translate(${x} ${y}) rotate(${turn}) scale(1 ${flip})`}>
      {[-1, 1].map((s) => (
        <G key={s}>
          <Rect x={s * 10.5 - 2.5} y={-17} width={5} height={7} rx={1.6} fill={p.nut} />
          <Rect x={s * 10.5 - 2.5} y={10} width={5} height={7} rx={1.6} fill={p.nut} />
        </G>
      ))}
      {[-8.6, 1.1].map((left) => (
        <G key={left}>
          <Rect x={left} y={-20} width={7.5} height={40} rx={2.6} fill={p.joint} />
          <Path
            d={`M${left} 7h7.5v10.4a2.6 2.6 0 0 1 -2.6 2.6h-2.3a2.6 2.6 0 0 1 -2.6 -2.6z`}
            fill={p.jointShade}
          />
        </G>
      ))}
      <Rect x={-1.1} y={-17} width={2.2} height={34} fill={p.nut} />
    </G>
  );
}
const round = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;

const Screw = () => (
  <Svg width={12} height={12} viewBox="-6 -6 12 12">
    <Circle r={5.6} cy={0.6} fill="#2c1e52" opacity={0.35} />
    <Circle r={5} fill="#aeb2ba" />
    <Line
      x1={-2.6}
      y1={2.6}
      x2={2.6}
      y2={-2.6}
      stroke="#77748c"
      strokeWidth={1.8}
      strokeLinecap="round"
    />
  </Svg>
);

/**
 * A panel in a frame of welded pipe. It is drawn from the size it has, so a wide one gets more joints and never a bolt that
 * is pulled out of shape. `title` hangs on the top pipe as an enamel sign, `perch` sits on it.
 */
export function PipeFrame({
  title,
  tone = "steel",
  sign = "navy",
  perch,
  style,
  children,
}: {
  title?: string;
  tone?: PipeTone;
  sign?: keyof typeof SIGN;
  perch?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}) {
  const t = useTheme();
  const small = useWindowDimensions().width < 640;
  const [{ w, h }, setSize] = React.useState({ w: 0, h: 0 });
  const id = `pipe${React.useId().replace(/\W/g, "")}`;
  const p = PIPE[tone];
  const at = PAD + R;
  const run =
    w > at * 2 && h > at * 2
      ? round(at, at, w - at * 2, h - at * 2, Math.min(BEND, (h - at * 2) / 2, (w - at * 2) / 2))
      : "";
  const across = joints(w);
  const upright = joints(h, 340).slice(1, -1);
  const [face, edge] = SIGN[sign];
  const dark = t.mode === "dark";
  return (
    <View
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setSize({ w: Math.round(width), h: Math.round(height) });
      }}
      style={[{ minWidth: 0 }, perch ? { marginTop: small ? 80 : 112 } : null, style]}
    >
      {/* The plate inside, with the shade of the pipe on it */}
      <View
        aria-hidden
        style={{
          position: "absolute",
          start: 23,
          end: 23,
          top: 23,
          bottom: 23,
          overflow: "hidden",
          borderRadius: 44,
          backgroundColor: dark ? "#262c38" : "#fbf6ec",
        }}
      >
        <View
          style={{
            position: "absolute",
            left: -13,
            top: -13,
            right: -13,
            bottom: -13,
            borderRadius: 57,
            borderWidth: 26,
            borderColor: dark ? "rgba(0, 0, 0, 0.3)" : "rgba(44, 30, 82, 0.12)",
            transform: [{ translateX: 5 }, { translateY: 9 }],
          }}
        />
      </View>
      <View style={{ paddingHorizontal: small ? 46 : 58, paddingTop: 74, paddingBottom: 58 }}>
        {typeof children === "string" ? (
          // The plate has its own colour, which is not the one of the page.
          <Text style={[letters(t, { role: "body" }), { color: dark ? "#f2f2f2" : "#15181e" }]}>
            {children}
          </Text>
        ) : (
          children
        )}
      </View>
      {run !== "" && (
        <View pointerEvents="none" aria-hidden style={{ position: "absolute", left: 0, top: 0 }}>
          <Svg width={w} height={h + 8} viewBox={`0 0 ${w} ${h + 8}`}>
            <Defs>
              <Mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}>
                <Path d={run} fill="none" stroke="#fff" strokeWidth={R * 2} />
              </Mask>
            </Defs>
            {/* On the ground behind it, and on the plate inside it. */}
            <Path
              d={run}
              transform="translate(2 9)"
              fill="none"
              stroke="#2c1e52"
              strokeWidth={R * 2}
              opacity={0.2}
            />
            <Path d={run} fill="none" stroke={p.base} strokeWidth={R * 2} />
            <G mask={`url(#${id})`}>
              <Path
                d={run}
                transform="translate(9 9)"
                fill="none"
                stroke={p.shade}
                strokeWidth={10}
              />
            </G>
            {across.map((x) => (
              <React.Fragment key={x}>
                <Joint x={x} y={at} p={p} />
                <Joint x={x} y={h - at} p={p} />
              </React.Fragment>
            ))}
            {upright.map((y) => (
              <React.Fragment key={y}>
                <Joint x={at} y={y} turn={90} p={p} />
                <Joint x={w - at} y={y} turn={90} p={p} />
              </React.Fragment>
            ))}
          </Svg>
        </View>
      )}
      {title && (
        <View
          style={{
            position: "absolute",
            top: 1,
            start: small ? 60 : 101,
            maxWidth: Math.max(80, w - (small ? (perch ? 154 : 120) : 208)),
          }}
        >
          <View
            style={{
              position: "absolute",
              start: 4,
              end: 4,
              top: 8,
              bottom: -5,
              borderRadius: 10,
              backgroundColor: "rgba(44, 30, 82, 0.25)",
            }}
          />
          <View
            style={{
              minHeight: 44,
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              paddingHorizontal: small ? 10 : 12,
              borderRadius: 10,
              backgroundColor: face,
              boxShadow: `inset 0px -3px 0px 0px ${edge}`,
            }}
          >
            {!small && <Screw />}
            <Text
              accessibilityRole="header"
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
              style={[
                letters(t, { size: small ? 16 : 18, weight: "800", lead: 1.2 }),
                { color: "#ffffff", flexShrink: 1 },
              ]}
            >
              {title}
            </Text>
            {!small && <Screw />}
          </View>
        </View>
      )}
      {perch && (
        <View
          pointerEvents="none"
          aria-hidden
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
          style={{ position: "absolute", end: small ? "8%" : "12%", bottom: Math.max(0, h - 31) }}
        >
          {perch}
        </View>
      )}
    </View>
  );
}
