import * as React from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";
import {
  GestureDetector,
  usePanGesture,
  useTapGesture,
  useSimultaneousGestures,
} from "react-native-gesture-handler";
import { useKept } from "@/registry/paradise/lib/children";
import { IconArrowsHorizontal } from "@/registry/paradise/lib/icons";
import { Picture } from "@/registry/paradise/lib/picture";
import { useTheme, web } from "@/registry/paradise/lib/theme";
import { Badge } from "@/registry/paradise/ui/badge";

export type ComparePicture = { src: string; alt: string; label?: string };
const HANDLE = 44;

/**
 * Two pictures of the same size, one over the other, and a line between them that is moved by finger, mouse or the arrow keys.
 * `value` is how much of the first one shows, from 0 to 100.
 */
export function ImageCompare({
  before,
  after,
  value,
  defaultValue = 50,
  onValueChange,
  label = "Compare the two pictures",
  disabled = false,
  style,
}: {
  before: ComparePicture;
  after: ComparePicture;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  label?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const [kept, setKept] = useKept(value, defaultValue, onValueChange);
  const at = Math.min(100, Math.max(0, kept));
  const [wide, setWide] = React.useState(0);
  const [held, setHeld] = React.useState(false);
  const set = (next: number) => {
    const to = Math.min(100, Math.max(0, Math.round(next)));
    if (!disabled && to !== at) setKept(to);
  };
  // `x` is from the left of the box. The first picture shows from the start of it.
  const to = (x: number) => wide && set(((t.rtl ? wide - x : x) / wide) * 100);
  const pan = usePanGesture({
    testID: "compare",
    enabled: !disabled,
    runOnJS: true,
    activeOffsetX: [-4, 4],
    failOffsetY: [-14, 14],
    onActivate: (e) => {
      setHeld(true);
      to(e.x);
    },
    onUpdate: (e) => to(e.x),
    onFinalize: () => setHeld(false),
  });
  const tap = useTapGesture({
    enabled: !disabled,
    runOnJS: true,
    onActivate: (e) => to(e.x),
  });
  const both = useSimultaneousGestures(pan, tap);
  const part = `${at}%` as const;
  return (
    <GestureDetector gesture={both} touchAction="pan-y">
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{
          min: 0,
          max: 100,
          now: Math.round(at),
          text: `${Math.round(at)}% of the first picture`,
        }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) =>
          set(at + (e.nativeEvent.actionName === "increment" ? 10 : -10))
        }
        aria-disabled={disabled || undefined}
        onLayout={(e) => setWide(e.nativeEvent.layout.width)}
        {...web({
          role: "slider",
          tabIndex: disabled ? -1 : 0,
          "aria-valuemin": 0,
          "aria-valuemax": 100,
          "aria-valuenow": Math.round(at),
          "aria-valuetext": `${Math.round(at)}% of the first picture`,
          onKeyDown: (e: { key: string; preventDefault: () => void }) => {
            const way = t.rtl ? -1 : 1;
            const next = {
              ArrowLeft: at - way,
              ArrowRight: at + way,
              ArrowUp: at + 1,
              ArrowDown: at - 1,
              PageUp: at + 10,
              PageDown: at - 10,
              Home: 0,
              End: 100,
            }[e.key];
            if (next === undefined) return;
            e.preventDefault();
            set(next);
          },
        })}
        style={[
          {
            alignSelf: "stretch",
            aspectRatio: 16 / 9,
            overflow: "hidden",
            borderRadius: t.radius.box,
            borderWidth: 1,
            borderColor: t.colors.edge,
            backgroundColor: t.colors.muted,
          },
          web({
            outlineColor: t.colors.ring,
            outlineOffset: 2,
            userSelect: "none",
            cursor: "ew-resize",
          }),
          style,
        ]}
      >
        <Picture src={after.src} alt={after.alt} />
        <View
          testID="image-compare-before"
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            start: 0,
            width: part,
            overflow: "hidden",
          }}
        >
          <View
            style={{ position: "absolute", top: 0, bottom: 0, start: 0, width: wide || "100%" }}
          >
            <Picture src={before.src} alt={before.alt} />
          </View>
        </View>
        {before.label && (
          <Badge style={{ position: "absolute", top: 8, start: 8 }}>{before.label}</Badge>
        )}
        {after.label && (
          <Badge style={{ position: "absolute", top: 8, end: 8 }}>{after.label}</Badge>
        )}
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            // The handle stays inside the box at both ends.
            start: wide ? ((wide - 2 - HANDLE) * at) / 100 : 0,
            width: HANDLE,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              width: 2,
              backgroundColor: t.colors.primary,
            }}
          />
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: t.line.control,
              borderColor: t.colors.edge,
              backgroundColor: t.colors.popover,
              boxShadow: t.shadow.control,
              transform: [{ scale: held && !t.still ? t.press.scale : 1 }],
            }}
          >
            <IconArrowsHorizontal color={t.colors.popoverForeground} size={18} />
          </View>
        </View>
      </View>
    </GestureDetector>
  );
}
