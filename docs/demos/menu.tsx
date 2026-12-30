import { IconCopy, IconFolder, IconPencil, IconTrash } from "@tabler/icons-react";
import * as React from "react";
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
    <Menu>
      <MenuTrigger render={<Button variant="outline" />}>Actions</MenuTrigger>
      <MenuContent align="start">
        <MenuItem icon={<IconPencil />} keys="E">
          Change
        </MenuItem>
        <MenuItem icon={<IconCopy />} keys="Ctrl D">
          Order again
        </MenuItem>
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
  );
}
