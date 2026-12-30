import * as poses from "@/registry/paradise/lib/pipo-poses";
import { Pipo } from "@/registry/paradise/ui/pipo";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-6">
      {Object.entries(poses).map(([name, pose]) => (
        <figure key={name} className="m-0 text-center text-sm text-muted-foreground">
          <Pipo pose={pose} className="h-28" />
          <figcaption>{name}</figcaption>
        </figure>
      ))}
    </div>
  );
}
