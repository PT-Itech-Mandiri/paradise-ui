import * as React from "react";
import { Text, View } from "react-native";
import { DRAWINGS } from "@/registry/paradise/lib/gesture-art";
import { Picture } from "@/registry/paradise/lib/picture";
import { Button } from "@/registry/paradise/ui/button";
import { StoryPlayer } from "@/registry/paradise/ui/story-player";

const YEAR = [
  { id: "whale", ground: "#1D5653", title: "January to March", big: 31, text: "books begun" },
  { id: "moon", ground: "#182643", title: "April to June", big: 118, text: "evenings with a page" },
  {
    id: "tulip",
    ground: "#A52C22",
    title: "July to September",
    big: 9,
    text: "read in the garden",
  },
  { id: "comet", ground: "#25395F", title: "October to December", big: 27, text: "books finished" },
];
function Page({ id, ground, big, text }: (typeof YEAR)[number]) {
  const ink = { color: "#F7ECD8" };
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "space-between",
        gap: 24,
        padding: 28,
        backgroundColor: ground,
      }}
    >
      <View>
        <Text style={[ink, { fontSize: 96, fontWeight: "800" }]} maxFontSizeMultiplier={1.2}>
          {big}
        </Text>
        <Text style={[ink, { fontSize: 24, fontWeight: "600" }]}>{text}</Text>
      </View>
      <View
        style={{
          alignSelf: "center",
          width: "74%",
          aspectRatio: 100 / 116,
          borderRadius: 10,
          borderWidth: 6,
          borderColor: "#F7ECD8",
          overflow: "hidden",
        }}
      >
        <Picture src={DRAWINGS.find((d) => d.id === id)?.src ?? ""} />
      </View>
    </View>
  );
}
export default function Demo() {
  const [open, setOpen] = React.useState(false);
  const [at, setAt] = React.useState(0);
  return (
    <View style={{ alignItems: "flex-start" }}>
      <Button
        onPress={() => {
          setAt(0);
          setOpen(true);
        }}
      >
        Look back at the year
      </Button>
      <StoryPlayer
        label="A year of reading"
        open={open}
        onOpenChange={setOpen}
        index={at}
        onIndexChange={setAt}
        stories={YEAR.map((page) => ({ id: page.id, title: page.title, node: <Page {...page} /> }))}
      />
    </View>
  );
}
