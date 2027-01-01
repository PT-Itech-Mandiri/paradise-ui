import * as React from "react";
import { type Breaker, BreakerPanel } from "@/registry/paradise/ui/breaker-panel";

const first: Breaker[] = [
  { id: "lists", label: "Stock list", note: "Every hour", on: true },
  { id: "import", label: "File import", on: true, tripped: "password changed" },
  { id: "mail", label: "Morning report", note: "Mondays to Fridays, 07:00", on: false },
];

export default function Demo() {
  const [main, setMain] = React.useState(true);
  const [list, setList] = React.useState(first);
  return (
    <BreakerPanel
      label="Automatic jobs"
      main={main}
      onMainChange={setMain}
      mainLabel="All jobs"
      mainNote="Off for a stocktake"
      breakers={list}
      onChange={(id, on) =>
        setList((l) => l.map((b) => (b.id === id ? { ...b, on, tripped: undefined } : b)))
      }
    />
  );
}
