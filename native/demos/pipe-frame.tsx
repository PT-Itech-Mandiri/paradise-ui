import { Drawing } from "@/registry/paradise/ui/empty";
import { PipeFrame } from "@/registry/paradise/ui/pipe-frame";

export default function Demo() {
  return (
    <PipeFrame
      title="Pump house"
      tone="yellow"
      perch={<Drawing of="wheel" size={80} />}
      style={{ width: "100%", maxWidth: 512 }}
    >
      Line 2 runs at 6 bar. Nobody has to come.
    </PipeFrame>
  );
}
