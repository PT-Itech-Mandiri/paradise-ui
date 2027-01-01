import * as React from "react";
import { type StyleProp, useWindowDimensions, View, type ViewStyle } from "react-native";
import { useTheme } from "@/registry/paradise/lib/theme";

type Box = { style?: StyleProp<ViewStyle>; children?: React.ReactNode };

/** The width this takes on the screen. The window's until it is measured, so the first drawing is nearly right. */
export function useWidth() {
  const window = useWindowDimensions().width;
  const [width, setWidth] = React.useState<number | null>(null);
  return [
    width ?? window,
    (e: { nativeEvent: { layout: { width: number } } }) => setWidth(e.nativeEvent.layout.width),
  ] as const;
}
/**
 * Side by side where there is room for it, one under the other on a phone. It goes by its own width, so it also works beside a
 * sidebar and in a window on a tablet. `share` gives each child its part of the room.
 */
export function Beside({
  from = 720,
  share = [],
  style,
  children,
}: Box & { from?: number; share?: readonly number[] }) {
  const t = useTheme();
  const [width, onLayout] = useWidth();
  const side = width >= from;
  return (
    <View
      onLayout={onLayout}
      style={[
        { flexDirection: side ? "row" : "column", alignItems: "stretch", gap: t.size.gapBox },
        style,
        // Stacked, each one takes the whole width, whatever the style says about how they line up in a row.
        !side && { alignItems: "stretch" },
      ]}
    >
      {React.Children.toArray(children).map((child, i) => (
        <View
          key={(child as React.ReactElement).key ?? i}
          style={side ? { flex: share[i] ?? 1, minWidth: 0 } : null}
        >
          {child}
        </View>
      ))}
    </View>
  );
}
/** As many equal columns as fit, none narrower than `min` and no more than `most`. */
export function Tiles({
  min = 160,
  most = 4,
  style,
  children,
}: Box & { min?: number; most?: number }) {
  const t = useTheme();
  const [width, onLayout] = useWidth();
  const gap = t.size.gapBox;
  const all = React.Children.toArray(children);
  const columns = Math.max(1, Math.min(most, Math.floor((width + gap) / (min + gap))));
  return (
    <View onLayout={onLayout} style={[{ gap }, style]}>
      {Array.from({ length: Math.ceil(all.length / columns) }, (_, row) => (
        <View key={row} style={{ flexDirection: "row", alignItems: "stretch", gap }}>
          {Array.from({ length: columns }, (_, i) => (
            <View key={i} style={{ flex: 1, minWidth: 0 }}>
              {all[row * columns + i]}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
