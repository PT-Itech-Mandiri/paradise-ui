import { Text, View } from "react-native";
import { SampleArt, SampleBack, SampleCard, sample } from "@/registry/paradise/lib/sample-cards";
import { type Pack, PackOpening } from "@/registry/paradise/ui/pack-opening";

const CREAM = "#F7ECD8";
const pack = (
  id: string,
  label: string,
  color: string,
  picture: string,
  cards: string[],
  fresh: string[],
): Pack => ({
  id,
  label,
  front: (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        backgroundColor: color,
        paddingHorizontal: "9%",
        paddingTop: "24%",
        paddingBottom: "16%",
      }}
    >
      <Text
        allowFontScaling={false}
        style={{ color: CREAM, fontSize: 26, lineHeight: 28, fontWeight: "800" }}
      >
        {label}
      </Text>
      <Text
        allowFontScaling={false}
        style={{ color: CREAM, fontSize: 12, fontWeight: "700", marginTop: 4, opacity: 0.85 }}
      >
        {`${cards.length} matchbox labels`}
      </Text>
      <View
        style={{
          marginTop: "auto",
          width: "92%",
          aspectRatio: 1,
          overflow: "hidden",
          borderRadius: 999,
          borderWidth: 5,
          borderColor: CREAM,
        }}
      >
        <SampleArt of={sample(picture)} />
      </View>
    </View>
  ),
  cards: cards.map((c) => {
    const of = sample(c);
    return {
      id: c,
      name: of.name,
      rarity: of.rarity,
      face: <SampleCard of={of} />,
      mark: fresh.includes(c) ? "New" : undefined,
    };
  }),
});
const PACKS = [
  pack(
    "night",
    "Night sky",
    "#25395F",
    "moon",
    ["kite", "moon", "crab", "owl", "comet"],
    ["owl", "comet"],
  ),
  pack("shore", "Low tide", "#2B7672", "crab", ["crab", "boat", "lighthouse", "whale"], ["whale"]),
  pack(
    "orchard",
    "Orchard",
    "#A52C22",
    "lemon",
    ["lemon", "mushroom", "tulip", "snail", "kite"],
    ["tulip"],
  ),
];
export default function Demo() {
  return (
    <PackOpening
      packs={PACKS}
      back={<SampleBack />}
      finishLabel="Start again"
      onFinish={() => undefined}
    />
  );
}
