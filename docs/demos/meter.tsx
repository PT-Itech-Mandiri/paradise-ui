import { Meter } from "@/registry/paradise/ui/meter";

export default function Demo() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Meter label="Rack A" value={64} tone="success" />
      <Meter label="Rack B" value={91} tone="destructive" />
      <Meter label="Gaskets" value={1240} max={2000} valueText="1,240 pieces" />
    </div>
  );
}
