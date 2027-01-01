import * as React from "react";
import { type Reaction, Reactions } from "@/registry/paradise/ui/reactions";

export default function Demo() {
  const [reactions, setReactions] = React.useState<Reaction[]>([
    { emoji: "👍", count: 4, mine: true },
    { emoji: "🔧", count: 1 },
    { emoji: "🔥", count: 2 },
  ]);
  return <Reactions reactions={reactions} onReactionsChange={setReactions} />;
}
