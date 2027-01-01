import * as React from "react";
import { Platform, Pressable, type PressableProps } from "react-native";
import { boxOf, type Box } from "@/registry/paradise/lib/anchor";
import { feel } from "@/registry/paradise/lib/feel";
import { useTheme, web } from "@/registry/paradise/lib/theme";
import { Menu, MenuContent, MenuTrigger } from "@/registry/paradise/ui/menu";

/** The menu of the right mouse button, or of a long press. Its lines are those of `menu`. */
export const ContextMenu = Menu;
type Event = {
  preventDefault?: () => void;
  key?: string;
  shiftKey?: boolean;
  clientX?: number;
  clientY?: number;
  currentTarget?: unknown;
  nativeEvent?: { pageX?: number; pageY?: number };
};
function Area({
  onPress,
  disabled,
  style,
  ...props
}: PressableProps & { onPress?: (e: never) => void }) {
  const t = useTheme();
  // The menu opens at a spot, so it is told of a button with no size there.
  const openAt = (box: Box) => {
    if (disabled) return;
    feel("press");
    onPress?.({ currentTarget: { getBoundingClientRect: () => box } } as never);
  };
  const spot = (x = 0, y = 0): Box => ({ x, y, width: 0, height: 0 });
  return (
    <Pressable
      accessible
      disabled={disabled}
      delayLongPress={450}
      onLongPress={(e) => openAt(spot(e.nativeEvent.pageX, e.nativeEvent.pageY))}
      accessibilityActions={[{ name: "longpress", label: "Open menu" }]}
      onAccessibilityAction={() => openAt(spot(24, 120))}
      {...web({
        tabIndex: 0,
        onContextMenu: (e: Event) => {
          e.preventDefault?.();
          // The key for the menu gives no spot of a mouse.
          const box = e.clientX || e.clientY ? spot(e.clientX, e.clientY) : boxOf(e.currentTarget);
          openAt(box ?? spot());
        },
        onKeyDown: (e: Event) => {
          if (e.key !== "Enter" && !(e.key === "F10" && e.shiftKey)) return;
          e.preventDefault?.();
          openAt(boxOf(e.currentTarget) ?? spot());
        },
      })}
      style={[
        Platform.OS === "web" &&
          (web({
            userSelect: "none",
            WebkitTouchCallout: "none",
            outlineColor: t.colors.ring,
            outlineOffset: 2,
          }) as object),
        style as object,
      ]}
      {...props}
    />
  );
}
export function ContextMenuTrigger({
  disabled,
  children,
  style,
  ...props
}: Omit<PressableProps, "onPress">) {
  return (
    <MenuTrigger render={<Area disabled={disabled} style={style} {...props} />}>
      {children as React.ReactNode}
    </MenuTrigger>
  );
}
export function ContextMenuContent({
  align = "start",
  ...props
}: React.ComponentProps<typeof MenuContent>) {
  return <MenuContent align={align} {...props} />;
}
export {
  MenuCheckboxItem as ContextMenuCheckboxItem,
  MenuGroup as ContextMenuGroup,
  MenuItem as ContextMenuItem,
  MenuLabel as ContextMenuLabel,
  MenuSeparator as ContextMenuSeparator,
  MenuSub as ContextMenuSub,
  MenuSubContent as ContextMenuSubContent,
  MenuSubTrigger as ContextMenuSubTrigger,
} from "@/registry/paradise/ui/menu";
