import { IconShip, IconTruck } from "@tabler/icons-react";
import { FieldItem, FieldLabel } from "@/registry/paradise/ui/field";
import { RadioCard, RadioGroup, RadioItem } from "@/registry/paradise/ui/radio-group";

export default function Demo() {
  return (
    <div className="grid w-full max-w-xl gap-6">
      <RadioGroup defaultValue="week" aria-label="How often">
        {["day", "week", "month"].map((v) => (
          <FieldItem key={v}>
            <RadioItem value={v} />
            <FieldLabel>Every {v}</FieldLabel>
          </FieldItem>
        ))}
      </RadioGroup>
      <RadioGroup defaultValue="truck" aria-label="Transport" className="grid gap-2 sm:grid-cols-2">
        <RadioCard value="truck" title="By truck" icon={<IconTruck />}>
          Two days, to your gate
        </RadioCard>
        <RadioCard value="ship" title="By sea" icon={<IconShip />}>
          Three weeks, to the port
        </RadioCard>
      </RadioGroup>
    </div>
  );
}
