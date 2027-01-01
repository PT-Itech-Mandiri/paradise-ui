import { Text, View } from "react-native";
import { SampleArt, sample } from "@/registry/paradise/lib/sample-cards";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
import { TiltCard, TiltLayer } from "@/registry/paradise/ui/tilt-card";

function Poster({ id, foil, low }: { id: string; foil?: boolean; low?: boolean }) {
  const t = useTheme();
  const of = sample(id);
  return (
    <TiltCard
      foil={foil}
      accessible
      accessibilityRole="image"
      accessibilityLabel={of.name}
      style={{ width: 224, aspectRatio: 5 / 7 }}
    >
      <TiltLayer depth={-46} style={{ position: "absolute", inset: "-7%" }}>
        <SampleArt of={of} layer="far" />
      </TiltLayer>
      <TiltLayer depth={34} style={{ position: "absolute", inset: 0 }}>
        <SampleArt of={of} layer="near" />
      </TiltLayer>
      <TiltLayer
        depth={52}
        style={{ position: "absolute", start: 16, end: 16, [low ? "bottom" : "top"]: 16 }}
      >
        <Text
          style={[
            letters(t, { font: "heading", size: 24, weight: "800", lead: 1.05 }),
            { color: "#F7ECD8" },
          ]}
        >
          {of.name}
        </Text>
      </TiltLayer>
    </TiltCard>
  );
}
export default function Demo() {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 32 }}>
      <Poster id="comet" foil />
      <Poster id="owl" low />
      <Poster id="whale" low />
    </View>
  );
}
