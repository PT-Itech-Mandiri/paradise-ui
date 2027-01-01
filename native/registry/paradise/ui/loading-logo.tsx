import { View } from "react-native";
import Animated from "react-native-reanimated";
import {
  LoadingGround,
  type LoadingProps,
  partOf,
  ShortBar,
  useLeaving,
} from "@/registry/paradise/lib/loading";

/** Your logo over a short bar. When the app is ready it comes towards you and dissolves. */
export function LoadingLogo({ logo, ...props }: LoadingProps) {
  const leaving = useLeaving(props.done);
  return (
    <LoadingGround {...props}>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Animated.View
          style={[{ alignItems: "center", gap: 20 }, leaving({ scale: 2.4, opacity: 0 }, 300, 0)]}
        >
          <View style={{ height: 48, justifyContent: "center" }}>{logo}</View>
          <ShortBar part={partOf(props.value, props.done)} />
        </Animated.View>
      </View>
    </LoadingGround>
  );
}
