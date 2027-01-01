import * as React from "react";
import { Text, View } from "react-native";
import { SAMPLES, SampleCard } from "@/registry/paradise/lib/sample-cards";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { CardFan } from "@/registry/paradise/ui/card-fan";

const HAND = ["lighthouse", "lemon", "moon", "whale", "tulip", "comet", "snail"].flatMap(
  (id) => SAMPLES.find((s) => s.id === id) ?? [],
);
export default function Demo() {
  const t = useTheme();
  const [open, setOpen] = React.useState(true);
  const [chosen, setChosen] = React.useState<string | null>(null);
  const card = HAND.find((c) => c.id === chosen);
  return (
    <View style={{ alignSelf: "stretch", alignItems: "center", gap: 16 }}>
      <CardFan
        label="Your hand"
        cards={HAND.map((of) => ({ id: of.id, name: of.name, face: <SampleCard of={of} /> }))}
        open={open}
        value={chosen}
        onValueChange={setChosen}
      />
      <Text aria-live="polite" style={letters(t, { ink: "mutedForeground" })}>
        {card ? `You chose ${card.name}` : "Choose a card"}
      </Text>
      <Button variant="outline" onPress={() => setOpen(!open)}>
        {open ? "Gather them" : "Spread them out"}
      </Button>
    </View>
  );
}
