import {
  MenuContent,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
} from "@/registry/paradise/ui/menu";
import { Menubar, MenubarMenu, MenubarTrigger } from "@/registry/paradise/ui/menubar";

export default function Demo() {
  return (
    <Menubar accessibilityLabel="Document">
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenuContent align="start">
          <MenuItem keys="Ctrl N">New</MenuItem>
          <MenuItem keys="Ctrl S">Save</MenuItem>
          <MenuSeparator />
          <MenuItem keys="Ctrl P">Print</MenuItem>
        </MenuContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenuContent align="start">
          <MenuRadioGroup defaultValue="100">
            <MenuRadioItem value="50">Half</MenuRadioItem>
            <MenuRadioItem value="100">As printed</MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Help</MenubarTrigger>
        <MenuContent align="start">
          <MenuItem>Keys</MenuItem>
        </MenuContent>
      </MenubarMenu>
    </Menubar>
  );
}
