import * as React from "react";
import { SampleArt, sample } from "@/registry/paradise/lib/sample-cards";
import { Button } from "@/registry/paradise/ui/button";
import { CountUp } from "@/registry/paradise/ui/count-up";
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
function Page({ id, ground, big, text, seen }: (typeof YEAR)[number] & { seen: boolean }) {
  const first = 10 ** (String(big).length - 1);
  return (
    <div
      className="flex h-full flex-col justify-between gap-6 p-7 text-[#F7ECD8]"
      style={{ background: ground }}
    >
      <div>
        {/* It counts when its page is there. */}
        <CountUp
          value={seen ? big : first}
          from={first}
          className="font-heading text-[clamp(84px,26vw,132px)] leading-none font-extrabold"
        />
        <p className="text-2xl font-semibold">{text}</p>
      </div>
      <div className="mx-auto w-[74%] overflow-hidden rounded-[10px] border-6 border-[#F7ECD8] bg-[#F7ECD8]">
        <SampleArt of={sample(id)} />
      </div>
    </div>
  );
}
export default function Demo() {
  const [open, setOpen] = React.useState(false);
  const [at, setAt] = React.useState(0);
  return (
    <>
      <Button
        onClick={() => {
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
        stories={YEAR.map((page, i) => ({
          id: page.id,
          title: page.title,
          node: <Page {...page} seen={i <= at} />,
        }))}
      />
    </>
  );
}
