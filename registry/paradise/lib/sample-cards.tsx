import { cn } from "cn";
import type { ReactNode } from "react";

/**
 * Twelve small prints in the manner of old matchbox labels, for the examples of the book, the pack and the cards. Flat inks
 * on cream paper, no files to load. Put your own in their place.
 */
const C = {
  cream: "#F7ECD8",
  ink: "#23222B",
  red: "#CF3F2E",
  rust: "#A52C22",
  gold: "#E8AA32",
  teal: "#2B7672",
  deep: "#1D5653",
  sky: "#9CC5C9",
  pink: "#EBAE9B",
  navy: "#25395F",
  night: "#182643",
  green: "#54774A",
  moss: "#34512F",
} as const;
export type SampleSet = "Sea" | "Garden" | "Sky";
export type SampleRarity = "common" | "uncommon" | "rare" | "legendary";
export type Sample = {
  id: string;
  number: number;
  name: string;
  set: SampleSet;
  rarity: SampleRarity;
  /** The colour behind everything, and the one of the name. */
  ground: string;
  accent: string;
  /** Both on a sheet of 226 by 262. */
  far: ReactNode;
  near: ReactNode;
};
/** Waves in a row, `y` high up, as one shape down to the foot. */
const waves = (y: number, r: number, shift = 0) =>
  `M${-r * 2 - shift} ${y}${`q${r / 2} ${-r * 0.75} ${r} 0t${r} 0`.repeat(Math.ceil(260 / r / 2) + 2)}V270H-60Z`;
const star = (x: number, y: number, r: number, fill: string = C.cream) => (
  <path
    key={`${x}-${y}`}
    fill={fill}
    d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`}
  />
);
const cloud = (x: number, y: number, s: number, fill: string) => (
  <path
    key={`${x}-${y}`}
    transform={`translate(${x} ${y}) scale(${s})`}
    fill={fill}
    d="M0 30a15 15 0 0 1 4-29 22 22 0 0 1 41-6 17 17 0 0 1 29 8 14 14 0 0 1 3 27Z"
  />
);
const spokes = (
  x: number,
  y: number,
  n: number,
  from: number,
  to: number,
  w: number,
  fill: string,
) =>
  Array.from({ length: n }, (_, i) => (
    <path
      key={i}
      fill={fill}
      transform={`rotate(${(360 / n) * i} ${x} ${y})`}
      d={`M${x - w * 0.35} ${y - from}h${w * 0.7}L${x + w} ${y - to}h${-w * 2}Z`}
    />
  ));

export const SAMPLES: readonly Sample[] = [
  {
    id: "lighthouse",
    number: 1,
    name: "Lighthouse",
    set: "Sea",
    rarity: "uncommon",
    ground: C.navy,
    accent: C.red,
    far: (
      <>
        <path fill="#3B5484" d="M113 72L-10 20v72Z M113 72l123-52v72Z" />
        {star(34, 128, 5)}
        {star(196, 124, 6)}
        {star(176, 26, 4)}
        {star(60, 22, 5)}
        <path fill={C.teal} d={waves(208, 22)} />
      </>
    ),
    near: (
      <>
        <path fill={C.cream} d="M91 92h44l13 126H78Z" />
        <path fill={C.red} d="M88.5 116h49l3.2 32H85.2Z M82.3 178h61.4l3.2 32H79Z" />
        <path fill={C.ink} d="M82 84h62v9H82Z M98 50h30v5H98Z" />
        <path fill={C.gold} d="M98 55h30v29H98Z" />
        <path fill={C.ink} d="M111 55h4v29h-4Z M113 24l17 26H96Z" />
        <circle cx="113" cy="24" r="4.5" fill={C.red} />
        <path
          fill={C.ink}
          d="M107 200a6 6 0 0 1 12 0v18h-12Z M108.500 128h9v10h-9Z M108.500 158h9v10h-9Z"
        />
        <path fill={C.ink} d="M44 236l22-22 26 4 30-8 34 6 24 20 12 30H30Z" />
        <path fill={C.deep} d={waves(238, 18, 9)} />
        <path
          fill="none"
          stroke={C.cream}
          strokeWidth="3"
          strokeLinecap="round"
          d="M30 252q8-7 16 0M168 250q8-7 16 0M96 254q8-7 16 0"
        />
      </>
    ),
  },
  {
    id: "whale",
    number: 2,
    name: "Whale",
    set: "Sea",
    rarity: "rare",
    ground: C.sky,
    accent: C.navy,
    far: (
      <>
        <circle cx="176" cy="54" r="26" fill={C.cream} />
        <path fill={C.teal} d={waves(112, 24)} />
        <path fill={C.deep} d={waves(222, 20, 10)} />
      </>
    ),
    near: (
      <>
        <path
          fill="none"
          stroke={C.cream}
          strokeWidth="6"
          strokeLinecap="round"
          d="M74 92V62M74 62q-4-20-24-16M74 62q4-20 24-16M74 70q-12-14-30-4M74 70q12-14 30-4"
        />
        <path
          fill={C.navy}
          d="M20 154q0-52 62-54 58-2 88 36 14 18 22-4l4-20q-20-2-26-20 20-4 30 10 10-14 28-10-4 20-20 24l-6 38q-10 52-74 54-108 4-108-54Z"
        />
        <path fill={C.cream} d="M22 166q30 14 66 6 16 24 48 34-10 2-24 2-78 2-90-42Z" />
        <path
          fill="none"
          stroke={C.navy}
          strokeWidth="2.500"
          strokeLinecap="round"
          d="M38 178q22 10 48 4M48 189q22 8 46 2M64 199q18 5 40 1"
        />
        <path fill={C.night} d="M96 170q28 0 34 40-28-4-38-34Z" />
        <circle cx="56" cy="146" r="7" fill={C.cream} />
        <circle cx="54" cy="147" r="3.800" fill={C.ink} />
      </>
    ),
  },
  {
    id: "boat",
    number: 3,
    name: "Sailing boat",
    set: "Sea",
    rarity: "common",
    ground: C.pink,
    accent: C.teal,
    far: (
      <>
        <circle cx="113" cy="112" r="72" fill={C.gold} />
        <path fill={C.pink} d="M36 136h154v5H36Z M36 150h154v7H36Z" />
        <path fill={C.navy} d={waves(178, 22)} />
      </>
    ),
    near: (
      <>
        <path fill={C.ink} d="M116 32h5v154h-5Z" />
        <path fill={C.cream} d="M112 42v126H46Q92 118 112 42Z" />
        <path fill={C.red} d="M125 54q46 44 50 114h-50Z" />
        <path fill={C.rust} d="M125 128h44q6 20 6 40h-50Z" />
        <path fill={C.red} d="M121 32l30 8-30 9Z" />
        <path fill={C.ink} d="M34 178h160q-8 36-34 40H70q-28-6-36-40Z" />
        <path fill={C.cream} d="M42 186h144l-3 8H45Z" />
        <path fill={C.night} d={waves(214, 18, 9)} />
        <path
          fill="none"
          stroke={C.sky}
          strokeWidth="3.500"
          strokeLinecap="round"
          d="M22 232q9-8 18 0t18 0M150 240q9-8 18 0t18 0M84 246q9-8 18 0"
        />
      </>
    ),
  },
  {
    id: "crab",
    number: 4,
    name: "Crab",
    set: "Sea",
    rarity: "common",
    ground: C.gold,
    accent: C.red,
    far: (
      <>
        <path fill={C.cream} d="M0 0h226v58q-20 14-38 0t-38 0-38 0-38 0-38 0-36 0Z" />
        <path fill={C.teal} d="M0 0h226v42q-20 14-38 0t-38 0-38 0-38 0-38 0-36 0Z" />
        {[
          [28, 100],
          [198, 92],
          [24, 226],
          [204, 232],
          [112, 244],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="4" fill="#C98A1D" />
        ))}
      </>
    ),
    near: (
      <>
        <path
          fill="none"
          stroke={C.rust}
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M66 178l-32 6-10 22M72 192l-26 16-4 22M160 178l32 6 10 22M154 192l26 16 4 22M66 158q-30-6-30-38M160 158q30-6 30-38"
        />
        <path
          fill={C.red}
          d="M36 132Q4 110 24 78l14 24 8-28q30 26-2 58Z M190 132q32-22 12-54l-14 24-8-28q-30 26 2 58Z"
        />
        <path fill="none" stroke={C.rust} strokeWidth="6" d="M94 142v-24M132 142v-24" />
        <circle cx="94" cy="114" r="11" fill={C.cream} />
        <circle cx="132" cy="114" r="11" fill={C.cream} />
        <circle cx="96" cy="115" r="5.500" fill={C.ink} />
        <circle cx="130" cy="115" r="5.500" fill={C.ink} />
        <path
          fill={C.red}
          d="M113 134c42 0 62 18 62 38 0 24-28 40-62 40s-62-16-62-40c0-20 20-38 62-38Z"
        />
        <path
          fill="none"
          stroke={C.ink}
          strokeWidth="5"
          strokeLinecap="round"
          d="M96 182q17 13 34 0"
        />
        <path fill={C.pink} d="M66 160q8-13 26-15-14 8-16 21Z" />
      </>
    ),
  },
  {
    id: "lemon",
    number: 5,
    name: "Lemon",
    set: "Garden",
    rarity: "common",
    ground: C.teal,
    accent: C.gold,
    far: (
      <>
        {[
          [22, 30],
          [204, 26],
          [18, 142],
          [212, 168],
          [120, 22],
          [30, 238],
          [128, 246],
        ].map(([x, y]) => (
          <path
            key={`${x}${y}`}
            fill={C.deep}
            transform={`translate(${x} ${y}) rotate(${(x ?? 0) * 3})`}
            d="M0-16Q12 0 0 16-12 0 0-16Z"
          />
        ))}
      </>
    ),
    near: (
      <>
        <path fill={C.green} d="M112 78Q128 30 184 34q-8 44-62 48Z" />
        <path
          fill="none"
          stroke={C.moss}
          strokeWidth="3"
          strokeLinecap="round"
          d="M116 78q20-24 52-34"
        />
        <path
          fill={C.gold}
          d="M108 72q10-2 14 6 58 18 58 72 0 30-20 48 0 12-10 16-10 2-18-6-60 6-84-40-22-52 26-84 12-14 34-12Z"
        />
        <path fill="#F6CB68" d="M60 122q8-24 32-30-16 14-18 34-2 12-10 10-6-4-4-14Z" />
        <circle cx="68" cy="192" r="46" fill={C.cream} />
        <circle cx="68" cy="192" r="46" fill="none" stroke={C.gold} strokeWidth="7" />
        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={i}
            fill="#F2C04E"
            transform={`rotate(${i * 45 + 8} 68 192)`}
            d="M68 186l-12-26q12-8 24 0Z"
          />
        ))}
      </>
    ),
  },
  {
    id: "tulip",
    number: 6,
    name: "Tulip",
    set: "Garden",
    rarity: "uncommon",
    ground: C.cream,
    accent: C.green,
    far: (
      <>
        <circle cx="113" cy="98" r="82" fill={C.sky} />
        <path fill={C.pink} d="M0 214q56-26 113-8t113-6v70H0Z" />
      </>
    ),
    near: (
      <>
        <path fill={C.green} d="M109 120h8v124h-8Z M112 240Q42 232 30 136q58 22 82 104Z" />
        <path fill={C.moss} d="M114 240q70-14 80-124-62 34-80 124Z" />
        <path fill={C.rust} d="M113 26q26 30 26 62t-26 46q-26-14-26-46t26-62Z" />
        <path fill={C.red} d="M64 40q36 14 48 50 4 24 1 50-52-2-55-50-1-28 6-50Z" />
        <path fill="#E2604B" d="M162 40q-36 14-48 50-4 24-1 50 52-2 55-50 1-28-6-50Z" />
        <path
          fill="none"
          stroke={C.rust}
          strokeWidth="3"
          strokeLinecap="round"
          d="M78 70q14 18 18 42M148 70q-14 18-18 42"
        />
      </>
    ),
  },
  {
    id: "mushroom",
    number: 7,
    name: "Mushroom",
    set: "Garden",
    rarity: "common",
    ground: C.moss,
    accent: C.red,
    far: (
      <>
        {[20, 62, 164, 206].map((x, i) => (
          <path
            key={x}
            fill={C.green}
            d={`M${x} ${i % 2 ? 30 : 8}l26 60h-13l24 60h-15l20 70h-84l20-70h-15l24-60h-13Z`}
          />
        ))}
        <path fill="#263D23" d="M0 212q60-20 113-6t113-4v68H0Z" />
      </>
    ),
    near: (
      <>
        <path fill={C.cream} d="M88 126h50q-4 50 12 92 4 12-10 14H86q-14-2-10-14 16-42 12-92Z" />
        <path fill="#DCC8A4" d="M122 126h16q-4 50 12 92 4 12-10 14h-16q10-50-2-106Z" />
        <path fill={C.pink} d="M56 124h114q-8 22-57 22t-57-22Z" />
        <path
          fill={C.red}
          d="M113 34c58 0 88 44 88 78 0 14-14 18-28 18H53c-14 0-28-4-28-18 0-34 30-78 88-78Z"
        />
        <circle cx="96" cy="66" r="14" fill={C.cream} />
        <circle cx="146" cy="82" r="17" fill={C.cream} />
        <circle cx="62" cy="100" r="12" fill={C.cream} />
        <circle cx="106" cy="108" r="9" fill={C.cream} />
        <path fill={C.cream} d="M180 130q-6-14 6-20 8-2 14 2 0 16-20 18Z" />
        <path
          fill={C.green}
          d="M18 262q4-32 18-44 2 22 12 30 2-14 12-22 2 26 10 36Z M160 262q2-22 14-32 4 12 10 16 4-20 18-28 0 26 8 44Z"
        />
      </>
    ),
  },
  {
    id: "snail",
    number: 8,
    name: "Snail",
    set: "Garden",
    rarity: "uncommon",
    ground: C.green,
    accent: C.gold,
    far: (
      <>
        <path fill={C.moss} d="M-10 74Q60 20 130 66T240 40v230H-10Z" />
        <path fill={C.cream} d="M196 24a14 14 0 1 0 1 0Z" />
      </>
    ),
    near: (
      <>
        <path
          fill={C.pink}
          d="M22 216q34-6 56-30 60 26 88-12 12-22 8-58 0-22 18-22 22 2 20 36-2 62-52 86-22 10-60 10H34q-14-2-12-10Z"
        />
        <path
          fill="none"
          stroke={C.pink}
          strokeWidth="6"
          strokeLinecap="round"
          d="M184 100q-10-22-20-28M200 98q4-20 12-28"
        />
        <circle cx="163" cy="70" r="6" fill={C.ink} />
        <circle cx="213" cy="68" r="6" fill={C.ink} />
        <path
          fill="none"
          stroke={C.ink}
          strokeWidth="3.500"
          strokeLinecap="round"
          d="M196 130q8 6 14-2"
        />
        <circle cx="98" cy="140" r="64" fill={C.gold} />
        <path
          fill="none"
          stroke={C.red}
          strokeWidth="13"
          strokeLinecap="round"
          d="M98 140q-2-14 13-14 22 2 22 24-2 28-34 28-40-4-40-42 4-46 48-46 34 2 46 32"
        />
        <path fill={C.ink} d="M8 226h210v7H8Z" />
        <path
          fill="none"
          stroke={C.cream}
          strokeWidth="3"
          strokeLinecap="round"
          d="M20 246h34M72 246h18M140 246h50"
        />
      </>
    ),
  },
  {
    id: "moon",
    number: 9,
    name: "Moon",
    set: "Sky",
    rarity: "uncommon",
    ground: C.night,
    accent: C.gold,
    far: (
      <>
        <circle cx="113" cy="118" r="96" fill="#22355B" />
        <circle cx="113" cy="118" r="76" fill="#2E4674" />
        {star(28, 34, 9, C.gold)}
        {star(198, 40, 7)}
        {star(206, 208, 8, C.gold)}
        {star(24, 196, 6)}
        {star(150, 16, 5)}
      </>
    ),
    near: (
      <>
        <path fill={C.cream} d="M130 50a70 70 0 1 0 50 104 58 58 0 0 1-50-104Z" />
        <path
          fill="#DCC8A4"
          d="M66 78a13 13 0 1 0 1 0Z M84 142a17 17 0 1 0 1 0Z M58 126a7 7 0 1 0 1 0Z"
        />
        {star(156, 98, 17, C.gold)}
        {cloud(18, 200, 1.05, C.pink)}
        {cloud(118, 188, 1.15, C.sky)}
      </>
    ),
  },
  {
    id: "kite",
    number: 10,
    name: "Kite",
    set: "Sky",
    rarity: "common",
    ground: C.sky,
    accent: C.red,
    far: (
      <>
        {cloud(-14, 40, 0.9, C.cream)}
        {cloud(158, 150, 1, C.cream)}
        <path fill={C.green} d="M-10 236q70-30 130-8t116-10v60H-10Z" />
      </>
    ),
    near: (
      <>
        <path fill="none" stroke={C.ink} strokeWidth="2.500" d="M92 164q-34 26-12 44t-22 46" />
        <path fill={C.red} d="M134 24L68 84l24 80Z" />
        <path fill={C.gold} d="M134 24l46 80-88 60Z" />
        <path fill={C.navy} d="M68 84l45 10-21 70Z" />
        <path fill={C.cream} d="M113 94l67 10-88 60Z" />
        <path fill="none" stroke={C.ink} strokeWidth="3" d="M134 24L92 164M68 84l112 20" />
        <path fill={C.red} d="M74 188l-18-6 2 18Zm4 2l18-4-4 18Z" />
        <path fill={C.navy} d="M78 220l-18-2 6 17Zm4 0l16-8 0 18Z" />
      </>
    ),
  },
  {
    id: "owl",
    number: 11,
    name: "Owl",
    set: "Sky",
    rarity: "rare",
    ground: C.rust,
    accent: C.navy,
    far: (
      <>
        <circle cx="113" cy="106" r="90" fill={C.gold} />
        <path fill={C.ink} d="M-4 208q60-12 120-4t114-10v12q-54 16-114 10T-4 222Z" />
        <path fill={C.moss} d="M22 208q-12-20 4-34 14 16 4 34Z M206 198q0-22 16-28 4 18-8 30Z" />
      </>
    ),
    near: (
      <>
        <path
          fill={C.navy}
          d="M56 44q22 16 57 16t57-16q8 26 2 44 12 30 6 66-8 50-65 52-57-2-65-52-6-36 6-66-6-18 2-44Z"
        />
        <path
          fill={C.night}
          d="M56 96q-14 40-4 72 8 22 26 30 2-60-22-102Z M170 96q14 40 4 72-8 22-26 30-2-60 22-102Z"
        />
        <circle cx="88" cy="96" r="25" fill={C.cream} />
        <circle cx="138" cy="96" r="25" fill={C.cream} />
        <circle cx="91" cy="97" r="13" fill={C.ink} />
        <circle cx="135" cy="97" r="13" fill={C.ink} />
        <circle cx="95" cy="92" r="4" fill={C.cream} />
        <circle cx="139" cy="92" r="4" fill={C.cream} />
        <path fill={C.gold} d="M113 104l10 12-10 18-10-18Z" />
        <path
          fill="none"
          stroke={C.sky}
          strokeWidth="4"
          strokeLinecap="round"
          d="M88 146q6 8 12 0t12 0 12 0 12 0M94 162q6 8 12 0t12 0 12 0M100 178q6 8 12 0t12 0"
        />
        <path fill={C.gold} d="M86 200h7v14h-7Zm10 0h7v14h-7Zm24 0h7v14h-7Zm10 0h7v14h-7Z" />
      </>
    ),
  },
  {
    id: "comet",
    number: 12,
    name: "Comet",
    set: "Sky",
    rarity: "legendary",
    ground: C.ink,
    accent: C.gold,
    far: (
      <>
        {star(36, 180, 8)}
        {star(190, 214, 10, C.gold)}
        {star(24, 60, 5)}
        {star(120, 234, 5)}
        {star(206, 130, 6)}
        {star(60, 236, 7, C.pink)}
        {star(132, 40, 4)}
        <path fill={C.red} d="M240-34L240 26 100 196 66 162Z" />
        <path fill={C.gold} d="M240-10v44L108 190 82 162Z" />
        <path fill={C.pink} d="M240 6v22L110 184l-14-14Z" />
      </>
    ),
    near: (
      <>
        {spokes(84, 178, 12, 44, 60, 4, C.gold)}
        <circle cx="84" cy="178" r="41" fill={C.red} />
        <circle cx="84" cy="178" r="31" fill={C.gold} />
        <circle cx="84" cy="178" r="20" fill={C.cream} />
        <circle cx="77" cy="175" r="3" fill={C.ink} />
        <circle cx="91" cy="175" r="3" fill={C.ink} />
        <path
          fill="none"
          stroke={C.ink}
          strokeWidth="2.500"
          strokeLinecap="round"
          d="M78 184q6 6 12 0"
        />
      </>
    ),
  },
];
export const sample = (id: string) => SAMPLES.find((s) => s.id === id) ?? (SAMPLES[0] as Sample);

/** One picture of a card, without the paper round it. */
export function SampleArt({
  of,
  layer,
  className,
}: {
  of: Sample;
  layer?: "far" | "near";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 226 262"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className={cn("block size-full", className)}
    >
      {layer !== "near" && <rect width="226" height="262" fill={of.ground} />}
      {layer !== "near" && of.far}
      {layer !== "far" && of.near}
    </svg>
  );
}
const MARK: Record<SampleRarity, number> = { common: 1, uncommon: 2, rare: 3, legendary: 4 };
/** The front of a sample card: a picture, its name and as many dots as it is rare. One drawing, so it fits any width. */
export function SampleCard({ of, className }: { of: Sample; className?: string }) {
  return (
    <svg
      viewBox="0 0 250 350"
      role="img"
      aria-label={of.name}
      className={cn("block size-full select-none", className)}
    >
      <rect
        x="0.75"
        y="0.75"
        width="248.500"
        height="348.500"
        rx="12"
        fill="#F7ECD8"
        stroke="#dccfb4"
        strokeWidth="1.500"
      />
      <svg
        x="12"
        y="12"
        width="226"
        height="262"
        viewBox="0 0 226 262"
        preserveAspectRatio="xMidYMid slice"
      >
        <rect width="226" height="262" fill={of.ground} />
        {of.far}
        {of.near}
      </svg>
      <rect
        x="10"
        y="10"
        width="230"
        height="266"
        rx="8"
        fill="none"
        stroke="#F7ECD8"
        strokeWidth="5"
      />
      <text x="15" y="308" fontSize="24" fontWeight="800" letterSpacing="-0.7" fill="#23222B">
        {of.name}
      </text>
      <text x="15" y="327" fontSize="13" fontWeight="700" fill="#6d6353">
        {of.set}, no. {of.number}
      </text>
      {Array.from({ length: MARK[of.rarity] }, (_, i) => (
        <circle key={i} cx={230 - i * 14} cy="308" r="5" fill={of.accent} />
      ))}
    </svg>
  );
}
/** The back all sample cards share. */
export function SampleBack({ className }: { className?: string }) {
  return (
    <span className={cn("@container block size-full", className)}>
      <svg viewBox="0 0 250 350" aria-hidden className="block size-full rounded-[5cqw]">
        <rect width="250" height="350" fill={C.cream} />
        <rect x="12" y="12" width="226" height="326" rx="6" fill={C.navy} />
        {[0, 1].map((side) => (
          <g key={side} transform={side ? "rotate(180 125 175)" : undefined}>
            {Array.from({ length: 5 }, (_, i) => (
              <path
                key={i}
                fill={i % 2 ? C.navy : C.sky}
                d={`M${35 + i * 18} 175a${90 - i * 18} ${90 - i * 18} 0 0 1 ${180 - i * 36} 0Z`}
              />
            ))}
            <circle cx="125" cy="52" r="13" fill={C.gold} />
            <path fill={C.sky} d="M12 12h40a40 40 0 0 1-40 40ZM238 12h-40a40 40 0 0 0 40 40Z" />
          </g>
        ))}
        <rect x="35" y="171" width="180" height="8" fill={C.cream} />
        <circle cx="125" cy="175" r="20" fill={C.cream} />
        <circle cx="125" cy="175" r="12" fill={C.red} />
      </svg>
    </span>
  );
}
