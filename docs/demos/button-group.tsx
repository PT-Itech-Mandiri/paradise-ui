import { IconChevronDown, IconPrinter } from "@tabler/icons-react";
import { Button } from "@/registry/paradise/ui/button";
import { ButtonGroup } from "@/registry/paradise/ui/button-group";
import { IconButton } from "@/registry/paradise/ui/icon-button";

export default function Demo() {
  return (
    <ButtonGroup aria-label="Print">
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
