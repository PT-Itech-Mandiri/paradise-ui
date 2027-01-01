import { RatchetDial } from "@/registry/paradise/ui/ratchet-dial";

export default function Demo() {
  return <RatchetDial label="Pressure" defaultValue={6} max={12} unit="bar" />;
}
