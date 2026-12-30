import * as React from "react";
import { Button } from "@/registry/paradise/ui/button";
import { Stepper } from "@/registry/paradise/ui/stepper";

const STEPS = [{ label: "Goods" }, { label: "Delivery" }, { label: "Payment" }];
export default function Demo() {
  const [at, setAt] = React.useState(1);
  return (
    <div className="grid w-full max-w-xl gap-6">
      <Stepper steps={STEPS} current={at} onStep={setAt} />
      <div className="flex justify-between">
        <Button variant="outline" disabled={at === 0} onClick={() => setAt(at - 1)}>
          Back
        </Button>
        <Button disabled={at === STEPS.length} onClick={() => setAt(at + 1)}>
          {at >= STEPS.length - 1 ? "Order" : "Next"}
        </Button>
      </div>
    </div>
  );
}
