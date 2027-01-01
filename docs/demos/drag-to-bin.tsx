import { SAMPLES, SampleArt } from "@/registry/paradise/lib/sample-cards";
import { DragToBin } from "@/registry/paradise/ui/drag-to-bin";

const PRINTS = SAMPLES.slice(0, 7).map((of) => ({
  id: of.id,
  name: of.name,
  // A small print with a white edge, as from a photo booth.
  node: (
    <div className="h-full rounded-[4px] bg-[#F7ECD8] p-1.5 shadow-[0_2px_8px_rgb(20_12_20/0.26)]">
      <div className="h-full overflow-hidden rounded-[2px]">
        <SampleArt of={of} />
      </div>
    </div>
  ),
}));
export default function Demo() {
  return <DragToBin label="Prints" items={PRINTS} cell={[84, 98]} empty="All thrown away" />;
}
