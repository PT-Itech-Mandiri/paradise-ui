import { Text } from "react-native";
import { SAMPLES, SampleCard } from "@/registry/paradise/lib/sample-cards";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
import { SwipeDeck } from "@/registry/paradise/ui/swipe-deck";

const DECK = SAMPLES.slice(4, 12).map((of) => ({
  id: of.id,
  name: of.name,
  face: <SampleCard of={of} />,
}));
export default function Demo() {
  const t = useTheme();
  return (
    <SwipeDeck
      label="Which labels to keep"
      cards={DECK}
      done={(all) => (
        <Text style={letters(t, { ink: "mutedForeground" })}>
          {`You kept ${all.filter((c) => c.side === "right").length} of ${all.length}.`}
        </Text>
      )}
    />
  );
}
