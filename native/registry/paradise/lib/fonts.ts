import { Archivo_500Medium } from "@expo-google-fonts/archivo/500Medium";
import { Archivo_600SemiBold } from "@expo-google-fonts/archivo/600SemiBold";
import { Archivo_700Bold } from "@expo-google-fonts/archivo/700Bold";
import { Archivo_800ExtraBold } from "@expo-google-fonts/archivo/800ExtraBold";
import { GeistMono_400Regular } from "@expo-google-fonts/geist-mono/400Regular";
import { GeistMono_500Medium } from "@expo-google-fonts/geist-mono/500Medium";
import { PlusJakartaSans_400Regular } from "@expo-google-fonts/plus-jakarta-sans/400Regular";
import { PlusJakartaSans_500Medium } from "@expo-google-fonts/plus-jakarta-sans/500Medium";
import { PlusJakartaSans_600SemiBold } from "@expo-google-fonts/plus-jakarta-sans/600SemiBold";
import { PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans/700Bold";
import { PlusJakartaSans_800ExtraBold } from "@expo-google-fonts/plus-jakarta-sans/800ExtraBold";
import { useFonts } from "expo-font";
import { FONTS } from "@/registry/paradise/lib/theme";

/** Archivo for headlines, Plus Jakarta Sans for text and Geist Mono for codes, all under the SIL Open Font License. True when the app can be shown. */
export function useParadiseFonts() {
  const [ready, wrong] = useFonts([
    {
      fontFamily: FONTS.heading,
      fontDefinitions: [
        { path: Archivo_500Medium, weight: 500, style: "normal" },
        { path: Archivo_600SemiBold, weight: 600, style: "normal" },
        { path: Archivo_700Bold, weight: 700, style: "normal" },
        { path: Archivo_800ExtraBold, weight: 800, style: "normal" },
      ],
    },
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
      fontDefinitions: [
        { path: GeistMono_400Regular, weight: 400, style: "normal" },
        { path: GeistMono_500Medium, weight: 500, style: "normal" },
      ],
    },
  ]);
  // Without the fonts the app still works, in the letters of the phone.
  return ready || wrong !== null;
}
