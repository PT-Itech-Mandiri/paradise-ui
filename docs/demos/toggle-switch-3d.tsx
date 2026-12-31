import { ToggleSwitch3D } from "@/registry/paradise/ui/toggle-switch-3d";

export default function Demo() {
  return (
    <div className="flex flex-col gap-4">
      <ToggleSwitch3D label="Main line pump" defaultChecked tone="teal" />
      <ToggleSwitch3D label="Yard alarm" tone="red" />
    </div>
  );
}
