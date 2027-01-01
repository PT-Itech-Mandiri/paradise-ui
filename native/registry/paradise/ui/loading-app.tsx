import { View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { mix, seen } from "@/registry/paradise/lib/colour";
import { LoadingGround, type LoadingProps, useRoom } from "@/registry/paradise/lib/loading";
import { useTheme } from "@/registry/paradise/lib/theme";

const BREATH = { "0%": { opacity: 1 }, "50%": { opacity: 0.5 }, "100%": { opacity: 1 } };
const MENU = [84, 64, 104, 72, 92];
const ROWS: [number, number][] = [
  [46, 62],
  [58, 48],
  [38, 70],
  [52, 56],
  [44, 40],
  [60, 64],
  [36, 52],
];

/** The frame of the app in grey, in the sizes of the sidebar and the top bar. When the app is ready it fades into it. */
export function LoadingApp(props: Omit<LoadingProps, "logo" | "value">) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [room, onLayout] = useRoom();
  const side = room.width >= 768;
  const roomy = room.width >= 640;
  const pad = roomy ? 24 : 16;
  const tone = seen(t.colors.foreground, 0.11);
  const onSide = seen(t.colors.sidebarForeground, 0.2);
  const breathes = {
    animationName: BREATH,
    animationDuration: t.still ? 4000 : 1900,
    animationIterationCount: "infinite",
    animationTimingFunction: "ease-in-out",
  } as const;
  const bone = (width: number | `${number}%`, height = 12, color = tone) => (
    <View
      style={{
        width,
        height,
        borderRadius: t.radius.item,
        backgroundColor: color,
        maxWidth: "100%",
      }}
    />
  );
  const row = t.size.hMd + 8;
  return (
    <LoadingGround {...props}>
      <View onLayout={onLayout} style={{ flex: 1, flexDirection: "row" }}>
        {side && (
          <View
            style={{
              width: 240,
              padding: 12,
              paddingTop: 12 + insets.top,
              backgroundColor: t.colors.sidebar,
            }}
          >
            <Animated.View
              style={[
                {
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  height: t.size.hMd,
                  paddingHorizontal: 6,
                  marginBottom: 24,
                },
                breathes,
              ]}
            >
              {bone(32, 32, onSide)}
              {bone(112, 12, onSide)}
            </Animated.View>
            {MENU.map((width, i) => (
              <View
                key={width}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  height: 36,
                  marginTop: 2,
                  paddingHorizontal: 10,
                  borderRadius: Math.min(t.radius.control, 12),
                  backgroundColor: i === 0 ? t.colors.sidebarAccent : undefined,
                }}
              >
                {bone(20, 20, onSide)}
                {bone(width, 12, onSide)}
              </View>
            ))}
          </View>
        )}
        <View style={{ flex: 1, minWidth: 0 }}>
          <Animated.View
            style={[
              {
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                height: t.size.hMd + 20 + insets.top,
                paddingTop: insets.top,
                paddingHorizontal: pad,
                borderBottomWidth: 1,
                borderColor: t.colors.border,
              },
              breathes,
            ]}
          >
            {bone(28, 28)}
            {bone(140, 28)}
            <View style={{ marginStart: "auto" }}>{bone(28, 28)}</View>
          </Animated.View>
          <View
            style={{
              width: "100%",
              maxWidth: 1280,
              alignSelf: "center",
              padding: pad,
              gap: t.size.gapBox,
            }}
          >
            <Animated.View style={[{ gap: 12, paddingVertical: 4 }, breathes]}>
              {bone(220, 26)}
              {bone(320)}
            </Animated.View>
            <View
              style={{
                overflow: "hidden",
                borderWidth: 1,
                borderColor: t.colors.border,
                borderRadius: t.radius.box,
                backgroundColor: t.colors.card,
              }}
            >
              {ROWS.map(([first, second], i) => (
                <View
                  key={i}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 24,
                    height: i ? row : row * 0.88,
                    paddingHorizontal: 16,
                    borderTopWidth: i ? 1 : 0,
                    borderColor: t.colors.border,
                    backgroundColor: i ? undefined : mix(t.colors.foreground, 0.04, t.colors.card),
                  }}
                >
                  <Animated.View style={[{ flex: 1 }, breathes]}>{bone(`${first}%`)}</Animated.View>
                  <Animated.View style={[{ flex: 1.5 }, breathes]}>
                    {bone(`${second}%`)}
                  </Animated.View>
                  {roomy && (
                    <>
                      <Animated.View style={breathes}>{bone(90)}</Animated.View>
                      <Animated.View style={breathes}>{bone(70)}</Animated.View>
                    </>
                  )}
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    </LoadingGround>
  );
}
