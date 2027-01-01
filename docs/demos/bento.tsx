import * as React from "react";
import { Bento, type BentoItem } from "@/registry/paradise/ui/bento";
import { RankBars, Sparkline } from "@/registry/paradise/ui/chart";
import { Meter } from "@/registry/paradise/ui/meter";

const TILES: BentoItem[] = [
  { id: "tons", name: "Tons sold", cols: 2 },
  { id: "open", name: "Open orders" },
  { id: "top", name: "Top goods", rows: 2 },
  { id: "rack", name: "Rack B" },
  { id: "late", name: "Late trucks" },
  { id: "week", name: "This week", cols: 1 },
];
const Figure = ({ name, value }: { name: string; value: string }) => (
  <>
    <h3 className="text-(length:--fs-small) font-medium text-muted-foreground">{name}</h3>
    <p className="text-3xl font-heading font-(weight:--w-title) tabular-nums">{value}</p>
  </>
);
const BODY: Record<string, React.ReactNode> = {
  tons: (
    <>
      <Figure name="Tons sold" value="1,084" />
      <Sparkline label="Rising since September" values={[771, 831, 789, 899, 938, 1084]} />
    </>
  ),
  open: <Figure name="Open orders" value="49" />,
  top: (
    <>
      <h3 className="mb-3 text-(length:--fs-small) font-medium text-muted-foreground">Top goods</h3>
      <RankBars
        label="Tons by goods"
        items={[
          { label: "Pipe", value: 548 },
          { label: "Fittings", value: 301 },
          { label: "Valves", value: 171 },
          { label: "Flanges", value: 64 },
        ]}
      />
    </>
  ),
  rack: <Meter label="Rack B" value={86} tone="warning" />,
  late: <Figure name="Late trucks" value="2" />,
  week: <Figure name="This week" value="18" />,
};
export default function Demo() {
  const [tiles, setTiles] = React.useState(TILES);
  return (
    <Bento label="The day at a glance" items={tiles} onItemsChange={setTiles}>
      {(t) => BODY[t.id]}
    </Bento>
  );
}
