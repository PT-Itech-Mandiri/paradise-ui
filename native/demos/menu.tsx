import * as React from "react";
import { View } from "react-native";
import { IconCopy, IconFolder, IconPencil, IconTrash } from "@/registry/paradise/lib/icons";
import { Button } from "@/registry/paradise/ui/button";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/registry/paradise/ui/menu";

export default function Demo() {
  const [late, setLate] = React.useState(true);
  return (
    <View style={{ alignItems: "flex-start" }}>
      <Menu>
        <MenuTrigger render={<Button variant="outline" />}>Actions</MenuTrigger>
        <MenuContent align="start">
          <MenuItem icon={<IconPencil />}>Change</MenuItem>
          <MenuItem icon={<IconCopy />}>Order again</MenuItem>
          <MenuSub>
            <MenuSubTrigger icon={<IconFolder />}>Move to</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem>Warehouse 1</MenuItem>
              <MenuItem>Warehouse 2</MenuItem>
              <MenuItem>Yard</MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuGroup>
            <MenuLabel>Show</MenuLabel>
            <MenuCheckboxItem checked={late} onCheckedChange={setLate}>
              Late orders
            </MenuCheckboxItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuItem icon={<IconTrash />} danger>
            Delete
          </MenuItem>
        </MenuContent>
      </Menu>
    </View>
  );
}
