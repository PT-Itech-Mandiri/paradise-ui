import { IconChevronDown, IconPrinter } from "@/registry/paradise/lib/icons";
import { Button } from "@/registry/paradise/ui/button";
import { ButtonGroup } from "@/registry/paradise/ui/button-group";
import { IconButton } from "@/registry/paradise/ui/icon-button";

export default function Demo() {
  return (
    <ButtonGroup accessibilityLabel="Print">
      <Button variant="outline">
        <IconPrinter />
        Print
      </Button>
      <IconButton label="Other ways to print" variant="outline">
        <IconChevronDown />
      </IconButton>
    </ButtonGroup>
  );
}
