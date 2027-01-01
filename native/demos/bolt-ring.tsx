import * as React from "react";
import { View } from "react-native";
import { BoltRing } from "@/registry/paradise/ui/bolt-ring";
import { Button } from "@/registry/paradise/ui/button";

export default function Demo() {
  const [n, set] = React.useState(5);
  return (
    <View style={{ alignItems: "center", gap: 16 }}>
      <BoltRing label="Bags packed" value={n} max={8} done="All packed" />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Button variant="outline" onPress={() => set((v) => Math.max(0, v - 1))}>
          One less
        </Button>
        <Button variant="secondary" onPress={() => set((v) => Math.min(8, v + 1))}>
          Next bag
        </Button>
      </View>
    </View>
  );
}
