import * as React from "react";
import {
  type GestureResponderEvent,
  Linking,
  Platform,
  Text,
  type TextProps,
  type ViewProps,
} from "react-native";
import { type Box, Floating, type Side } from "@/registry/paradise/lib/anchor";
import type { OpenProps } from "@/registry/paradise/lib/open";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { useTheme, web } from "@/registry/paradise/lib/theme";

const Context = React.createContext<{
  open: boolean;
  /** After a moment, so that a mouse that only passes opens nothing. */
  ask: (open: boolean, wait: number, point?: Box) => void;
  anchor: React.RefObject<unknown>;
  point?: Box;
} | null>(null);
function useCard() {
  const c = React.use(Context);
  if (!c) throw new Error("This belongs inside a PreviewCard");
  return c;
}
const OPEN = 600;
const CLOSE = 300;
/** What is behind a link, for those who rest the mouse on it, or press it long on a phone. */
export function PreviewCard({ open, defaultOpen = false, onOpenChange, children }: OpenProps) {
  const [now, setOpen] = useKept(open, defaultOpen, onOpenChange);
  const [point, setPoint] = React.useState<Box>();
  const anchor = React.useRef<unknown>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const ask = (next: boolean, wait: number, at?: Box) => {
    clearTimeout(timer.current);
    const go = () => {
      if (next) setPoint(at);
      if (next !== now) setOpen(next);
    };
    if (wait) timer.current = setTimeout(go, wait);
    else go();
  };
  return <Context value={{ open: now, ask, anchor, point }}>{children}</Context>;
}
export function PreviewCardTrigger({
  href,
  onPress,
  style,
  ...props
}: TextProps & { href?: string }) {
  const t = useTheme();
  const c = useCard();
  const [over, setOver] = React.useState(false);
  // A piece of a sentence cannot be measured on a phone, so the card opens by the finger.
  const hold = (e?: GestureResponderEvent) => {
    feel("tick");
    const { pageX = 0, pageY = 0 } = e?.nativeEvent ?? {};
    c.ask(true, 0, { x: pageX, y: pageY - 16, width: 0, height: 32 });
  };
  const browser = Platform.OS === "web";
  return (
    <Text
      ref={c.anchor as never}
      accessibilityRole="link"
      aria-expanded={c.open}
      onPress={(e) => {
        onPress?.(e);
        // A browser follows the address by itself.
        if (browser) c.ask(false, 0);
        else if (href) void Linking.openURL(href).catch(() => {});
      }}
      {...(!browser && {
        onLongPress: hold,
        accessibilityActions: [{ name: "longpress", label: "Show preview" }],
        onAccessibilityAction: () => hold(),
      })}
      {...web({
        href,
        tabIndex: 0,
        onMouseEnter: () => {
          setOver(true);
          c.ask(true, OPEN);
        },
        onMouseLeave: () => {
          setOver(false);
          c.ask(false, CLOSE);
        },
        onFocus: () => c.ask(true, OPEN),
        onBlur: () => c.ask(false, CLOSE),
      })}
      style={[
        {
          color: t.colors.link,
          fontWeight: "600",
          textDecorationLine: "underline",
          borderRadius: 2,
        },
        over && web({ textDecorationThickness: 2 }),
        style,
      ]}
      {...props}
    />
  );
}
export function PreviewCardContent({
  side = "bottom",
  style,
  ...props
}: ViewProps & { side?: Side }) {
  const t = useTheme();
  const c = useCard();
  return (
    <Floating
      open={c.open}
      anchor={c.anchor}
      point={Platform.OS === "web" ? undefined : c.point}
      onClose={() => c.ask(false, 0)}
      side={side}
      onEnter={() => c.ask(true, 0)}
      onLeave={() => c.ask(false, CLOSE)}
      // Focus that moves into the card keeps it open.
      {...web({ onFocus: () => c.ask(true, 0), onBlur: () => c.ask(false, CLOSE) })}
      style={[
        {
          width: 288,
          padding: 16,
          borderRadius: t.radius.pop,
          borderWidth: t.line.pop,
          borderStyle: "solid",
          borderColor: t.colors.edge,
          backgroundColor: t.colors.popover,
          boxShadow: t.shadow.pop,
        },
        style,
      ]}
      {...props}
    />
  );
}
