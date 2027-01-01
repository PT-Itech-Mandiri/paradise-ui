import * as React from "react";
import { Text, View } from "react-native";
import { SAMPLES, SampleArt, SampleCard, sample } from "@/registry/paradise/lib/sample-cards";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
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
          <View style={{ width: "75%", aspectRatio: 5 / 7, transform: [{ rotate: "-6deg" }] }}>
            <SampleCard of={sample("whale")} />
          </View>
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
          <View key={`${set} picture`} style={{ flex: 1 }}>
            <SampleArt of={all[1] ?? sample("moon")} />
          </View>,
        ];
      })}
    </FlipBook>
  );
}
/** What is on each page of a list of things to read, with the minutes each takes. */
const LISTS = [
  ["Morning", ["Water the plants", 5], ["Open the windows", 1], ["Bake the bread", 40]],
  ["Noon", ["Rice with saffron", 25], ["Wash up", 10], ["A short walk", 20]],
  ["Evening", ["Lemon tart", 45], ["Call a friend", 15], ["Read a chapter", 30]],
  ["Night", ["Close the windows", 1], ["Set the table", 5], ["Lights out", 0]],
] as const;
function Days() {
  const t = useTheme();
  return (
    <FlipBook
      label="A day, page by page"
      coverColor="#1D5653"
      ratio={0.66}
      maxPage={330}
      cover={
        <BookCover title="A quiet day" note="Four parts">
          <View style={{ flex: 1, width: "80%" }}>
            <SampleArt of={sample("lemon")} layer="near" />
          </View>
        </BookCover>
      }
    >
      {LISTS.map(([title, ...rows]) => (
        <BookPage key={title} style={{ justifyContent: "center", gap: 24, paddingHorizontal: 32 }}>
          <Text
            accessibilityRole="header"
            style={letters(t, { font: "heading", size: 24, weight: "800" })}
          >
            {title}
          </Text>
          <View style={{ gap: 16 }}>
            {rows.map(([what, minutes]) => (
              <View key={what} style={{ flexDirection: "row", gap: 12 }}>
                <Text style={[letters(t, { weight: "600" }), { flex: 1 }]}>{what}</Text>
                <Text style={letters(t)}>{minutes ? `${minutes} min` : "Now"}</Text>
              </View>
            ))}
          </View>
        </BookPage>
      ))}
    </FlipBook>
  );
}
export default function Demo() {
  const [what, setWhat] = React.useState<"cards" | "days">("cards");
  return (
    <View style={{ alignSelf: "stretch", alignItems: "center", gap: 8 }}>
      <SegmentedControl
        label="Kind of book"
        value={what}
        onValueChange={setWhat}
        options={[
          { value: "cards", label: "Collection" },
          { value: "days", label: "A day" },
        ]}
      />
      {what === "cards" ? <Cards /> : <Days />}
    </View>
  );
}
