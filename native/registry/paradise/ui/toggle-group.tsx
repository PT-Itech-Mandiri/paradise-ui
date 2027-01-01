import * as React from "react";
import { type LayoutRectangle, View, type ViewProps } from "react-native";
import Animated from "react-native-reanimated";
import { useKept } from "@/registry/paradise/lib/children";
import { useRove } from "@/registry/paradise/lib/rove";
import { moves, useTheme, web } from "@/registry/paradise/lib/theme";
import { ToggleGroupContext } from "@/registry/paradise/ui/toggle";

const PAD = 2;
/** Toggles in a row. `multiple` lets more than one be on. */
export function ToggleGroup<Value extends string>({
  value: given,
  defaultValue = [],
  onValueChange,
  multiple = false,
  disabled = false,
  orientation = "horizontal",
  accessibilityLabel,
  style,
  children,
  ...props
}: ViewProps & {
  value?: readonly Value[];
  defaultValue?: readonly Value[];
  onValueChange?: (value: Value[]) => void;
  multiple?: boolean;
  disabled?: boolean;
  orientation?: "horizontal" | "vertical";
}) {
  const t = useTheme();
  const [on, set] = useKept<readonly string[]>(given, defaultValue, (v) =>
    onValueChange?.(v as Value[]),
  );
  const [boxes, setBoxes] = React.useState<Record<string, LayoutRectangle>>({});
  const [wide, setWide] = React.useState(0);
  const ref = React.useRef<React.ComponentRef<typeof View>>(null);
  const vertical = orientation === "vertical";
  useRove(ref, vertical, t.rtl);
  const place = React.useCallback((value: string, box: LayoutRectangle) => {
    setBoxes((all) => {
      const was = all[value];
      return was &&
        was.x === box.x &&
        was.y === box.y &&
        was.width === box.width &&
        was.height === box.height
        ? all
        : { ...all, [value]: box };
    });
  }, []);
  const mark = on.length === 1 ? boxes[on[0]!] : undefined;
  const glides = !!mark && wide > 0;
  const [placed, setPlaced] = React.useState(false);
  React.useEffect(() => setPlaced(glides), [glides]);
  const line = t.line.control;
  return (
    <ToggleGroupContext
      value={{
        on,
        disabled,
        glides,
        place,
        toggle: (value) =>
          set(
            on.includes(value)
              ? on.filter((v) => v !== value)
              : multiple
                ? [...on, value]
                : [value],
          ),
      }}
    >
      <View
        ref={ref}
        accessibilityLabel={accessibilityLabel}
        {...web({ role: "group" })}
        onLayout={(e) => setWide(e.nativeEvent.layout.width)}
        style={[
          {
            alignSelf: "flex-start",
            maxWidth: "100%",
            flexDirection: vertical ? "column" : "row",
            alignItems: "center",
            gap: 2,
            padding: PAD,
            borderRadius: t.radius.control + 3,
            borderWidth: line,
            borderColor: t.colors.edge,
            backgroundColor: t.colors.card,
          },
          style,
        ]}
        {...props}
      >
        {glides && (
          <Animated.View
            pointerEvents="none"
            style={[
              placed && moves(t, ["transform", "width", "height"], t.time.pop),
              {
                position: "absolute",
                top: 0,
                start: 0,
                width: mark.width,
                height: mark.height,
                borderRadius: t.radius.control,
                borderWidth: line,
                borderColor: t.colors.link,
                backgroundColor: t.colors.accent,
                boxShadow: t.shadow.well,
                // The layout counts from the left, `start` from the side the app reads from.
                transform: [
                  {
                    translateX: t.rtl ? -(wide - mark.x - mark.width - line) : mark.x - line,
                  },
                  { translateY: mark.y - line },
                ],
              },
            ]}
          />
        )}
        {children}
      </View>
    </ToggleGroupContext>
  );
}
