import { IconCopy, IconSearch } from "@tabler/icons-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/registry/paradise/ui/input-group";

export default function Demo() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <InputGroup>
        <InputGroupAddon>
          <IconSearch />
        </InputGroupAddon>
        <InputGroupInput type="search" aria-label="Search" placeholder="Search orders" />
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-label="Weight" defaultValue="12.4" inputMode="decimal" />
        <InputGroupAddon>tons</InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-label="Address of the order" readOnly value="example.com/o/1042" />
        <InputGroupButton aria-label="Copy">
          <IconCopy />
        </InputGroupButton>
      </InputGroup>
    </div>
  );
}
