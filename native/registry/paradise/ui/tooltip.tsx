import * as React from "react";
import { Platform, Text, View } from "react-native";
import { Floating, type Side } from "@/registry/paradise/lib/anchor";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";

type Group = { delay: number; timeout: number; closed: React.RefObject<number> };
const Context = React.createContext<Group | null>(null);
/** Once round the app: after the first tooltip the next ones open at once. */
export function TooltipProvider({
  delay = 350,
  timeout = 400,
  children,
}: {
  delay?: number;
  /** How long after one closed the next still opens at once. */
  timeout?: number;
  children: React.ReactNode;
}) {
  const closed = React.useRef(0);
  const value = React.useMemo(() => ({ delay, timeout, closed }), [delay, timeout]);
  return <Context value={value}>{children}</Context>;
}
/** How long it stays on a phone, where no mouse can leave. */
const STAYS = 2000;
type Event = { currentTarget?: { matches?: (selector: string) => boolean } };
/** Names a control: on a mouse or the keyboard in a browser, on a long press on a phone. Never the only place for something needed. */
export function Tooltip({
  label,
  keys,
  children,
  side = "top",
  delay,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled,
}: {
  label: React.ReactNode;
  keys?: string;
  children: React.ReactElement;
  side?: Side;
  delay?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
}) {
  const t = useTheme();
  const group = React.use(Context);
  const [now, setOpen] = useKept(open, defaultOpen, onOpenChange);
  const anchor = React.useRef<React.ComponentRef<typeof View>>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const id = React.useId();
  // A browser keeps the handler it had when the mouse came in, so what that reads has to be in a ref.
  const up = React.useRef(now);
  React.useEffect(() => {
    up.current = now;
  });
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const show = (wait: number) => {
    clearTimeout(timer.current);
    if (disabled) return;
    if (wait) timer.current = setTimeout(() => setOpen(true), wait);
    else setOpen(true);
  };
  const hide = () => {
    clearTimeout(timer.current);
    if (!up.current) return;
    if (group) group.closed.current = Date.now();
    setOpen(false);
  };
  const child = children as React.ReactElement<Record<string, unknown>>;
  const also =
    <E,>(name: string, then: (e: E) => void) =>
    (e: E) => {
      (child.props[name] as ((e: E) => void) | undefined)?.(e);
      then(e);
    };
  const handlers =
    Platform.OS === "web"
      ? {
          onHoverIn: also("onHoverIn", () => {
            const warm = group && Date.now() - group.closed.current < group.timeout;
            show(warm ? 0 : (delay ?? group?.delay ?? 350));
          }),
          onHoverOut: also("onHoverOut", hide),
          // Only focus from the keyboard. A click focuses too.
          onFocus: also<Event>("onFocus", (e) => {
            if (e.currentTarget?.matches?.(":focus-visible") ?? true) show(0);
          }),
          onBlur: also("onBlur", hide),
          onPressIn: also("onPressIn", hide),
          ...(now && { "aria-describedby": id }),
        }
      : {
          onLongPress: also("onLongPress", () => {
            if (disabled) return;
            feel("tick");
            show(0);
            timer.current = setTimeout(() => setOpen(false), STAYS);
          }),
        };
  const words = letters(t, { size: t.size.fsSmall, weight: "500", ink: "background", lead: 1.375 });
  return (
    <>
      <View ref={anchor} collapsable={false} style={{ alignSelf: "flex-start" }}>
        {React.cloneElement(child, handlers)}
      </View>
      <Floating
        passive
        open={now}
        anchor={anchor}
        onClose={hide}
        side={side}
        nativeID={id}
        {...web({ role: "tooltip" })}
        style={{
          maxWidth: 256,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingHorizontal: 10,
          paddingVertical: 6,
          borderRadius: Math.min(t.radius.control, 9),
          backgroundColor: t.colors.foreground,
        }}
      >
        {typeof label === "string" || typeof label === "number" ? (
          <Text style={[words, { flexShrink: 1 }]}>{label}</Text>
        ) : (
          label
        )}
        {keys && <Text style={[words, { opacity: 0.7 }]}>{keys}</Text>}
      </Floating>
    </>
  );
}
