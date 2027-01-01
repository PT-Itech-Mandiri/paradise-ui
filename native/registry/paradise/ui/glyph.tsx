import { type StyleProp, View, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { GlyphPaths } from "@/registry/paradise/lib/glyphs";
import { useTheme } from "@/registry/paradise/lib/theme";

/** One of our own icons: `<Glyph icon={flange} />`. Outlined it stands beside Tabler, filled it marks what is chosen. */
export function Glyph({
  icon,
  filled = false,
  label,
  size = 24,
  color,
  style,
}: {
  icon: GlyphPaths;
  filled?: boolean;
  /** Read aloud. Without it the icon is only decoration. */
  label?: string;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const ink = color ?? t.colors.foreground;
  return (
    <View
      {...(label
        ? { accessible: true, accessibilityRole: "image", accessibilityLabel: label }
        : { "aria-hidden": true })}
      style={[{ width: size, height: size, flexShrink: 0 }, style]}
    >
      <Svg
        width={size}
        height={size}
        viewBox="-52 -52 104 104"
        fill={filled ? ink : "none"}
        stroke={filled ? "none" : ink}
        strokeWidth={7}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d={filled ? icon.filled : icon.outline} fillRule="evenodd" />
      </Svg>
    </View>
  );
}
