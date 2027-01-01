import * as React from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import Animated, { cubicBezier } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { type Colour, useTheme } from "@/registry/paradise/lib/theme";
import type { Drawn as Loading } from "@/registry/paradise/ui/spinner";

/**
 * Plays a drawing of shared/loaders. Every movement is a view of its own over the ones inside it, which a phone can turn, move,
 * size and fade without drawing anything anew.
 */
type What = "x" | "y" | "turn" | "size" | "wide" | "tall" | "fade";
type Ease = "line" | "soft" | "out" | "in" | "over";
type Track = {
  what: What;
  keys: readonly (readonly [at: number, value: number, ease?: Ease])[];
  times?: number;
  ahead?: number;
  rest?: number;
};
type Node = {
  d?: string;
  fill?: 1 | 2 | 3;
  line?: number;
  butt?: boolean;
  opacity?: number;
  about?: readonly [number, number];
  turned?: number;
  /** A rounded rectangle it is cut to: x, y, width, height, corner. */
  clip?: readonly number[];
  name?: string;
  moves?: readonly Track[];
  parts?: readonly Node[];
};
export type Drawing = {
  seconds: number;
  box: readonly [number, number];
  tones: readonly Colour[];
  parts: readonly Node[];
};
const EASE = {
  soft: cubicBezier(0.65, 0, 0.35, 1),
  out: cubicBezier(0.22, 1, 0.36, 1),
  in: cubicBezier(0.5, 0, 0.75, 0),
  over: cubicBezier(0.34, 1.45, 0.64, 1),
};
/** Sizes first, then turns, then where it goes. */
const RANK: Record<What, number> = { size: 0, wide: 0, tall: 0, turn: 1, fade: 2, x: 3, y: 3 };
/** `k` is points to one unit of the drawing. */
const to = (what: What, v: number, k: number): ViewStyle =>
  what === "fade"
    ? { opacity: v }
    : {
        transform: [
          what === "x"
            ? { translateX: v * k }
            : what === "y"
              ? { translateY: v * k }
              : what === "turn"
                ? { rotate: `${v}deg` }
                : what === "size"
                  ? { scale: v }
                  : what === "wide"
                    ? { scaleX: v }
                    : { scaleY: v },
        ],
      };

type Shared = Loading & { drawing: Drawing; k: number };
const fill = StyleSheet.absoluteFill;

function Piece({ node, ...d }: Shared & { node: Node }) {
  const t = useTheme();
  const { k, still, part, drawing } = d;
  const [w, h] = drawing.box;
  const colour = d.themed ? t.colors[drawing.tones[(node.fill ?? 1) - 1]!] : d.lead;
  let body: React.ReactNode = (
    <>
      {node.d && (
        <Svg width={w * k} height={h * k} viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} style={fill}>
          <Path
            d={node.d}
            {...(node.line
              ? {
                  fill: "none",
                  stroke: colour,
                  strokeWidth: node.line,
                  strokeLinecap: node.butt ? "butt" : "round",
                  strokeLinejoin: "round",
                }
              : { fill: colour })}
          />
        </Svg>
      )}
      {node.parts?.map((p, i) => (
        // oxlint-disable-next-line react/no-array-index-key
        <Piece key={i} node={p} {...d} />
      ))}
    </>
  );
  if (node.clip) {
    const [x = 0, y = 0, wide = 0, high = 0, corner = 0] = node.clip;
    const left = (x + w / 2) * k;
    const top = (y + h / 2) * k;
    body = (
      <View
        style={{
          position: "absolute",
          left,
          top,
          width: wide * k,
          height: high * k,
          borderRadius: corner * k,
          overflow: "hidden",
        }}
      >
        <View style={{ position: "absolute", left: -left, top: -top, width: w * k, height: h * k }}>
          {body}
        </View>
      </View>
    );
  }
  const [ax, ay] = node.about ?? [0, 0];
  const off = ax !== 0 || ay !== 0;
  const over = (style: ViewStyle, inside: React.ReactNode) => (
    <View style={[fill, style]}>{inside}</View>
  );
  if (off) body = over({ transform: [{ translateX: -ax * k }, { translateY: -ay * k }] }, body);
  if (node.turned) body = over({ transform: [{ rotate: `${node.turned}deg` }] }, body);
  // A drawing that shows a value holds its needle there instead of moving it.
  const shows = part !== null && (node.name === "needle" || node.name === "seen");
  const moves = [...(node.moves ?? [])].sort((a, b) => RANK[a.what] - RANK[b.what]);
  for (const m of moves) {
    if (shows) {
      if (node.name === "needle")
        body = (
          <Animated.View
            style={[
              fill,
              to("turn", -135 + 270 * part, k),
              {
                transitionProperty: "transform",
                transitionDuration: still ? 0 : 500,
                transitionTimingFunction: EASE.out,
              },
            ]}
          >
            {body}
          </Animated.View>
        );
      continue;
    }
    if (still) {
      body = over(to(m.what, m.rest ?? m.keys[0]![1], k), body);
      continue;
    }
    const time = d.round((drawing.seconds * 1000) / (m.times ?? 1));
    const frames = Object.fromEntries(
      m.keys.map(([at, v, ease = "soft"]) => [
        `${+(at * 100).toFixed(2)}%`,
        {
          ...to(m.what, v, k),
          animationTimingFunction: ease === "line" ? "linear" : EASE[ease],
        },
      ]),
    );
    body = (
      <Animated.View
        style={[
          fill,
          {
            animationName: frames as never,
            animationDuration: time,
            animationDelay: -(m.ahead ?? 0) * time,
            animationIterationCount: "infinite",
          },
        ]}
      >
        {body}
      </Animated.View>
    );
  }
  if (off || node.opacity !== undefined)
    body = over(
      {
        ...(off && { transform: [{ translateX: ax * k }, { translateY: ay * k }] }),
        ...(node.opacity !== undefined && { opacity: node.opacity }),
      },
      body,
    );
  return body;
}
export function Drawn({ drawing, ...loading }: Loading & { drawing: Drawing }) {
  const k = loading.wide / drawing.box[0];
  return (
    <View style={{ width: loading.wide, height: drawing.box[1] * k }}>
      {drawing.parts.map((node, i) => (
        // oxlint-disable-next-line react/no-array-index-key
        <Piece key={i} node={node} drawing={drawing} k={k} {...loading} />
      ))}
    </View>
  );
}
