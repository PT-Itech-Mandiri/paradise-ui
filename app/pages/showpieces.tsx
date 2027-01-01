import { DEMOS } from "@/docs/demos";
import { ITEMS } from "@/docs/items";
import { Link } from "@/registry/paradise/ui/link";
import { PageHeader } from "@/registry/paradise/ui/top-bar";
import { Near } from "../near";
import { Stage } from "./component";

/** Room each one needs, so that the page does not jump when it is loaded. */
const HIGH: Record<string, number> = {
  "flip-book": 720,
  "pack-opening": 640,
  "tilt-card": 440,
  "card-inspector": 330,
  "card-fan": 480,
  "card-stack": 560,
  "swipe-deck": 600,
  "medal-reveal": 560,
  "count-up": 300,
  "use-celebrate": 220,
  "story-player": 200,
  heatmap: 300,
  "drag-to-bin": 620,
  dock: 320,
};
export default function Showpieces() {
  const list = Object.entries(ITEMS).filter(([id, i]) => i.group === "play" && DEMOS[id]);
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-12">
      <PageHeader title="Showpieces" note="Parts to play with. Each one is installed by itself." />
      {list.map(([id, i]) => (
        <section key={id} aria-labelledby={`play-${id}`} className="flex min-w-0 flex-col gap-4">
          <div>
            <h2
              id={`play-${id}`}
              className="font-heading text-xl font-(weight:--w-title) tracking-(--track-title)"
            >
              <Link quiet href={`#/components/${id}`}>
                {i.title}
              </Link>
            </h2>
            <p className="mt-1 max-w-[70ch] text-muted-foreground">{i.about}</p>
          </div>
          <div
            className="flex min-w-0 items-center justify-center rounded-[min(var(--r-box),18px)] border border-border p-3 sm:p-8"
            style={{ minHeight: HIGH[id] ?? 360 }}
          >
            <Near height={(HIGH[id] ?? 360) - 70}>
              <Stage id={id} />
            </Near>
          </div>
        </section>
      ))}
    </div>
  );
}
