import * as React from "react";
import { type SharedValue, useSharedValue } from "react-native-reanimated";
import { useKept } from "@/registry/paradise/lib/children";
import { feel } from "@/registry/paradise/lib/feel";
import { bounce, type SpringSet } from "@/registry/paradise/lib/spring";
import { useTheme } from "@/registry/paradise/lib/theme";

export type FlipProps = {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
};
/** A switch that goes over on a spring: pressed, or taken along by the finger. `at` is 0 for off and 1 for on. */
export function useFlip(
  { checked, defaultChecked = false, onCheckedChange }: FlipProps,
  set: SpringSet,
) {
  const { still } = useTheme();
  const [on, change] = useKept(checked, defaultChecked, onCheckedChange);
  const at: SharedValue<number> = useSharedValue(on ? 1 : 0);
  React.useEffect(() => at.set(bounce(on ? 1 : 0, set, still)), [on, at, set, still]);
  // A drag ends in a press in some browsers. Then it has gone over already.
  const dragged = React.useRef(0);
  const flip = (to: boolean) => {
    if (to !== on) {
      feel(to ? "on" : "off");
      change(to);
    }
    // Back to where it was when nothing changed, or when the one who holds the value says no.
    at.set(bounce(to ? 1 : 0, set, still));
  };
  return {
    on,
    at,
    /** At the end of a drag. */
    drop: (to: boolean) => {
      dragged.current = Date.now();
      flip(to);
    },
    press: () => {
      if (Date.now() - dragged.current > 250) flip(!on);
    },
  };
}
