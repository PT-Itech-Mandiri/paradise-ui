import * as React from "react";
import { View } from "react-native";
import { useTheme } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { DrawnTick } from "@/registry/paradise/ui/drawn-tick";

export default function Demo() {
  const t = useTheme();
  const [on, setOn] = React.useState(true);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
      <DrawnTick on={on} size={48} color={t.colors.success} />
      <Button variant="outline" size="sm" onPress={() => setOn(!on)}>
        {on ? "Take it away" : "Draw it"}
      </Button>
    </View>
  );
}
