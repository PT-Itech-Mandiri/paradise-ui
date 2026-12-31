import * as React from "react";
import { SlideUnlock } from "@/registry/paradise/ui/slide-unlock";

export default function Demo() {
  const [count, setCount] = React.useState(0);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-2">
      <SlideUnlock
        label="Slide to release order"
        done="Released"
        onUnlock={() => setCount((n) => n + 1)}
      />
      <span className="text-xs text-muted-foreground tabular-nums">{count} released</span>
    </div>
  );
}
