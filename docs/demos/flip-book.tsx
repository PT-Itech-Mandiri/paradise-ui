import * as React from "react";
import { SAMPLES, SampleArt, SampleCard, sample } from "@/registry/paradise/lib/sample-cards";
import { BookCover, BookPage, BookSlots, FlipBook } from "@/registry/paradise/ui/flip-book";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";

const SETS = ["Sea", "Garden", "Sky"] as const;
const COLORS = { Sea: "#2B7672", Garden: "#54774A", Sky: "#25395F" };
/** What someone has so far. The others keep an empty place. */
const HAVE = new Set([
  "lighthouse",
  "whale",
  "crab",
  "lemon",
  "tulip",
  "snail",
  "moon",
  "kite",
  "comet",
]);

function Cards() {
  return (
    <FlipBook
      label="Matchbox labels"
      coverColor="#A52C22"
      cover={
        <BookCover title="Matchbox labels" note="Twelve to find">
          <span className="block w-3/4 max-w-56 -rotate-6">
            <span className="block aspect-5/7">
              <SampleCard of={sample("whale")} />
            </span>
          </span>
        </BookCover>
      }
      sections={SETS.map((s, i) => ({ label: s, page: i * 2 + 1, color: COLORS[s] }))}
    >
      {SETS.flatMap((set) => {
        const all = SAMPLES.filter((s) => s.set === set);
        return [
          <BookPage
            key={set}
            title={set}
            note={`${all.filter((s) => HAVE.has(s.id)).length} of ${all.length}`}
          >
            <BookSlots start={all[0]?.number}>
              {all.map((s) => (HAVE.has(s.id) ? <SampleCard key={s.id} of={s} /> : null))}
            </BookSlots>
          </BookPage>,
          <div key={`${set} picture`} className="flex-1">
            <SampleArt of={all[1] ?? sample("moon")} />
          </div>,
        ];
      })}
    </FlipBook>
  );
}
const DISHES = [
  [
    "To begin",
    ["Tomatoes and basil", 6],
    ["Pumpkin soup", 7],
    ["Bread, still warm", 4],
    ["Olives", 4],
  ],
  [
    "From the pan",
    ["Rice with saffron", 14],
    ["Trout with almonds", 18],
    ["Mushroom pie", 13],
    ["Beans and sage", 11],
  ],
  ["Sweet", ["Lemon tart", 7], ["Baked pear", 6], ["Rice pudding", 6], ["Two kinds of ice", 5]],
  ["To drink", ["Water, any amount", 0], ["Ginger beer", 4], ["Black tea", 3], ["Coffee", 3]],
] as const;
function Menu() {
  return (
    <FlipBook
      label="Menu"
      coverColor="#1D5653"
      ratio={0.66}
      maxPage={330}
      cover={
        <BookCover title="The Lemon Room" note="Lunch and supper">
          <SampleArt of={sample("lemon")} layer="near" className="h-full w-4/5" />
        </BookCover>
      }
    >
      {DISHES.map(([title, ...rows]) => (
        <BookPage key={title} className="justify-center gap-6 px-8">
          <h3 className="font-heading text-2xl font-extrabold">{title}</h3>
          <dl className="flex flex-col gap-4">
            {rows.map(([dish, price]) => (
              <div key={dish} className="flex items-baseline justify-between gap-3">
                <dt className="font-semibold">{dish}</dt>
                <dd className="tabular-nums">{price || "Free"}</dd>
              </div>
            ))}
          </dl>
        </BookPage>
      ))}
    </FlipBook>
  );
}
export default function Demo() {
  const [what, setWhat] = React.useState<"cards" | "menu">("cards");
  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-2">
      <SegmentedControl
        label="Kind of book"
        value={what}
        onValueChange={setWhat}
        options={[
          { value: "cards", label: "Collection" },
          { value: "menu", label: "Menu" },
        ]}
      />
      {what === "cards" ? <Cards /> : <Menu />}
    </div>
  );
}
