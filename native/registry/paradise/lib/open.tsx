import * as React from "react";
import { Pressable, StyleSheet, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { drawAs, useKept } from "@/registry/paradise/lib/children";
import { moves, type Theme, useTheme, web } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";

type Part = {
  render?: React.ReactElement;
  /** What it does besides, before it opens or closes. */
  onPress?: () => void;
  children?: React.ReactNode;
};
export type OpenProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
};
/** What opens and closes: the state, a button that opens it and one that closes it. A dialog and a sheet are made of this. */
export function openable(name: string) {
  const Context = React.createContext<{ open: boolean; setOpen: (open: boolean) => void } | null>(
    null,
  );
  function useOpen() {
    const c = React.use(Context);
    if (!c) throw new Error(`This belongs inside a ${name}`);
    return c;
  }
  function Root({ open, defaultOpen = false, onOpenChange, children }: OpenProps) {
    const [now, setOpen] = useKept(open, defaultOpen, onOpenChange);
    return <Context value={{ open: now, setOpen }}>{children}</Context>;
  }
  function Trigger({ render, onPress, children }: Part) {
    const { open, setOpen } = useOpen();
    return drawAs(render, <Button />, {
      children,
      "aria-expanded": open,
      onPress: () => {
        onPress?.();
        setOpen(true);
      },
    });
  }
  function Close({ render, onPress, children }: Part) {
    const { setOpen } = useOpen();
    return drawAs(render, <Button variant="outline" />, {
      children,
      onPress: () => {
        onPress?.();
        setOpen(false);
      },
    });
  }
  return { Root, Trigger, Close, useOpen };
}
/** `shown` is true until it has gone, `here` once it may come in. Both change through a transition of the style. */
export function useShown(open: boolean, t: Theme) {
  const [shown, setShown] = React.useState(open);
  const [here, setHere] = React.useState(false);
  if (open && !shown) setShown(true);
  const time = t.still ? 0 : t.time.pop;
  React.useEffect(() => {
    if (open) {
      const next = requestAnimationFrame(() => setHere(true));
      return () => cancelAnimationFrame(next);
    }
    setHere(false);
    const gone = setTimeout(() => setShown(false), time);
    return () => clearTimeout(gone);
  }, [open, time]);
  return { shown, here };
}
/** The ground behind a dialog. A finger beside it closes it. A screen reader has the button for that. */
export function Shade({
  here,
  clear,
  onPress,
}: {
  here: boolean;
  clear?: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        moves(t, ["opacity"], t.time.pop),
        { opacity: here ? 1 : 0, backgroundColor: clear ? "transparent" : "rgba(20, 18, 30, 0.5)" },
      ]}
    >
      <Pressable
        style={{ flex: 1 }}
        onPress={onPress}
        accessible={false}
        importantForAccessibility="no"
        {...web({ tabIndex: -1, "aria-hidden": true })}
      />
    </Animated.View>
  );
}
/** How something that opens comes in: from a little smaller and a little to the side, as the style says. */
export const arrives = (t: Theme, here: boolean, from = 0): ViewStyle => ({
  opacity: here ? 1 : 0,
  transform:
    here || t.still
      ? [{ translateY: 0 }, { scale: 1 }]
      : [{ translateY: from * t.pop.shift }, { scale: t.pop.scale }],
});
