import * as React from "react";
import { Pressable, type StyleProp, View, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import {
  feel,
  feelVolume,
  onFeelVolume,
  setFeelVolume,
  type Volume,
} from "@/registry/paradise/lib/feel";
import { IconVolume, IconVolumeOff } from "@/registry/paradise/lib/icons";
import { DEEP, housingOf, roundOf } from "@/registry/paradise/lib/paint";
import { moves, useTheme, web } from "@/registry/paradise/lib/theme";
import { PushButton } from "@/registry/paradise/ui/push-button";

const STEPS = [
  { volume: "low", label: "Light", height: 12 },
  { volume: "normal", label: "Normal", height: 20 },
  { volume: "loud", label: "Strong", height: 28 },
] as const satisfies readonly { volume: Volume; label: string; height: number }[];
const KEY = "paradise-feel";
type Kept = Pick<Storage, "getItem" | "setItem">;
const kept = () => (globalThis as { localStorage?: Kept }).localStorage;
/** The strength to come back to when it is switched on again. */
let last: Volume = "normal";
const choose = (next: Volume) => {
  if (next !== "off") last = next;
  setFeelVolume(next);
  try {
    kept()?.setItem(KEY, next);
  } catch {
    // Storage is full or closed. The choice still holds.
  }
};
/** What was chosen before. Call it at the start of the app if the key is not on the first screen. */
export function restoreFeel() {
  try {
    const was = kept()?.getItem(KEY);
    if (was === "off" || STEPS.some((s) => s.volume === was)) choose(was as Volume);
  } catch {
    // Nothing is kept.
  }
}
/**
 * How the controls answer in the hand: one key turns it on and off, three bars set how strong. On the web this is the key for the
 * sounds. The choice is kept.
 */
export function SoundKey({
  label = "Haptic feedback",
  words = true,
  style,
}: {
  label?: string;
  /** Say "Haptics on" beside it. */
  words?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const volume = React.useSyncExternalStore(onFeelVolume, feelVolume, feelVolume);
  React.useEffect(restoreFeel, []);
  const on = volume !== "off";
  const at = STEPS.findIndex((s) => s.volume === volume);
  const housing = housingOf(t);
  const pick = (next: Volume) => {
    choose(next);
    // The first answer comes with the new strength.
    feel("press");
  };
  return (
    <View
      accessibilityLabel={label}
      {...web({ role: "group" })}
      style={[
        housing.plate,
        {
          alignSelf: "flex-start",
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          paddingVertical: 8,
          paddingStart: 8,
          paddingEnd: 14,
          borderRadius: roundOf(t, 1.2, 4, 14),
        },
        style,
      ]}
    >
      <PushButton
        size="sm"
        tone={on ? "teal" : "cream"}
        square={!words}
        accessibilityRole="switch"
        accessibilityLabel={on ? "Haptics on" : "Turn haptics on"}
        aria-checked={on}
        onPress={() => pick(on ? "off" : last)}
        style={{ alignSelf: "center" }}
      >
        {on ? <IconVolume strokeWidth={2.4} /> : <IconVolumeOff strokeWidth={2.4} />}
        {words ? (on ? "Haptics on" : "Turn haptics on") : null}
      </PushButton>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="How strong"
        style={{ height: 36, flexDirection: "row", alignItems: "flex-end", gap: 4 }}
      >
        {STEPS.map((s, i) => (
          <Pressable
            key={s.volume}
            accessibilityRole="radio"
            accessibilityLabel={s.label}
            accessibilityState={{ checked: i === at }}
            aria-checked={i === at}
            hitSlop={{ top: 4, bottom: 4 }}
            onPress={() => pick(s.volume)}
            style={[
              { width: 28, height: 36, alignItems: "center", justifyContent: "flex-end" },
              web({ outlineColor: t.colors.ring }),
            ]}
          >
            <View
              style={{
                width: 14,
                height: s.height,
                padding: 2,
                borderRadius: 3,
                overflow: "hidden",
                backgroundColor: housing.slot,
                boxShadow: DEEP,
              }}
            >
              <Animated.View
                style={[
                  {
                    flex: 1,
                    borderRadius: 2,
                    backgroundColor: "#58c08a",
                    opacity: i <= at ? 1 : 0,
                  },
                  moves(t, ["opacity"]),
                ]}
              />
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
