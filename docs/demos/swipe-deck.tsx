import { SAMPLES, SampleCard } from "@/registry/paradise/lib/sample-cards";
import { SwipeDeck } from "@/registry/paradise/ui/swipe-deck";

const DECK = SAMPLES.slice(4, 12).map((of) => ({
  id: of.id,
  name: of.name,
  face: <SampleCard of={of} />,
}));
export default function Demo() {
  return (
    <SwipeDeck
      label="Which labels to keep"
      cards={DECK}
      done={(all) => (
        <p>
          You kept <b className="text-foreground">{all.filter((c) => c.side === "right").length}</b>{" "}
          of {all.length}.
        </p>
      )}
    />
  );
}
