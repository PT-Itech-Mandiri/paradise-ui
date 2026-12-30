import { IconBold, IconItalic, IconLink, IconList, IconUnderline } from "@tabler/icons-react";
import { Toolbar, ToolbarButton, ToolbarSeparator } from "@/registry/paradise/ui/toolbar";

export default function Demo() {
  return (
    <Toolbar aria-label="Letters">
      <ToolbarButton aria-label="Bold">
        <IconBold />
      </ToolbarButton>
      <ToolbarButton aria-label="Italic">
        <IconItalic />
      </ToolbarButton>
      <ToolbarButton aria-label="Underline">
        <IconUnderline />
      </ToolbarButton>
      <ToolbarSeparator />
      <ToolbarButton aria-label="List">
        <IconList />
      </ToolbarButton>
      <ToolbarButton>
        <IconLink />
        Link
      </ToolbarButton>
    </Toolbar>
  );
}
