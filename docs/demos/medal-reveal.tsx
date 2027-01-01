import * as React from "react";
import { useCelebrate } from "@/registry/paradise/hooks/use-celebrate";
import { Button } from "@/registry/paradise/ui/button";
import { MedalReveal } from "@/registry/paradise/ui/medal-reveal";

const MEDALS = [
  {
    metal: "gold",
    name: "Hundred days",
    note: "Something done on a hundred days in a row.",
    ribbon: ["#25395F", "#CF3F2E"],
    mark: <text>100</text>,
  },
  {
    metal: "silver",
    name: "Second wind",
    note: "Came back after a month away.",
    ribbon: ["#1D5653", "#9CC5C9"],
    mark: (
      <path
        d="M14 66H66Q82 66 82 52T68 38 56 48M10 50H44Q58 50 58 36T44 22 32 32M22 82H52"
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinecap="round"
      />
    ),
  },
  {
    metal: "bronze",
    name: "First mountain",
    note: "The first list that was finished.",
    ribbon: ["#34512F", "#E8AA32"],
    mark: <path d="M6 80 38 24 54 52 64 38 94 80ZM38 24 30 40 38 46 46 38Z" fillRule="evenodd" />,
  },
] as const;
export default function Demo() {
  const [round, setRound] = React.useState(0);
  const { ref, celebrate } = useCelebrate<HTMLDivElement>();
  const medal = MEDALS[round % MEDALS.length] ?? MEDALS[0];
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div ref={ref} className="w-full">
        <MedalReveal
          key={round}
          metal={medal.metal}
          name={medal.name}
          note={medal.note}
          ribbon={medal.ribbon}
          onLand={() => round && celebrate()}
        >
          <svg
            viewBox="0 0 100 100"
            aria-hidden
            fill="currentColor"
            fontSize="46"
            fontWeight="800"
            textAnchor="middle"
            className="[&>text]:translate-x-[50px] [&>text]:translate-y-[66px]"
          >
            {medal.mark}
          </svg>
        </MedalReveal>
      </div>
      <Button onClick={() => setRound(round + 1)}>Give the next medal</Button>
    </div>
  );
}
