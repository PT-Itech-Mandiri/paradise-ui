import * as React from "react";
import { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { bounce, type SpringSet } from "@/registry/paradise/lib/spring";

/** A number from -1 to 1 that is always the same for the same word: how one card lies a little askew. */
export function askew(word: string, more = 0): number {
  let h = 2166136261 ^ more;
  for (let i = 0; i < word.length; i++) h = Math.imul(h ^ word.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return ((h >>> 0) / 4294967295) * 2 - 1;
}
export type Seat = { x: number; y: number; turn: number; scale: number };
/** A card that goes to its place on a spring, and can be taken along by a finger in between. */
export function useSeat(place: Seat, set: SpringSet, still: boolean, wait = 0) {
  const x = useSharedValue(place.x);
  const y = useSharedValue(place.y);
  const turn = useSharedValue(place.turn);
  const scale = useSharedValue(place.scale);
  const go = (to: Seat = place, how: SpringSet = set) => {
    x.set(bounce(to.x, how, still));
    y.set(bounce(to.y, how, still));
    turn.set(bounce(to.turn, how, still));
    scale.set(bounce(to.scale, how, still));
  };
  const first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!wait || still) return go();
    const t = setTimeout(go, wait);
    return () => clearTimeout(t);
  }, [place.x, place.y, place.turn, place.scale, still]);
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.get() },
      { translateY: y.get() },
      { rotate: `${turn.get()}deg` },
      { scale: scale.get() },
    ],
  }));
  return { x, y, turn, scale, style, go };
}
