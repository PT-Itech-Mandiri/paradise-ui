import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

/** `press` for a button, `tick` when a choice changes, `on` and `off` for a switch, the others for how something ended. */
export type Feel = "press" | "tick" | "on" | "off" | "success" | "warning" | "error";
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
  success: A.Confirm,
  warning: A.Long_Press,
  error: A.Reject,
};
const IOS: Record<Feel, () => Promise<void>> = {
  press: () => Haptics.impactAsync(Impact.Light),
  tick: () => Haptics.selectionAsync(),
  on: () => Haptics.impactAsync(Impact.Rigid),
  off: () => Haptics.impactAsync(Impact.Soft),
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
