import * as React from "react";
import { BoltRing } from "@/registry/paradise/ui/bolt-ring";
import { Button } from "@/registry/paradise/ui/button";

export default function Demo() {
  const [n, set] = React.useState(5);
  return (
    <div className="flex flex-col items-center gap-4">
      <BoltRing label="Orders packed" value={n} max={8} done="All packed" />
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => set((v) => Math.max(0, v - 1))}>
          One less
        </Button>
        <Button variant="secondary" onClick={() => set((v) => Math.min(8, v + 1))}>
          Next order
        </Button>
      </div>
    </div>
  );
}
