import * as React from "react";
import { Button } from "@/registry/paradise/ui/button";
import { CountUp } from "@/registry/paradise/ui/count-up";

const DAYS = [
  { steps: 12480, far: 9.6, full: 0.83 },
  { steps: 8215, far: 6.1, full: 0.54 },
  { steps: 15902, far: 12.3, full: 1 },
];
export default function Demo() {
  const [day, setDay] = React.useState(0);
  const { steps, far, full } = DAYS[day % DAYS.length] ?? { steps: 0, far: 0, full: 0 };
  return (
    <div className="flex w-full flex-col items-center gap-7">
      <dl className="flex flex-wrap items-end justify-center gap-x-12 gap-y-6 text-center">
        <div className="flex flex-col-reverse">
          <dt className="text-muted-foreground">steps</dt>
          <dd>
            <CountUp value={steps} className="font-heading text-6xl font-extrabold" />
          </dd>
        </div>
        <div className="flex flex-col-reverse">
          <dt className="text-muted-foreground">walked</dt>
          <dd>
            <CountUp
              value={far}
              format={{ style: "unit", unit: "kilometer", minimumFractionDigits: 1 }}
              className="text-3xl font-bold"
            />
          </dd>
        </div>
        <div className="flex flex-col-reverse">
          <dt className="text-muted-foreground">of the goal</dt>
          <dd>
            <CountUp value={full} format={{ style: "percent" }} className="text-3xl font-bold" />
          </dd>
        </div>
      </dl>
      <Button variant="outline" onClick={() => setDay(day + 1)}>
        Another day
      </Button>
    </div>
  );
}
