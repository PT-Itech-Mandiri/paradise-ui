import { FieldItem, FieldLabel } from "@/registry/paradise/ui/field";
import { Switch } from "@/registry/paradise/ui/switch";

export default function Demo() {
  return (
    <div className="flex flex-col gap-3">
      <FieldItem>
        <Switch defaultChecked />
        <FieldLabel>Tell me when an order is late</FieldLabel>
      </FieldItem>
      <FieldItem>
        <Switch />
        <FieldLabel>Send the numbers of the week</FieldLabel>
      </FieldItem>
      <FieldItem disabled>
        <Switch disabled />
        <FieldLabel>Only an owner can change this</FieldLabel>
      </FieldItem>
    </div>
  );
}
