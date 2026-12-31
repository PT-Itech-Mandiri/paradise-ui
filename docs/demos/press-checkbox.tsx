import { PressCheckbox } from "@/registry/paradise/ui/press-checkbox";

export default function Demo() {
  return (
    <div className="flex flex-col gap-1">
      <PressCheckbox label="Mill certificate" defaultChecked />
      <PressCheckbox label="Packing list" />
    </div>
  );
}
