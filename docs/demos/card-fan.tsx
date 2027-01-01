import * as React from "react";
import { SAMPLES, SampleCard } from "@/registry/paradise/lib/sample-cards";
import { Button } from "@/registry/paradise/ui/button";
import { CardFan } from "@/registry/paradise/ui/card-fan";

const HAND = ["lighthouse", "lemon", "moon", "whale", "tulip", "comet", "snail"].flatMap(
  (id) => SAMPLES.find((s) => s.id === id) ?? [],
);
export default function Demo() {
  const [open, setOpen] = React.useState(true);
  const [chosen, setChosen] = React.useState<string | null>(null);
  const card = HAND.find((c) => c.id === chosen);
  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-4">
      <CardFan
        label="Your hand"
        cards={HAND.map((of) => ({ id: of.id, name: of.name, face: <SampleCard of={of} /> }))}
        open={open}
        value={chosen}
        onValueChange={setChosen}
      />
      <p className="text-(length:--fs-small) text-muted-foreground" aria-live="polite">
        {card ? `You chose ${card.name}` : "Choose a card"}
      </p>
      <Button variant="outline" onClick={() => setOpen(!open)}>
        {open ? "Gather them" : "Spread them out"}
      </Button>
    </div>
  );
}
