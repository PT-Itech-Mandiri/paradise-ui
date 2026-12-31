import { sit } from "@/registry/paradise/lib/pipo-poses";
import { PipeFrame } from "@/registry/paradise/ui/pipe-frame";
import { Pipo } from "@/registry/paradise/ui/pipo";

export default function Demo() {
  return (
    <PipeFrame
      title="Pump house"
      tone="yellow"
      perch={<Pipo pose={sit} className="h-32" />}
      className="w-full max-w-lg"
    >
      Line 2 runs at 6 bar. Nobody has to come.
    </PipeFrame>
  );
}
