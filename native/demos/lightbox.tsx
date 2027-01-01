import { View } from "react-native";
import { Lightbox, LightboxContent, LightboxTrigger } from "@/registry/paradise/ui/lightbox";
import { Button } from "@/registry/paradise/ui/button";

/** Drawings with thin lines, worth a closer look. */
const picture = (ground: string, rings: number) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="${ground}"/>${Array.from({ length: rings }, (_, i) => `<circle cx="400" cy="250" r="${(i + 1) * 20}" fill="none" stroke="#f4efe6" stroke-width="2"/>`).join("")}</svg>`)}`;
const ITEMS = [
  { src: picture("#2f5d8a", 11), alt: "eleven rings", caption: "Double tap or pinch to zoom." },
  { src: picture("#6b4a6e", 7), alt: "seven rings", caption: "Swipe or use the arrows to go on." },
  { src: picture("#3f6b4f", 4), alt: "four rings", name: "four-rings.svg" },
];

export default function Demo() {
  return (
    <Lightbox items={ITEMS} loop>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        <LightboxTrigger render={<Button />}>Open the drawings</LightboxTrigger>
        <LightboxTrigger index={2} render={<Button variant="outline" />}>
          Open the last one
        </LightboxTrigger>
      </View>
      <LightboxContent label="Drawings of rings" />
    </Lightbox>
  );
}
