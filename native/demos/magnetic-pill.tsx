import * as React from "react";
import { View } from "react-native";
import { MagneticPill } from "@/registry/paradise/ui/magnetic-pill";

const TAGS = ["Quiet", "Shaded", "Step free", "Open late"];

export default function Demo() {
  const [chosen, setChosen] = React.useState<Set<string>>(() => new Set(["Quiet", "Shaded"]));
  const toggle = (tag: string) =>
    setChosen((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
      {TAGS.map((tag) => (
        <MagneticPill key={tag} selected={chosen.has(tag)} onPress={() => toggle(tag)}>
          {tag}
        </MagneticPill>
      ))}
    </View>
  );
}
