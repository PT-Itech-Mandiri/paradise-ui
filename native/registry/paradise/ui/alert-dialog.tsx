import * as React from "react";
import { ScrollView, Text, useWindowDimensions, View, type ViewProps } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { dressed } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { arrives, openable, Shade, useShown } from "@/registry/paradise/lib/open";
import { Overlay } from "@/registry/paradise/lib/overlay";
import { letters, moves, useTheme, web } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { DialogFooter } from "@/registry/paradise/ui/dialog";

const own = openable("AlertDialog");
/** Asks before something that cannot be undone. A finger beside it does not close it. */
export const AlertDialog = own.Root;
export const AlertDialogTrigger = own.Trigger;

export function AlertDialogContent({
  title,
  children,
  cancel = "Cancel",
  action,
  onAction,
  danger = false,
  icon,
  style,
  ...props
}: ViewProps & {
  title: string;
  cancel?: string;
  /** Say what happens: "Delete order", not "Yes". */
  action: string;
  onAction?: () => void;
  danger?: boolean;
  icon?: React.ReactNode;
}) {
  const t = useTheme();
  const { open, setOpen } = own.useOpen();
  const { shown, here } = useShown(open, t);
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const id = React.useId();
  // A finger beside it makes it give a little, so it is seen that it waits for an answer.
  const [nudged, setNudged] = React.useState(false);
  React.useEffect(() => {
    if (!nudged) return;
    const back = setTimeout(() => setNudged(false), t.time.fast);
    return () => clearTimeout(back);
  }, [nudged, t.time.fast]);
  const words = letters(t, { size: t.size.fsControl, ink: "mutedForeground", lead: 1.625 });
  const text = React.Children.toArray(children).every((n) => typeof n !== "object");
  const close = () => setOpen(false);
  return (
    <Overlay shown={shown} onClose={close} title={id}>
      <Shade
        here={here}
        onPress={() => {
          if (t.still) return;
          feel("stop");
          setNudged(true);
        }}
      />
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 16,
          paddingHorizontal: 16,
          pointerEvents: "box-none",
        }}
      >
        <Animated.View
          {...web({ role: "alertdialog", "aria-labelledby": id })}
          style={[
            moves(t, ["opacity", "transform"], t.time.pop),
            {
              width: "100%",
              maxWidth: Math.min(448, window.width - 32),
              flexShrink: 1,
              borderRadius: t.radius.box,
              borderWidth: t.line.pop,
              borderColor: t.colors.edge,
              backgroundColor: t.colors.popover,
              boxShadow: t.shadow.pop,
            },
            arrives(t, here),
            nudged && { transform: [{ scale: 0.98 }] },
            style,
          ]}
          {...props}
        >
          <ScrollView
            style={{ flexGrow: 0, flexShrink: 1 }}
            contentContainerStyle={{ padding: 24, gap: 16 }}
          >
            <View style={{ flexDirection: "row", gap: 16 }}>
              {icon && (
                <View
                  style={{
                    width: 44,
                    height: 44,
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: t.radius.control,
                    backgroundColor: t.colors[danger ? "destructiveSoft" : "infoSoft"],
                  }}
                >
                  {dressed(icon, {
                    color: t.colors[danger ? "destructive" : "info"],
                    size: 24,
                    text: words,
                  })}
                </View>
              )}
              <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
                <Text
                  nativeID={id}
                  accessibilityRole="header"
                  style={letters(t, { size: 18, role: "title", lead: 1.25 })}
                >
                  {title}
                </Text>
                {text ? <Text style={words}>{children}</Text> : children}
              </View>
            </View>
            <DialogFooter style={{ padding: 0, paddingTop: 0 }}>
              <Button variant="outline" onPress={close}>
                {cancel}
              </Button>
              <Button
                variant={danger ? "destructive" : "default"}
                onPress={() => {
                  close();
                  onAction?.();
                }}
              >
                {action}
              </Button>
            </DialogFooter>
          </ScrollView>
        </Animated.View>
      </View>
    </Overlay>
  );
}
