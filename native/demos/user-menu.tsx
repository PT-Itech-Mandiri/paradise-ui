import * as React from "react";
import { Text, View } from "react-native";
import { IconSettings, IconUser } from "@/registry/paradise/lib/icons";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
import { MenuItem } from "@/registry/paradise/ui/menu";
import { UserMenu, UserMenuSignOut } from "@/registry/paradise/ui/user-menu";

export default function Demo() {
  const t = useTheme();
  const [said, setSaid] = React.useState("Signed in");
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <UserMenu name="Sample User" email="user@example.com" status="online" align="start">
        <MenuItem icon={<IconUser />} onPress={() => setSaid("Profile")}>
          Profile
        </MenuItem>
        <MenuItem icon={<IconSettings />} onPress={() => setSaid("Settings")}>
          Settings
        </MenuItem>
        <UserMenuSignOut onPress={() => setSaid("Signed out")} />
      </UserMenu>
      <Text style={letters(t, { role: "body", ink: "mutedForeground" })}>{said}</Text>
    </View>
  );
}
