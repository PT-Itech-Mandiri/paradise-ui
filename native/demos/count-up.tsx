import * as React from "react";
import { View } from "react-native";
import { Button } from "@/registry/paradise/ui/button";
import { CountUp } from "@/registry/paradise/ui/count-up";
import { Text } from "@/registry/paradise/ui/text";

const DAYS = [
  { steps: 12480, far: 9.6, full: 0.83 },
  { steps: 8215, far: 6.1, full: 0.54 },
  { steps: 15902, far: 12.3, full: 1 },
];
export default function Demo() {
  const [day, setDay] = React.useState(0);
  const { steps, far, full } = DAYS[day % DAYS.length] ?? { steps: 0, far: 0, full: 0 };
  const figure = { alignItems: "center" } as const;
  return (
    <View style={{ alignItems: "center", gap: 28 }}>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "flex-end",
          justifyContent: "center",
          columnGap: 48,
          rowGap: 24,
        }}
      >
        <View style={figure}>
          <CountUp value={steps} size={56} />
          <Text ink="mutedForeground">steps</Text>
        </View>
        <View style={figure}>
          <CountUp value={far} format={{ minimumFractionDigits: 1 }} />
          <Text ink="mutedForeground">km walked</Text>
        </View>
        <View style={figure}>
          <CountUp value={full} format={{ style: "percent" }} />
          <Text ink="mutedForeground">of the goal</Text>
        </View>
      </View>
      <Button variant="outline" onPress={() => setDay(day + 1)}>
        Another day
      </Button>
    </View>
  );
}
