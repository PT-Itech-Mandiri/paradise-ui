import { Slider } from "@/registry/paradise/ui/slider";

export default function Demo() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <Slider label="Discount" defaultValue={5} max={15} />
      <Slider label="Weight in tons" defaultValue={[4, 18]} max={30} />
    </div>
  );
}
