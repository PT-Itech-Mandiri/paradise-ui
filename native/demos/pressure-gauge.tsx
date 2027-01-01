import { PressureGauge } from "@/registry/paradise/ui/pressure-gauge";

export default function Demo() {
  return <PressureGauge label="Line pressure" defaultValue={7.5} min={0} max={12} unit="bar" />;
}
