import * as React from "react";
import { ScrollView, Text, type TextProps, type ViewProps } from "react-native";
import { type Align, Floating, type Side } from "@/registry/paradise/lib/anchor";
import { drawAs } from "@/registry/paradise/lib/children";
import { openable } from "@/registry/paradise/lib/open";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";

const own = openable("Popover");
const Anchor = React.createContext<React.RefObject<unknown> | null>(null);
const Title = React.createContext<string | undefined>(undefined);
/** A little more beside a button. */
export function Popover(props: React.ComponentProps<typeof own.Root>) {
  const anchor = React.useRef<unknown>(null);
  return (
    <Anchor value={anchor}>
      <own.Root {...props} />
    </Anchor>
  );
}
export function PopoverTrigger({
  render,
  onPress,
  children,
}: {
  render?: React.ReactElement;
  onPress?: () => void;
  children?: React.ReactNode;
}) {
  const { open, setOpen } = own.useOpen();
  const anchor = React.use(Anchor);
  return drawAs(render, <Button variant="outline" />, {
    children,
    ref: anchor,
    "aria-expanded": open,
    ...web({ "aria-haspopup": "dialog" }),
    onPress: (e) => {
      const el = (e as { currentTarget?: unknown } | undefined)?.currentTarget;
      if (anchor && el) anchor.current = el;
      onPress?.();
      setOpen(!open);
    },
  });
}
export const PopoverClose = own.Close;
export function PopoverContent({
  side = "bottom",
  align = "center",
  sideOffset = 8,
  children,
  style,
  ...props
}: ViewProps & { side?: Side; align?: Align; sideOffset?: number }) {
  const t = useTheme();
  const { open, setOpen } = own.useOpen();
  const anchor = React.use(Anchor)!;
  const title = React.useId();
  return (
    <Floating
      modal
      open={open}
      anchor={anchor}
      onClose={() => setOpen(false)}
      side={side}
      align={align}
      gap={sideOffset}
      title={title}
      style={[
        {
          width: 288,
          borderRadius: t.radius.pop,
          borderWidth: t.line.pop,
          borderColor: t.colors.edge,
          backgroundColor: t.colors.popover,
          boxShadow: t.shadow.pop,
        },
        style,
      ]}
      {...props}
    >
      <ScrollView
        bounces={false}
        keyboardShouldPersistTaps="handled"
        style={{ flexGrow: 0, flexShrink: 1 }}
        contentContainerStyle={{ padding: 16, alignItems: "flex-start" }}
      >
        <Title value={title}>{children}</Title>
      </ScrollView>
    </Floating>
  );
}
export function PopoverTitle({ style, ...props }: TextProps) {
  const t = useTheme();
  return (
    <Text
      nativeID={React.use(Title)}
      accessibilityRole="header"
      style={[
        letters(t, { size: t.size.fsControl, role: "title", ink: "popoverForeground" }),
        { marginBottom: 4 },
        style,
      ]}
      {...props}
    />
  );
}
export function PopoverText({ style, ...props }: TextProps) {
  const t = useTheme();
  return (
    <Text
      style={[letters(t, { size: t.size.fsControl, ink: "mutedForeground" }), style]}
      {...props}
    />
  );
}
