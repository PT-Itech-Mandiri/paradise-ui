import * as React from "react";
import {
  KeyboardAvoidingView,
  ScrollView,
  Text,
  type TextProps,
  useWindowDimensions,
  View,
  type ViewProps,
} from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconX } from "@/registry/paradise/lib/icons";
import { arrives, openable, Shade, useShown } from "@/registry/paradise/lib/open";
import { Overlay } from "@/registry/paradise/lib/overlay";
import { letters, moves, useTheme } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";

const own = openable("Dialog");
/** A question or a short form over the page. What has more than a few fields belongs on a page or in a sheet. */
export const Dialog = own.Root;
export const DialogTrigger = own.Trigger;
export const DialogClose = own.Close;
const Title = React.createContext<string | undefined>(undefined);
const SIZE = { sm: 384, default: 512, lg: 672, xl: 896 };
/** From this width on the buttons stand beside each other. */
const WIDE = 640;

export function DialogContent({
  children,
  size = "default",
  closeLabel = "Close",
  showClose = true,
  style,
  ...props
}: ViewProps & { size?: keyof typeof SIZE; closeLabel?: string; showClose?: boolean }) {
  const t = useTheme();
  const { open, setOpen } = own.useOpen();
  const { shown, here } = useShown(open, t);
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const title = React.useId();
  const close = () => setOpen(false);
  return (
    <Overlay shown={shown} onClose={close} title={title}>
      <Shade here={here} onPress={close} />
      <KeyboardAvoidingView
        behavior="padding"
        pointerEvents="box-none"
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 16,
          paddingHorizontal: 16,
        }}
      >
        <Animated.View
          style={[
            moves(t, ["opacity", "transform"], t.time.pop),
            {
              width: "100%",
              maxWidth: Math.min(SIZE[size], window.width - 32),
              flexShrink: 1,
              borderRadius: t.radius.box,
              borderWidth: t.line.pop,
              borderColor: t.colors.edge,
              backgroundColor: t.colors.popover,
              boxShadow: t.shadow.pop,
            },
            arrives(t, here),
            style,
          ]}
          {...props}
        >
          <Title value={title}>{children}</Title>
          {showClose && (
            <View style={{ position: "absolute", top: 14, end: 14 }}>
              <Button
                variant="ghost"
                size="icon-sm"
                accessibilityLabel={closeLabel}
                haptic={null}
                onPress={close}
              >
                <IconX color={t.colors.mutedForeground} />
              </Button>
            </View>
          )}
        </Animated.View>
      </KeyboardAvoidingView>
    </Overlay>
  );
}
export function DialogHeader({ style, ...props }: ViewProps) {
  return (
    <View style={[{ gap: 4, padding: 24, paddingEnd: 56, paddingBottom: 12 }, style]} {...props} />
  );
}
export function DialogTitle({ style, ...props }: TextProps) {
  const t = useTheme();
  return (
    <Text
      nativeID={React.use(Title)}
      accessibilityRole="header"
      style={[letters(t, { size: 18, role: "title", lead: 1.25 }), style]}
      {...props}
    />
  );
}
export function DialogDescription({ style, ...props }: TextProps) {
  const t = useTheme();
  return (
    <Text
      style={[letters(t, { size: t.size.fsControl, ink: "mutedForeground", lead: 1.625 }), style]}
      {...props}
    />
  );
}
/** The part that scrolls when the screen is short. */
export function DialogBody({ style, ...props }: ViewProps) {
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={{ flexGrow: 0, flexShrink: 1 }}
      contentContainerStyle={[{ paddingHorizontal: 24, paddingVertical: 8 }, style]}
      {...props}
    />
  );
}
/** Under each other on a phone, with the last one on top, as on the web. */
export function DialogFooter({ style, ...props }: ViewProps) {
  const wide = useWindowDimensions().width >= WIDE;
  return (
    <View
      style={[
        {
          flexDirection: wide ? "row" : "column-reverse",
          justifyContent: "flex-end",
          gap: 8,
          padding: 24,
          paddingTop: 16,
        },
        style,
      ]}
      {...props}
    />
  );
}
