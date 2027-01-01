import { SampleArt, SampleBack, SampleCard, sample } from "@/registry/paradise/lib/sample-cards";
import { type Pack, PackOpening } from "@/registry/paradise/ui/pack-opening";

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
    <span
      className="flex flex-1 flex-col items-center px-[9%] pt-[24%] pb-[16%] text-center text-[#F7ECD8]"
      style={{ background: color }}
    >
      <span className="text-[26px] leading-none font-extrabold tracking-tight">{label}</span>
      <span className="mt-1 text-xs font-bold opacity-85">{cards.length} matchbox labels</span>
      <span className="mt-auto aspect-square w-[92%] overflow-hidden rounded-full border-[5px] border-[#F7ECD8]">
        <SampleArt of={sample(picture)} />
      </span>
    </span>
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
