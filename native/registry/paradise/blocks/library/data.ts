/** Invented pictures and files of a workshop, drawn here so that nothing is fetched. */
import type { MediaItem } from "@/registry/paradise/ui/lightbox";

const svg = (body: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">${body}</svg>`)}`;
const ground = (fill: string) => `<rect width="800" height="600" fill="${fill}"/>`;
const holes = (n: number, r: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return `<circle cx="${400 + Math.cos(a) * r}" cy="${300 + Math.sin(a) * r}" r="22" fill="#1f2937"/>`;
  }).join("");
const flange = (back: string, steel: string) =>
  svg(
    `${ground(back)}<circle cx="400" cy="300" r="205" fill="${steel}"/><circle cx="400" cy="300" r="100" fill="${back}"/>${holes(8, 153)}`,
  );
const pipes = (back: string, steel: string) =>
  svg(
    `${ground(back)}${[0, 1, 2].map((row) => [0, 1, 2, 3].map((i) => `<circle cx="${160 + i * 160 + (row % 2) * 40}" cy="${180 + row * 140}" r="70" fill="${steel}"/><circle cx="${160 + i * 160 + (row % 2) * 40}" cy="${180 + row * 140}" r="42" fill="#111827"/>`).join("")).join("")}`,
  );
const plate = (back: string, steel: string) =>
  svg(
    `${ground(back)}<path d="M110 150h580v300H110z" fill="${steel}"/><path d="M110 300h580" stroke="#1f2937" stroke-width="6" stroke-dasharray="24 16"/><path d="M400 150v300" stroke="#1f2937" stroke-width="6"/>`,
  );
const seam = (done: boolean) =>
  svg(
    `${ground("#374151")}<rect y="120" width="800" height="360" fill="#9ca3af"/><rect y="285" width="800" height="30" fill="#1f2937"/>${
      done
        ? Array.from(
            { length: 34 },
            (_, i) =>
              `<ellipse cx="${18 + i * 23}" cy="300" rx="22" ry="34" fill="#b45309" stroke="#78350f" stroke-width="4"/>`,
          ).join("")
        : ""
    }`,
  );

const picture = (src: string, alt: string, name: string): MediaItem => ({
  src,
  alt,
  name: `${name}.svg`,
  caption: alt,
});

export const PICTURES: readonly MediaItem[] = [
  picture(flange("#dbeafe", "#64748b"), "Blind flange on the bench", "flange-bench"),
  picture(pipes("#fef3c7", "#78716c"), "Pipe ends in the rack", "rack-ends"),
  picture(plate("#dcfce7", "#6b7280"), "Marked plate before the cut", "plate-marks"),
  picture(seam(true), "Finished girth weld", "girth-weld"),
  picture(flange("#fee2e2", "#475569"), "Slip-on flange, fitted", "flange-fit"),
  picture(pipes("#e0e7ff", "#94a3b8"), "Bundle ready to move", "bundle"),
  picture(plate("#f3e8ff", "#57534e"), "Base plate layout", "base-plate"),
  picture(seam(false), "Fit-up before welding", "fit-up"),
  picture(flange("#ccfbf1", "#525252"), "Orifice flange set", "orifice-set"),
  picture(pipes("#ffedd5", "#737373"), "Returned offcuts", "offcuts"),
];

export const WELD = {
  before: { src: seam(false), alt: "The joint before welding", label: "Fit-up" },
  after: { src: seam(true), alt: "The joint after welding", label: "Welded" },
};

export const NOTE = `Weld check, joint J-14
Process: root TIG, fill stick
Preheat: 100 degrees C
Visual: passed
Notes: cap is even, no undercut seen.
`;

export type Doc = {
  id: string;
  name: string;
  kind: "Drawing" | "Photo" | "Report";
  by: string;
  size: number;
  added: string;
};
export const DOCS: readonly Doc[] = [
  {
    id: "d1",
    name: "Isometric line 12",
    kind: "Drawing",
    by: "Fitter",
    size: 482_000,
    added: "12 Jan",
  },
  {
    id: "d2",
    name: "Girth weld J-14",
    kind: "Photo",
    by: "Welder",
    size: 2_140_000,
    added: "11 Jan",
  },
  {
    id: "d3",
    name: "Pressure test sheet",
    kind: "Report",
    by: "Inspector",
    size: 96_000,
    added: "9 Jan",
  },
  {
    id: "d4",
    name: "Base plate layout",
    kind: "Drawing",
    by: "Draughter",
    size: 310_000,
    added: "8 Jan",
  },
  {
    id: "d5",
    name: "Rack after count",
    kind: "Photo",
    by: "Storekeeper",
    size: 1_780_000,
    added: "6 Jan",
  },
];

export const COLOURS = [
  { value: "#2563eb", label: "Blue" },
  { value: "#dc2626", label: "Red" },
  { value: "#ca8a04", label: "Yellow" },
  { value: "#16a34a", label: "Green" },
  { value: "#7c3aed", label: "Violet" },
  { value: "#475569", label: "Slate" },
];
