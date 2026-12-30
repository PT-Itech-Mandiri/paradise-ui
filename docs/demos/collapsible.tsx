import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/paradise/ui/collapsible";

export default function Demo() {
  return (
    <Collapsible className="w-full max-w-sm">
      <CollapsibleTrigger>More about the weight</CollapsibleTrigger>
      <CollapsibleContent className="pl-6 text-muted-foreground">
        Counted with the end caps, without the pallets.
      </CollapsibleContent>
    </Collapsible>
  );
}
