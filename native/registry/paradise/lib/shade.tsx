import * as React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

/** A drum turns away from the light at the top and at the bottom. */
export function DrumShade({
  top,
  foot,
  from,
  to,
}: {
  top: number;
  foot: number;
  from: number;
  to: number;
}) {
  const id = `shade${React.useId().replaceAll(/\W/g, "")}`;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset={0} stopColor="#000" stopOpacity={top} />
            <Stop offset={from} stopColor="#000" stopOpacity={0} />
            <Stop offset={to} stopColor="#000" stopOpacity={0} />
            <Stop offset={1} stopColor="#000" stopOpacity={foot} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
