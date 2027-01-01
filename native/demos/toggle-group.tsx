import { IconAlignCenter, IconAlignLeft, IconAlignRight } from "@/registry/paradise/lib/icons";
import { Toggle } from "@/registry/paradise/ui/toggle";
import { ToggleGroup } from "@/registry/paradise/ui/toggle-group";

export default function Demo() {
  return (
    <ToggleGroup defaultValue={["left"]} accessibilityLabel="Side of the text">
      <Toggle value="left" size="sm" accessibilityLabel="Left">
        <IconAlignLeft />
      </Toggle>
      <Toggle value="center" size="sm" accessibilityLabel="Middle">
        <IconAlignCenter />
      </Toggle>
      <Toggle value="right" size="sm" accessibilityLabel="Right">
        <IconAlignRight />
      </Toggle>
    </ToggleGroup>
  );
}
