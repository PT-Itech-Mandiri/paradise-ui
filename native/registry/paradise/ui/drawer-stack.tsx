import * as React from "react";
import { Pressable, type StyleProp, Text, View, type ViewStyle } from "react-native";
import { GestureDetector, ScrollView, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { dressed, useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { DEEP, housingOf, roundOf } from "@/registry/paradise/lib/paint";
import { bounce } from "@/registry/paradise/lib/spring";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

export type DrawerItem = { id: string; label: string; note?: string; children: React.ReactNode };
const FRONT = 56;
const RUN = { stiffness: 250, damping: 32 };

function One({
  item,
  at,
  open,
  below,
  room,
  onTurn,
}: {
  item: DrawerItem;
  at: number;
  open: boolean;
  /** An open one above it has pushed this one down. */
  below: boolean;
  room: number;
  onTurn: (open: boolean) => void;
}) {
  const t = useTheme();
  const { still } = t;
  const housing = housingOf(t);
  // Where this drawer is, and how far its tray has come out from under it.
  const place = useSharedValue(below ? room : 0);
  const run = useSharedValue(open ? 1 : 0);
  const from = React.useRef(0);
  const pulled = React.useRef(open ? 1 : 0);
  const [out, setOut] = React.useState(false);
  React.useEffect(() => {
    place.set(bounce(below ? room : 0, RUN, still));
  }, [below, room, still, place]);
  React.useEffect(() => {
    pulled.current = open ? 1 : 0;
    run.set(bounce(open ? 1 : 0, RUN, still));
  }, [open, still, run]);
  const turn = (to: boolean) => {
    run.set(bounce(to ? 1 : 0, RUN, still));
    setOut(false);
    if (to === open) return feel("stop");
    feel(to ? "on" : "off");
    onTurn(to);
  };
  const pan = usePanGesture({
    runOnJS: true,
    activeOffsetY: [-8, 8],
    failOffsetX: [-20, 20],
    onActivate: () => {
      from.current = pulled.current;
      setOut(true);
    },
    onUpdate: (e) => {
      // While a hand pulls, the tray comes with it. The ones below make room once it is let go.
      pulled.current = Math.max(0, Math.min(1, from.current + e.translationY / room));
      run.set(pulled.current);
    },
    onDeactivate: (e) => turn(pulled.current + e.velocityY / room / 6 > (open ? 0.75 : 0.25)),
  });
  const moved = useAnimatedStyle(() => ({ transform: [{ translateY: place.get() }] }));
  const tray = useAnimatedStyle(() => ({
    opacity: run.get() < 0.01 ? 0 : 1,
    transform: [{ translateY: (Math.min(1, run.get()) - 1) * room }],
  }));
  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        {
          position: "absolute",
          start: 0,
          end: 0,
          top: at * FRONT,
          height: FRONT + room,
          zIndex: 20 - at,
        },
        moved,
      ]}
    >
      <View
        pointerEvents={open ? "box-none" : "none"}
        accessibilityElementsHidden={!open}
        importantForAccessibility={open ? "auto" : "no-hide-descendants"}
        aria-hidden={!open}
        style={{
          position: "absolute",
          start: 6,
          end: 6,
          top: FRONT - 6,
          height: room + 4,
          overflow: "hidden",
        }}
      >
        <Animated.View
          accessibilityLabel={item.label}
          {...web({ role: "region" })}
          style={[
            {
              height: "100%",
              padding: 8,
              paddingTop: 10,
              borderBottomStartRadius: 8,
              borderBottomEndRadius: 8,
              backgroundColor: housing.slot,
              boxShadow: DEEP,
            },
            tray,
          ]}
        >
          {(open || out) && (
            <ScrollView
              nestedScrollEnabled
              style={{ borderRadius: 4, backgroundColor: t.colors.card }}
              contentContainerStyle={{ paddingHorizontal: 14, paddingVertical: 12 }}
            >
              {dressed(item.children, {
                color: t.colors.cardForeground,
                size: 14,
                text: letters(t, { size: 14, ink: "cardForeground" }),
              })}
            </ScrollView>
          )}
        </Animated.View>
      </View>
      <GestureDetector gesture={pan} touchAction="pan-x">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={item.note ? `${item.label}, ${item.note}` : item.label}
          aria-expanded={open}
          onPress={() => turn(!open)}
          style={[
            {
              height: FRONT - 3,
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              paddingHorizontal: 14,
              borderRadius: roundOf(t, 0.8, 3, 8),
              backgroundColor: housing.body,
              boxShadow: `inset 0px -3px 0px 0px ${housing.dim}, 0px 2px 3px 0px rgba(0, 0, 0, 0.28)`,
            },
            web({ outlineColor: t.colors.ring, outlineOffset: -2, cursor: "grab" }),
          ]}
        >
          {/* A card in a frame, as on an archive */}
          <View
            style={{
              flexShrink: 1,
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 3,
              backgroundColor: t.colors.card,
              boxShadow: "0px 0px 0px 2px #7b8089",
            }}
          >
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.4}
              style={letters(t, { size: 14, weight: "700", ink: "cardForeground" })}
            >
              {item.label}
            </Text>
          </View>
          {item.note ? (
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.4}
              style={[letters(t, { size: 12, weight: "600" }), { flexShrink: 1, opacity: 0.75 }]}
            >
              {item.note}
            </Text>
          ) : null}
          {/* The grip */}
          <View
            style={{
              marginStart: "auto",
              width: 64,
              height: 15,
              borderTopStartRadius: 3,
              borderTopEndRadius: 3,
              borderBottomStartRadius: 9,
              borderBottomEndRadius: 9,
              backgroundColor: "#5d626a",
              boxShadow: "inset 0px -4px 0px 0px #42464d, 0px 3px 4px 0px rgba(0, 0, 0, 0.3)",
            }}
          />
        </Pressable>
      </GestureDetector>
    </Animated.View>
  );
}

/**
 * Drawers on rails: pull one out or tap it, and the one that was open goes back. The cabinet is as high as it will ever get,
 * so nothing on the page moves. Long content scrolls inside its tray.
 */
export function DrawerStack({
  label,
  items,
  value: given,
  defaultValue = null,
  onValueChange,
  room = 168,
  style,
}: {
  label: string;
  items: readonly DrawerItem[];
  /** The one that is open. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string | null) => void;
  /** How deep a tray is. */
  room?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [open, set] = useKept<string | null>(given, defaultValue, onValueChange);
  const at = items.findIndex((i) => i.id === open);
  const housing = housingOf(t);
  return (
    <View
      accessibilityLabel={label}
      {...web({ role: "group" })}
      style={[
        {
          width: "100%",
          maxWidth: 448,
          padding: 10,
          borderRadius: roundOf(t, 1.2, 4, 14),
          ...housing.plate,
        },
        style,
      ]}
    >
      <View
        style={{
          height: items.length * FRONT + room + 4,
          overflow: "hidden",
          borderRadius: roundOf(t, 0.8, 3, 9),
          backgroundColor: housing.slot,
          boxShadow: DEEP,
        }}
      >
        <View style={{ position: "absolute", start: 4, end: 4, top: 4, bottom: 0 }}>
          {items.map((item, i) => (
            <One
              key={item.id}
              item={item}
              at={i}
              open={item.id === open}
              below={at >= 0 && i > at}
              room={room}
              onTurn={(to) => set(to ? item.id : null)}
            />
          ))}
        </View>
      </View>
    </View>
  );
}
