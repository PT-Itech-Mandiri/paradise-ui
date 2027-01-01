import { Gallery } from "@/registry/paradise/ui/gallery";

const COLOURS = ["#3f6b4f", "#6b4a6e", "#b4552f", "#2f5d8a", "#8a7a2f", "#455a64"];
/** A drawing with a number, so the example needs no files. */
const picture = (n: number) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="${COLOURS[n % COLOURS.length]}"/><circle cx="${110 + (n % 3) * 90}" cy="150" r="70" fill="#f2c14e"/><text x="200" y="330" font-family="sans-serif" font-size="80" text-anchor="middle" fill="#f4efe6">${n + 1}</text></svg>`)}`;
const ITEMS = Array.from({ length: 14 }, (_, i) => ({
  src: picture(i),
  alt: `drawing ${i + 1}`,
  name: `drawing-${i + 1}.svg`,
  caption: `Drawing ${i + 1}: a sun over a plain ground.`,
}));

export default function Demo() {
  return (
    <Gallery label="Drawings" noun="drawings" items={ITEMS} size={8} style={{ maxWidth: 576 }} />
  );
}
