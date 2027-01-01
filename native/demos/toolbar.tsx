import {
  IconBold,
  IconItalic,
  IconLink,
  IconList,
  IconUnderline,
} from "@/registry/paradise/lib/icons";
import { Toolbar, ToolbarButton, ToolbarSeparator } from "@/registry/paradise/ui/toolbar";

export default function Demo() {
  return (
    <Toolbar accessibilityLabel="Letters">
      <ToolbarButton accessibilityLabel="Bold">
        <IconBold />
      </ToolbarButton>
      <ToolbarButton accessibilityLabel="Italic">
        <IconItalic />
      </ToolbarButton>
      <ToolbarButton accessibilityLabel="Underline">
        <IconUnderline />
      </ToolbarButton>
      <ToolbarSeparator />
      <ToolbarButton accessibilityLabel="List">
        <IconList />
      </ToolbarButton>
      <ToolbarButton>
        <IconLink />
        Link
      </ToolbarButton>
    </Toolbar>
  );
}
