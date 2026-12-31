import { RotaryKnob } from "@/registry/paradise/ui/rotary-knob";

export default function Demo() {
  return (
    <RotaryKnob
      label="Safety stock"
      defaultValue={14}
      max={30}
      step={1}
      marks={7}
      format={(n) => `${n} days`}
    />
  );
}
