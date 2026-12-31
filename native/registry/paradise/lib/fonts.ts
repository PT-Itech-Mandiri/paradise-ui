import { GeistMono_500Medium } from "@expo-google-fonts/geist-mono/500Medium";
import { PlusJakartaSans_400Regular } from "@expo-google-fonts/plus-jakarta-sans/400Regular";
import { PlusJakartaSans_500Medium } from "@expo-google-fonts/plus-jakarta-sans/500Medium";
import { PlusJakartaSans_600SemiBold } from "@expo-google-fonts/plus-jakarta-sans/600SemiBold";
import { PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans/700Bold";
import { PlusJakartaSans_800ExtraBold } from "@expo-google-fonts/plus-jakarta-sans/800ExtraBold";
import { useFonts } from "expo-font";
import { FONTS } from "@/registry/paradise/lib/theme";

/** Plus Jakarta Sans and Geist Mono, both under the SIL Open Font License. True when the app can be shown. */
export function useParadiseFonts() {
  const [ready, wrong] = useFonts([
    {
      fontFamily: FONTS.sans,
      fontDefinitions: [
        { path: PlusJakartaSans_400Regular, weight: 400, style: "normal" },
        { path: PlusJakartaSans_500Medium, weight: 500, style: "normal" },
        { path: PlusJakartaSans_600SemiBold, weight: 600, style: "normal" },
        { path: PlusJakartaSans_700Bold, weight: 700, style: "normal" },
        { path: PlusJakartaSans_800ExtraBold, weight: 800, style: "normal" },
      ],
    },
    {
      fontFamily: FONTS.mono,
      fontDefinitions: [{ path: GeistMono_500Medium, weight: 500, style: "normal" }],
    },
  ]);
  // Without the fonts the app still works, in the letters of the phone.
  return ready || wrong !== null;
}
