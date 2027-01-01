import { SampleBack, SampleCard, sample } from "@/registry/paradise/lib/sample-cards";
import { CardInspector } from "@/registry/paradise/ui/card-inspector";

const NOTES: Record<string, string> = {
  whale: "Four colours on cream paper. Turn it to see the pattern all twelve share.",
  comet: "The rarest of the set. Its film of colour only shows while you turn it.",
  owl: "Printed at night, says the owl.",
};
export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 p-2 sm:gap-10">
      {Object.entries(NOTES).map(([id, note]) => {
        const of = sample(id);
        return (
          <CardInspector
            key={id}
            name={of.name}
            front={<SampleCard of={of} />}
            back={<SampleBack />}
            foil={id === "comet"}
            note={note}
            className="w-32 sm:w-44"
          />
        );
      })}
    </div>
  );
}
