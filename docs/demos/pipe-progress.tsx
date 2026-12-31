import { PipeProgress } from "@/registry/paradise/ui/pipe-progress";

export default function Demo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <PipeProgress label="Hydrotest fill" value={72} tone="teal" />
      <PipeProgress label="Line 2 transfer" value={null} tone="yellow" />
    </div>
  );
}
