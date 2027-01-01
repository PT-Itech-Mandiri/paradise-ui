import { SAMPLES, SampleCard } from "@/registry/paradise/lib/sample-cards";
import { CardStack } from "@/registry/paradise/ui/card-stack";

const PILE = SAMPLES.slice(0, 8).map((of) => ({
  id: of.id,
  name: of.name,
  face: <SampleCard of={of} />,
}));
export default function Demo() {
  return <CardStack label="Matchbox labels" cards={PILE} />;
}
