import * as React from "react";
import {
  Platform,
  ScrollView,
  type ScrollViewProps,
  type StyleProp,
  View,
  type ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useTheme, web } from "@/registry/paradise/lib/theme";

/** The phone's own scrolling with a thin bar of the theme, which shows while it moves or the mouse is over it. */
export function ScrollArea({
  children,
  label,
  horizontal = false,
  style,
  onScroll,
  ...props
}: Omit<ScrollViewProps, "style"> & { label?: string; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const room = useSharedValue(0);
  const all = useSharedValue(0);
  const at = useSharedValue(0);
  const seen = useSharedValue(0);
  const [over, setOver] = React.useState(false);
  const browser = Platform.OS === "web";
  const show = () => {
    seen.set(
      over || t.still
        ? 1
        : withSequence(
            withTiming(1, { duration: 0 }),
            withDelay(800, withTiming(0, { duration: t.time.fast })),
          ),
    );
  };
  const hover = (on: boolean) => {
    setOver(on);
    seen.set(withTiming(on ? 1 : 0, { duration: t.still ? 0 : t.time.fast }));
  };
  const rtl = t.rtl;
  const thumb = useAnimatedStyle(() => {
    const view = room.get();
    const content = all.get();
    if (content <= view + 1 || !view) return { opacity: 0 };
    // The bar keeps 2 points free at each end.
    const track = view - 4;
    const long = Math.max(24, (track * view) / content);
    const way = Math.min(Math.max(at.get() / (content - view), 0), 1) * (track - long);
    return horizontal
      ? { opacity: seen.get(), width: long, transform: [{ translateX: rtl ? -way : way }] }
      : { opacity: seen.get(), height: long, transform: [{ translateY: way }] };
  });
  return (
    <View
      style={[{ overflow: "hidden", minHeight: 0 }, style]}
      {...web({ onPointerEnter: () => hover(true), onPointerLeave: () => hover(false) })}
    >
      <ScrollView
        horizontal={horizontal}
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        overScrollMode="never"
        bounces={false}
        scrollEventThrottle={16}
        accessibilityLabel={label}
        // A browser scrolls what has the focus with its arrow keys.
        {...web({
          tabIndex: 0,
          role: label ? "region" : undefined,
          style: { overscrollBehavior: "contain", outlineColor: t.colors.ring, outlineOffset: -2 },
        })}
        onLayout={(e) =>
          room.set(horizontal ? e.nativeEvent.layout.width : e.nativeEvent.layout.height)
        }
        onContentSizeChange={(width, height) => all.set(horizontal ? width : height)}
        onScroll={(e) => {
          const { x, y } = e.nativeEvent.contentOffset;
          // From right to left a browser counts down from 0, and a phone counts from the far end.
          const from = browser ? Math.abs(x) : rtl ? all.get() - room.get() - x : x;
          at.set(horizontal ? from : y);
          show();
          onScroll?.(e);
        }}
        {...props}
      >
        {children}
      </ScrollView>
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            borderRadius: t.radius.bar,
            backgroundColor: t.colors.input,
          },
          horizontal ? { start: 2, bottom: 2, height: 6 } : { top: 2, end: 2, width: 6 },
          thumb,
        ]}
      />
    </View>
  );
}
