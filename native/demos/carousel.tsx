import { View } from "react-native";
import { Picture } from "@/registry/paradise/lib/picture";
import {
  Carousel,
  CarouselNext,
  CarouselPages,
  CarouselPlay,
  CarouselPrevious,
  CarouselSlide,
  CarouselThumbnails,
  CarouselViewport,
} from "@/registry/paradise/ui/carousel";

/** A drawing of hills, so the example needs no files. */
const picture = (sky: string, hill: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="${sky}"/><circle cx="480" cy="100" r="46" fill="#f2c14e"/><path d="M0 300 180 150 330 270 460 190 640 310V360H0Z" fill="${hill}"/></svg>`)}`;
const SLIDES = [
  { src: picture("#9ec5e8", "#3f6b4f"), alt: "green hills at noon" },
  { src: picture("#f0b08a", "#6b4a6e"), alt: "violet hills at dusk" },
  { src: picture("#2f3b63", "#17223b"), alt: "dark hills at night" },
  { src: picture("#c9dfe3", "#5b7c8d"), alt: "blue hills in the morning" },
];

export default function Demo() {
  return (
    <Carousel label="Hills through the day" style={{ maxWidth: 448 }} loop autoplay={5000}>
      <CarouselViewport>
        {SLIDES.map((s, i) => (
          <CarouselSlide key={s.alt} accessibilityLabel={`${i + 1} of ${SLIDES.length}`}>
            <View style={{ aspectRatio: 16 / 9 }}>
              <Picture src={s.src} alt={s.alt} />
            </View>
          </CarouselSlide>
        ))}
      </CarouselViewport>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 4,
        }}
      >
        <CarouselPrevious />
        <CarouselPages />
        <CarouselPlay />
        <CarouselNext />
      </View>
      <CarouselThumbnails items={SLIDES} />
    </Carousel>
  );
}
