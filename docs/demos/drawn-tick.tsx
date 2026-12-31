import * as React from "react";
import { Button } from "@/registry/paradise/ui/button";
import { DrawnTick } from "@/registry/paradise/ui/drawn-tick";

export default function Demo() {
  const [on, setOn] = React.useState(true);
  return (
    <div className="flex items-center gap-4">
      <DrawnTick on={on} className="size-12 text-success" />
      <Button variant="outline" size="sm" onClick={() => setOn(!on)}>
        {on ? "Take it away" : "Draw it"}
      </Button>
    </div>
  );
}
