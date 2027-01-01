import { IconSettings, IconUser } from "@tabler/icons-react";
import * as React from "react";
import { MenuItem } from "@/registry/paradise/ui/menu";
import { UserMenu, UserMenuSignOut } from "@/registry/paradise/ui/user-menu";

export default function Demo() {
  const [said, setSaid] = React.useState("Signed in");
  return (
    <div className="flex items-center gap-3">
      <UserMenu name="Sample User" email="user@example.com" status="online" align="start">
        <MenuItem icon={<IconUser aria-hidden />} onClick={() => setSaid("Profile")}>
          Profile
        </MenuItem>
        <MenuItem icon={<IconSettings aria-hidden />} onClick={() => setSaid("Settings")}>
          Settings
        </MenuItem>
        <UserMenuSignOut onClick={() => setSaid("Signed out")} />
      </UserMenu>
      <span className="text-muted-foreground">{said}</span>
    </div>
  );
}
