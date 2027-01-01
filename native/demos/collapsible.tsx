import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/paradise/ui/collapsible";
import { Text } from "@/registry/paradise/ui/text";

export default function Demo() {
  return (
    <Collapsible>
      <CollapsibleTrigger>More about the weight</CollapsibleTrigger>
      <CollapsibleContent style={{ paddingStart: 24 }}>
        <Text ink="mutedForeground">Counted with the end caps, without the pallets.</Text>
      </CollapsibleContent>
    </Collapsible>
  );
}
