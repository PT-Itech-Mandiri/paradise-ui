import { Separator } from "@/registry/paradise/ui/separator";

export default function Demo() {
  return (
    <div className="grid w-full max-w-sm gap-5">
      <Separator />
      <Separator label="or" />
      <div className="flex h-6 items-center gap-3">
        Pipe
        <Separator orientation="vertical" />
        Fittings
        <Separator orientation="vertical" />
        Valves
      </div>
    </div>
  );
}
