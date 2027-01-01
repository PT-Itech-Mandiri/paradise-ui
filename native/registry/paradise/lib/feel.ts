import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

/**
 * `press` for a button, `tick` when a choice changes, `on` and `off` for a switch. `down` and `up` are the two ends of a key
 * that travels, `stop` the end of a way, `stamp` a blow. The others say how something ended.
 */
export type Feel =
  | "press"
  | "tick"
  | "on"
  | "off"
  | "down"
  | "up"
  | "stop"
  | "stamp"
  | "success"
  | "warning"
  | "error";
const {
  AndroidHaptics: A,
  ImpactFeedbackStyle: Impact,
  NotificationFeedbackType: Notice,
} = Haptics;
// Android has effects of its own that follow the person's settings. iOS leaves them out by itself when they are switched off.
const ANDROID: Record<Feel, Haptics.AndroidHaptics> = {
  press: A.Virtual_Key,
  tick: A.Segment_Tick,
  on: A.Toggle_On,
  off: A.Toggle_Off,
  down: A.Keyboard_Press,
  up: A.Keyboard_Release,
  stop: A.Context_Click,
  stamp: A.Long_Press,
  success: A.Confirm,
  warning: A.Long_Press,
  error: A.Reject,
};
const IOS: Record<Feel, () => Promise<void>> = {
  press: () => Haptics.impactAsync(Impact.Light),
  tick: () => Haptics.selectionAsync(),
  on: () => Haptics.impactAsync(Impact.Rigid),
  off: () => Haptics.impactAsync(Impact.Soft),
  down: () => Haptics.impactAsync(Impact.Medium),
  up: () => Haptics.impactAsync(Impact.Soft),
  stop: () => Haptics.impactAsync(Impact.Rigid),
  stamp: () => Haptics.impactAsync(Impact.Heavy),
  success: () => Haptics.notificationAsync(Notice.Success),
  warning: () => Haptics.notificationAsync(Notice.Warning),
  error: () => Haptics.notificationAsync(Notice.Error),
};
/** How strong the answer in the hand is. */
export type Volume = "off" | "low" | "normal" | "loud";
let volume: Volume = "normal";
const heard = new Set<() => void>();
export const feelVolume = () => volume;
export const setFeelVolume = (next: Volume) => {
  volume = next;
  for (const tell of heard) tell();
};
export const onFeelVolume = (tell: () => void) => {
  heard.add(tell);
  return () => {
    heard.delete(tell);
  };
};
/** For a switch in the settings of the app. */
export const setFeel = (on: boolean) => setFeelVolume(on ? "normal" : "off");
/** Softer or harder. How something ended stays as it is. */
const at = (what: Feel): Feel => {
  if (volume === "normal" || what === "success" || what === "warning" || what === "error")
    return what;
  if (volume === "low") return "tick";
  return what === "stop" || what === "stamp" ? "stamp" : "stop";
};
/** A short answer in the hand. Nothing happens in a browser, or on a phone that cannot do it. */
export function feel(what: Feel) {
  if (volume === "off" || Platform.OS === "web") return;
  const how = at(what);
  const done =
    Platform.OS === "android" ? Haptics.performAndroidHapticsAsync(ANDROID[how]) : IOS[how]();
  done.catch(() => {});
}
