import { IconAlignCenter, IconAlignLeft, IconAlignRight } from "@tabler/icons-react";
import { Toggle } from "@/registry/paradise/ui/toggle";
import { ToggleGroup } from "@/registry/paradise/ui/toggle-group";

export default function Demo() {
  return (
    <ToggleGroup defaultValue={["left"]} aria-label="Side of the text">
      <Toggle value="left" size="sm" aria-label="Left">
        <IconAlignLeft />
      </Toggle>
      <Toggle value="center" size="sm" aria-label="Middle">
        <IconAlignCenter />
      </Toggle>
      <Toggle value="right" size="sm" aria-label="Right">
        <IconAlignRight />
      </Toggle>
    </ToggleGroup>
  );
}
