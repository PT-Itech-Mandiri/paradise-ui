import * as React from "react";
import {
  type GestureResponderEvent,
  Linking,
  Platform,
  Text,
  View,
  type ViewProps,
} from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { dressed, drawAs } from "@/registry/paradise/lib/children";
import { Press } from "@/registry/paradise/lib/press";
import { useSide } from "@/registry/paradise/lib/side";
import { letters, moves, useTheme, web } from "@/registry/paradise/lib/theme";
import { CountBadge } from "@/registry/paradise/ui/badge";

const PAD = 6;
const GAP = 4;
/** True once the mark that glides is drawn, so the open place leaves its own ground to it. */
const Glides = React.createContext(false);
/**
 * The places of an app at the foot of a phone, three to five of them. It stays when the page moves and keeps clear of the
 * home line. Put `BottomBarSpace` at the end of the page, so that nothing ends up behind it.
 */
export function BottomBar({
  label = "Main",
  fixed = true,
  safe = fixed,
  style,
  children,
  ...props
}: ViewProps & {
  label?: string;
  /** Say false to place it yourself, as in a frame of its own. */
  fixed?: boolean;
  /** Keeps clear of the home line. As `fixed` unless you say. */
  safe?: boolean;
}) {
  const t = useTheme();
  const side = useSide();
  const insets = useSafeAreaInsets();
  const [width, setWidth] = React.useState(0);
  const places = React.Children.toArray(children).filter(
    React.isValidElement<{ active?: boolean }>,
  );
  const at = places.findIndex((p) => p.props.active);
  const one = (width - PAD * 2 - GAP * (places.length - 1)) / places.length;
  const glides = at >= 0 && one > 0;
  return (
    <View
      accessibilityLabel={label}
      {...web({ role: "navigation" })}
      style={[
        {
          borderTopWidth: 1,
          borderColor: side.border,
          backgroundColor: side.back,
          paddingBottom: safe ? insets.bottom : 0,
          paddingStart: safe ? insets.left : 0,
          paddingEnd: safe ? insets.right : 0,
        },
        fixed && { position: "absolute", start: 0, end: 0, bottom: 0, zIndex: 20 },
        fixed && web({ position: "fixed" }),
        style,
      ]}
      {...props}
    >
      <View
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={{ flexDirection: "row", alignItems: "stretch", gap: GAP, padding: PAD }}
      >
        {glides && (
          <Animated.View
            pointerEvents="none"
            style={[
              moves(t, ["transform", "width"], t.time.pop),
              {
                position: "absolute",
                top: PAD,
                bottom: PAD,
                start: PAD,
                width: one,
                borderRadius: Math.min(t.radius.control, 12),
                backgroundColor: side.primary,
                transform: [{ translateX: (t.rtl ? -1 : 1) * at * (one + GAP) }],
              },
            ]}
          />
        )}
        <Glides value={glides}>{children}</Glides>
      </View>
    </View>
  );
}
/** A place. Take `onPress` to go through a router, or `href`. */
export function BottomBarItem({
  icon,
  active = false,
  badge,
  badgeLabel = "new",
  href,
  onPress,
  render,
  children,
  style,
  ...props
}: Omit<React.ComponentProps<typeof Press>, "children" | "onPress" | "style"> & {
  icon: React.ReactNode;
  active?: boolean;
  /** A number waiting there. Nothing at 0. */
  badge?: number;
  /** Read out after the number. */
  badgeLabel?: string;
  href?: string;
  /** `preventDefault()` keeps it from following `href`. */
  onPress?: (e: GestureResponderEvent) => void;
  render?: React.ReactElement;
  children: string;
  style?: ViewProps["style"];
}) {
  const t = useTheme();
  const side = useSide();
  const glides = React.use(Glides);
  const color = active ? side.primaryInk : side.ink;
  const press = (e?: unknown) => {
    const event = e as GestureResponderEvent | undefined;
    if (event) onPress?.(event);
    // A browser follows the address by itself.
    if (Platform.OS !== "web" && href && !event?.defaultPrevented)
      void Linking.openURL(href).catch(() => {});
  };
  const inside = (
    <>
      <View>
        {dressed(icon, { color, size: 22, text: letters(t) })}
        {!!badge && (
          <CountBadge
            count={badge}
            label={badgeLabel}
            style={{ position: "absolute", top: -8, start: 14 }}
          />
        )}
      </View>
      <Text
        numberOfLines={1}
        // A bar cannot grow for ever. The page above it can.
        maxFontSizeMultiplier={1.4}
        style={[
          letters(t, { size: t.size.fsSmall, weight: active ? "700" : "500", lead: 1.25 }),
          { color, maxWidth: "100%" },
        ]}
      >
        {children}
      </Text>
    </>
  );
  if (render) return drawAs(render, render, { children: inside, onPress: press });
  return (
    <Press
      accessibilityRole="link"
      accessibilityLabel={badge ? `${children}, ${badge} ${badgeLabel}` : children}
      aria-selected={active}
      haptic={active ? null : "tick"}
      onPress={press}
      look={active ? undefined : { backgroundColor: side.accent }}
      {...web({ "aria-current": active ? "page" : undefined, "aria-selected": undefined, href })}
      style={[
        {
          flex: 1,
          minWidth: 0,
          minHeight: 56,
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
          paddingHorizontal: 4,
          borderRadius: Math.min(t.radius.control, 12),
          backgroundColor: active && !glides ? side.primary : "transparent",
        },
        web({ outlineColor: active ? side.primaryInk : side.ring, outlineOffset: -2 }),
        style,
      ]}
      {...props}
    >
      {inside}
    </Press>
  );
}
/** As tall as the bar, for the end of the page. */
export function BottomBarSpace() {
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ height: 56 + PAD * 2 + 1 + insets.bottom, flexShrink: 0 }}
    />
  );
}
