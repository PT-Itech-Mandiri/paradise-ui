import { View } from "react-native";
import { IconCopy, IconSearch } from "@/registry/paradise/lib/icons";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/registry/paradise/ui/input-group";

export default function Demo() {
  return (
    <View style={{ gap: 12 }}>
      <InputGroup>
        <InputGroupAddon>
          <IconSearch />
        </InputGroupAddon>
        <InputGroupInput accessibilityLabel="Search" placeholder="Search orders" />
      </InputGroup>
      <InputGroup>
        <InputGroupInput accessibilityLabel="Weight" defaultValue="12.4" inputMode="decimal" />
        <InputGroupAddon>tons</InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput
          accessibilityLabel="Address of the order"
          readOnly
          value="example.com/o/1042"
        />
        <InputGroupButton accessibilityLabel="Copy">
          <IconCopy />
        </InputGroupButton>
      </InputGroup>
    </View>
  );
}
