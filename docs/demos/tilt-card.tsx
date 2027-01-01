import { SampleArt, sample } from "@/registry/paradise/lib/sample-cards";
import { TiltCard, TiltLayer } from "@/registry/paradise/ui/tilt-card";

function Poster({ id, foil, low }: { id: string; foil?: boolean; low?: boolean }) {
  const of = sample(id);
  return (
    <TiltCard lean foil={foil} className="aspect-5/7 w-56">
      <TiltLayer depth={-46} className="absolute -inset-[7%]">
        <SampleArt of={of} layer="far" />
      </TiltLayer>
      <TiltLayer depth={34} className="absolute inset-0">
        <SampleArt of={of} layer="near" />
      </TiltLayer>
      <TiltLayer
        depth={52}
        className={low ? "absolute inset-x-4 bottom-4" : "absolute inset-x-4 top-4"}
      >
        <p className="font-heading text-2xl leading-none font-extrabold text-[#F7ECD8]">
          {of.name}
        </p>
      </TiltLayer>
    </TiltCard>
  );
}
export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8 p-4">
      <Poster id="comet" foil />
      <Poster id="owl" low />
      <Poster id="whale" low />
    </div>
  );
}
