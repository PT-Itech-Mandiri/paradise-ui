import { RockerSwitch } from "@/registry/paradise/ui/rocker-switch";

export default function Demo() {
  return (
    <div className="flex flex-wrap gap-8">
      <RockerSwitch label="Cutting line 2" hint="Feeds the saw and the beveller" defaultChecked />
      <RockerSwitch label="Night shift" hint="From 22.00 to 06.00" tone="red" />
    </div>
  );
}
