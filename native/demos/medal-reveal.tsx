import * as React from "react";
import { View } from "react-native";
import Svg, { Path, Text as SvgText } from "react-native-svg";
import { Burst } from "@/registry/paradise/lib/bits";
import { useTheme } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { MedalReveal } from "@/registry/paradise/ui/medal-reveal";

const MEDALS = [
  {
    metal: "gold",
    name: "Hundred days",
    note: "Something done on a hundred days in a row.",
    ribbon: ["#25395F", "#CF3F2E"],
    mark: (ink: string) => (
      <SvgText x="50" y="66" fontSize="46" fontWeight="800" textAnchor="middle" fill={ink}>
        100
      </SvgText>
    ),
  },
  {
    metal: "silver",
    name: "Second wind",
    note: "Came back after a month away.",
    ribbon: ["#1D5653", "#9CC5C9"],
    mark: (ink: string) => (
      <Path
        d="M14 66H66Q82 66 82 52T68 38 56 48M10 50H44Q58 50 58 36T44 22 32 32M22 82H52"
        fill="none"
        stroke={ink}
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
    mark: (ink: string) => (
      <Path
        d="M6 80 38 24 54 52 64 38 94 80ZM38 24 30 40 38 46 46 38Z"
        fill={ink}
        fillRule="evenodd"
      />
    ),
  },
] as const;
export default function Demo() {
  const t = useTheme();
  const [round, setRound] = React.useState(0);
  const [thrown, setThrown] = React.useState(0);
  const medal = MEDALS[round % MEDALS.length] ?? MEDALS[0];
  return (
    <View style={{ alignSelf: "stretch", alignItems: "center", gap: 20 }}>
      <View style={{ alignSelf: "stretch" }}>
        <MedalReveal
          key={round}
          metal={medal.metal}
          name={medal.name}
          note={medal.note}
          ribbon={medal.ribbon}
          onLand={() => round && setThrown(round)}
        >
          {(ink) => (
            <Svg width="100%" height="100%" viewBox="0 0 100 100">
              {medal.mark(ink)}
            </Svg>
          )}
        </MedalReveal>
        {thrown > 0 && (
          <Burst key={thrown} colors={[t.colors.primary, ...medal.ribbon, "#E8AA32"]} count={40} />
        )}
      </View>
      <Button onPress={() => setRound(round + 1)}>Give the next medal</Button>
    </View>
  );
}
