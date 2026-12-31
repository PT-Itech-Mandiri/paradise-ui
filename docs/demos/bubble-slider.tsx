import { BubbleSlider } from "@/registry/paradise/ui/bubble-slider";

export default function Demo() {
  return (
    <BubbleSlider
      label="Discount"
      defaultValue={35}
      format={(n) => `${n} %`}
      className="mt-8 max-w-sm"
    />
  );
}
