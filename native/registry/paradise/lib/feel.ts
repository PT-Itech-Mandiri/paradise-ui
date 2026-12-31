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
let quiet = false;
/** For a switch in the settings of the app. */
export const setFeel = (on: boolean) => {
  quiet = !on;
};
/** A short answer in the hand. Nothing happens in a browser, or on a phone that cannot do it. */
export function feel(what: Feel) {
  if (quiet || Platform.OS === "web") return;
  const done =
    Platform.OS === "android" ? Haptics.performAndroidHapticsAsync(ANDROID[what]) : IOS[what]();
  done.catch(() => {});
}
