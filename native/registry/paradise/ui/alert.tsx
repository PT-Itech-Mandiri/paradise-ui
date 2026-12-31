import type * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import { dressed } from "@/registry/paradise/lib/children";
import { seen } from "@/registry/paradise/lib/colour";
import {
  IconAlertTriangle,
  IconCircleCheck,
  IconInfoCircle,
  IconX,
  IconXboxX,
} from "@/registry/paradise/lib/icons";
import { type Colour, letters, useTheme } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";

const TONE = {
  info: { back: "infoSoft", ink: "info", Icon: IconInfoCircle },
  success: { back: "successSoft", ink: "success", Icon: IconCircleCheck },
  warning: { back: "warningSoft", ink: "warning", Icon: IconAlertTriangle },
  destructive: { back: "destructiveSoft", ink: "destructive", Icon: IconXboxX },
} as const satisfies Record<string, { back: Colour; ink: Colour; Icon: unknown }>;
/** News about the page itself. `banner` runs from edge to edge above it. */
export function Alert({
  tone = "info",
  title,
  children,
  action,
  onClose,
  banner = false,
  style,
}: {
  tone?: keyof typeof TONE;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  onClose?: () => void;
  banner?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const { back, ink, Icon } = TONE[tone];
  const size = t.size.fsControl;
  const color = seen(t.colors.foreground, 0.85);
  return (
    <View
      accessibilityRole={tone === "destructive" ? "alert" : undefined}
      accessibilityLiveRegion={tone === "destructive" ? "assertive" : "polite"}
      style={[
        {
          flexDirection: "row",
          alignItems: banner ? "center" : "flex-start",
          gap: 12,
          borderColor: t.ink.fillLine,
          backgroundColor: t.colors[back],
        },
        banner
          ? {
              borderBottomWidth: t.line.control,
              paddingHorizontal: t.size.padBox,
              paddingVertical: 8,
            }
          : {
              borderWidth: t.line.control,
              borderRadius: Math.min(t.radius.box, 14),
              paddingHorizontal: 16,
              paddingVertical: 12,
            },
        style,
      ]}
    >
      <View style={{ marginTop: banner ? 0 : size * 0.05 }}>
        <Icon color={t.colors[ink]} size={size * 1.4} />
      </View>
      <View
        style={[
          { flex: 1, minWidth: 0 },
          banner && { flexDirection: "row", flexWrap: "wrap", columnGap: 8 },
        ]}
      >
        <Text style={letters(t, { size, weight: "600", lead: 1.5 })}>{title}</Text>
        {children != null &&
          dressed(children, { color, size: 18, text: letters(t, { size, lead: 1.5 }) })}
      </View>
      {action}
      {onClose && (
        <Button
          variant="ghost"
          size="icon-sm"
          accessibilityLabel="Dismiss"
          haptic={null}
          onPress={onClose}
          style={{ marginVertical: -4, marginEnd: -6 }}
        >
          <IconX />
        </Button>
      )}
    </View>
  );
}
