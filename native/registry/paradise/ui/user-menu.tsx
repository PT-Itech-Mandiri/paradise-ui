import * as React from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import { IconLogout } from "@/registry/paradise/lib/icons";
import { letters, useTheme, web } from "@/registry/paradise/lib/theme";
import { Avatar } from "@/registry/paradise/ui/avatar";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/registry/paradise/ui/menu";

/** Who is signed in: a face that opens a menu with the name, what can be done and the way out. The items are menu items. */
export function UserMenu({
  name,
  email,
  src,
  status,
  label = `Account of ${name}`,
  side,
  align = "end",
  style,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Menu>, "children"> &
  Pick<React.ComponentProps<typeof MenuContent>, "side" | "align"> & {
    name: string;
    email?: string;
    src?: string;
    status?: "online" | "away";
    /** The name of the button. */
    label?: string;
    /** Of the button. */
    style?: StyleProp<ViewStyle>;
    children?: React.ReactNode;
  }) {
  const t = useTheme();
  return (
    <Menu {...props}>
      <MenuTrigger
        render={
          <IconButton
            label={label}
            style={[{ borderRadius: 999, minWidth: 44, minHeight: 44 }, style]}
          />
        }
      >
        <Avatar name={name} src={src} status={status} size="sm" />
      </MenuTrigger>
      <MenuContent side={side} align={align} style={{ minWidth: 224 }}>
        <View
          {...web({ role: "group" })}
          style={{ paddingHorizontal: 10, paddingTop: 8, paddingBottom: 4 }}
        >
          <Text
            numberOfLines={1}
            style={letters(t, { size: t.size.fsControl, weight: "600", ink: "popoverForeground" })}
          >
            {name}
          </Text>
          {email && (
            <Text
              numberOfLines={1}
              style={letters(t, { size: t.size.fsSmall, ink: "mutedForeground" })}
            >
              {email}
            </Text>
          )}
        </View>
        <MenuSeparator />
        {children}
      </MenuContent>
    </Menu>
  );
}
/** The last line of the menu, under a line of its own. */
export function UserMenuSignOut({
  children = "Sign out",
  ...props
}: React.ComponentProps<typeof MenuItem>) {
  return (
    <>
      <MenuSeparator />
      <MenuItem icon={<IconLogout />} {...props}>
        {children}
      </MenuItem>
    </>
  );
}
