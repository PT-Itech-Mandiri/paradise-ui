import { Drawing } from "@/registry/paradise/ui/empty";
import { PipeFrame } from "@/registry/paradise/ui/pipe-frame";

export default function Demo() {
  return (
    <PipeFrame
      title="Pump house"
      tone="yellow"
      perch={<Drawing of="wheel" className="h-20" />}
      className="w-full max-w-lg"
    >
      Line 2 runs at 6 bar. Nobody has to come.
    </PipeFrame>
  );
}
