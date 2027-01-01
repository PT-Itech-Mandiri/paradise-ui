import { ImageCompare } from "@/registry/paradise/ui/image-compare";

const picture = (sky: string, hill: string, light: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="${sky}"/><circle cx="470" cy="100" r="46" fill="${light}"/><path d="M0 300 180 150 330 270 460 190 640 310V360H0Z" fill="${hill}"/></svg>`)}`;

export default function Demo() {
  return (
    <ImageCompare
      style={{ maxWidth: 512 }}
      before={{ src: picture("#9ec5e8", "#3f6b4f", "#f2c14e"), alt: "hills by day", label: "Day" }}
      after={{
        src: picture("#2f3b63", "#17223b", "#c9d2dc"),
        alt: "hills by night",
        label: "Night",
      }}
    />
  );
}
