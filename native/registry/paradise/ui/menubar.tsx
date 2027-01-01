import * as React from "react";
import { View, type ViewProps } from "react-native";
import { arrows } from "@/registry/paradise/lib/anchor";
import { dressed } from "@/registry/paradise/lib/children";
import { Press } from "@/registry/paradise/lib/press";
import { letters, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
import { Menu, MenuTrigger } from "@/registry/paradise/ui/menu";

/** File, Edit, View. Put `MenubarMenu` in it, with `MenuContent` and its lines from `menu`. */
export function Menubar({ style, ...props }: ViewProps) {
  const t = useTheme();
  return (
    <View
      accessibilityRole="menubar"
      style={[
        {
          alignSelf: "flex-start",
          maxWidth: "100%",
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 2,
          padding: 2,
          borderRadius: t.radius.control + 2,
          borderWidth: t.line.control,
          borderColor: t.colors.edge,
          backgroundColor: t.colors.card,
        },
        style,
      ]}
      {...props}
    />
  );
}
export const MenubarMenu = Menu;
type Props = Omit<React.ComponentProps<typeof Press>, "style" | "look" | "height" | "shifts">;
function Top({ children, ...props }: Props) {
  const t = useTheme();
  const open = Boolean(props["aria-expanded"]);
  return (
    <Press
      accessibilityRole="button"
      {...web({
        role: "menuitem",
        onKeyDown: (e: unknown) => arrows(e, "[role=menubar]", "[role=menuitem]", t.rtl),
      })}
      shifts={false}
      haptic="press"
      look={{ backgroundColor: t.colors.accent }}
      style={{
        minHeight: TOUCH,
        minWidth: TOUCH,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 12,
        borderRadius: t.radius.control,
        backgroundColor: open ? t.colors.accent : "transparent",
      }}
      {...props}
    >
      {dressed(children, {
        color: t.colors.foreground,
        size: 18,
        text: letters(t, { size: t.size.fsControl, weight: "500" }),
      })}
    </Press>
  );
}
export function MenubarTrigger({
  disabled,
  children,
}: {
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return <MenuTrigger render={<Top disabled={disabled} />}>{children}</MenuTrigger>;
}
