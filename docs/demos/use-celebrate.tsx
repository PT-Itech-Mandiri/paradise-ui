import * as React from "react";
import { useCelebrate } from "@/registry/paradise/hooks/use-celebrate";
import { Button } from "@/registry/paradise/ui/button";

export default function Demo() {
  const [done, setDone] = React.useState(0);
  const fittings = useCelebrate<HTMLButtonElement>();
  const paper = useCelebrate<HTMLButtonElement>({ kind: "paper" });
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap justify-center gap-3">
        <Button
          ref={fittings.ref}
          onClick={() => {
            setDone(done + 1);
            fittings.celebrate();
          }}
        >
          Finish the list
        </Button>
        <Button
          ref={paper.ref}
          variant="outline"
          onClick={() => {
            setDone(done + 1);
            paper.celebrate();
          }}
        >
          Finish it with paper
        </Button>
      </div>
      <p aria-live="polite" className="text-muted-foreground tabular-nums">
        {done ? `Done ${done === 1 ? "once" : `${done} times`}` : "Nothing done yet"}
      </p>
    </div>
  );
}
