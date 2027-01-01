import { Image, type StyleProp, View, type ViewStyle } from "react-native";
import { SvgXml } from "react-native-svg";

const SVG = "data:image/svg+xml,";
/** A picture from an address. A phone cannot show a drawing written into the address, so that is drawn with `react-native-svg`. */
export function Picture({
  src,
  alt,
  fit = "cover",
  style,
}: {
  src: string;
  /** What is seen. Empty says nothing. */
  alt?: string;
  fit?: "cover" | "contain";
  /** Of the box the picture fills. Without a size of its own it fills the one round it. */
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      accessible={Boolean(alt)}
      accessibilityRole={alt ? "image" : undefined}
      accessibilityLabel={alt || undefined}
      pointerEvents="none"
      style={[{ width: "100%", height: "100%", overflow: "hidden" }, style]}
    >
      {src.startsWith(SVG) ? (
        <SvgXml
          xml={decodeURIComponent(src.slice(SVG.length))}
          width="100%"
          height="100%"
          preserveAspectRatio={fit === "cover" ? "xMidYMid slice" : "xMidYMid meet"}
        />
      ) : (
        <Image
          source={{ uri: src }}
          resizeMode={fit}
          accessible={false}
          style={{ width: "100%", height: "100%" }}
        />
      )}
    </View>
  );
}
