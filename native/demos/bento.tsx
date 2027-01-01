import * as React from "react";
import { Text } from "react-native";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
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
function Name({ children }: { children: string }) {
  const t = useTheme();
  return (
    <Text
      accessibilityRole="header"
      style={letters(t, { size: t.size.fsSmall, weight: "500", ink: "mutedForeground" })}
    >
      {children}
    </Text>
  );
}
function Figure({ name, value }: { name: string; value: string }) {
  const t = useTheme();
  return (
    <>
      <Name>{name}</Name>
      <Text
        style={[
          letters(t, { role: "title", size: 30, lead: 1.2 }),
          { fontVariant: ["tabular-nums"] },
        ]}
      >
        {value}
      </Text>
    </>
  );
}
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
      <Name>Top goods</Name>
      <RankBars
        label="Tons by goods"
        style={{ marginTop: 12 }}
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
      {(item) => BODY[item.id]}
    </Bento>
  );
}
