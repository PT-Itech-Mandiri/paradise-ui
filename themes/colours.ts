import { contrast } from "../shared/contrast.ts";
import { mix } from "./mix.ts";
/**
 * Colours of the styles in light and dark, all from the brand colours. The names are shadcn's, with success, warning,
 * info and `link` (the accent as text) beside them. `edge` is the line round a button or a card.
 */
export type Mode = "light" | "dark";
export type Colours = Record<string, string>;
const INK = "#15181E";
const CREAM = "#F7F3EA";

const signal = {
  light: {
    success: "#1F6F6C",
    "success-soft": "#D6EBE6",
    warning: "#9A3F06",
    "warning-soft": "#FFE3CA",
    info: "#22426F",
    "info-soft": "#DBE4F1",
    destructive: "#B3141C",
    "destructive-soft": "#FCDFDD",
  },
  dark: {
    success: "#6CCBC2",
    "success-soft": "#1B3A39",
    warning: "#FF9A4D",
    "warning-soft": "#45290F",
    info: "#8DB4E8",
    "info-soft": "#1F3250",
    destructive: "#FF8A85",
    "destructive-soft": "#4A1F22",
  },
} as const;
/**
 * The grounds of the signals where a style needs its own: its hovered or chosen row is so near the shared one that a badge would
 * lose its shape. Same hue, a little deeper in light and lighter in dark. tests/apart.test.ts says how near is too near.
 */
type Soft = "success-soft" | "warning-soft" | "info-soft" | "destructive-soft";
const SOFT: Partial<Record<StyleId, Partial<Record<Mode, Partial<Record<Soft, string>>>>>> = {
  steel: { light: { "success-soft": "#D2E8E3", "info-soft": "#D7DFEB" } },
  pop: { dark: { "info-soft": "#1E3251" } },
  console: {
    light: {
      "success-soft": "#CCE8E1",
      "warning-soft": "#F9DCC2",
      "info-soft": "#D3DEEC",
      "destructive-soft": "#F6D6D4",
    },
  },
  linen: { light: { "destructive-soft": "#FAD9D7" } },
  foundry: {
    light: { "success-soft": "#CBEAE3", "info-soft": "#CDD7E5", "destructive-soft": "#F8D8D5" },
  },
  brand: { light: { "warning-soft": "#FEE6D0" } },
};
const chart = {
  light: {
    "chart-1": "#22426F",
    "chart-2": "#D9590A",
    "chart-3": "#2F8F8A",
    "chart-4": "#A67A00",
    "chart-5": "#D8141C",
  },
  dark: {
    "chart-1": "#8DB4E8",
    "chart-2": "#FF9A4D",
    "chart-3": "#4FB3AB",
    "chart-4": "#F5C400",
    "chart-5": "#FF5A55",
  },
} as const;

type Ground = {
  background: string;
  foreground: string;
  card: string;
  popover: string;
  muted: string;
  "muted-foreground": string;
  accent: string;
  /** A neutral badge. Apart from every ground a row can have, also under the pointer and when it is chosen. */
  tag: string;
  secondary: string;
  "secondary-foreground": string;
  border: string;
  input: string;
  edge: string;
  sidebar: string;
  "sidebar-foreground": string;
  "sidebar-primary": string;
  "sidebar-primary-foreground": string;
  "sidebar-accent": string;
  "sidebar-border": string;
};
const GROUND: Record<StyleId, Record<Mode, Ground>> = {
  lobby: {
    light: {
      background: "#FBF6EC",
      foreground: INK,
      card: "#FFFFFF",
      popover: "#FFFFFF",
      muted: "#F5ECDC",
      "muted-foreground": "#5B616B",
      accent: "#F7EEDD",
      tag: "#E7DDCC",
      secondary: "#22426F",
      "secondary-foreground": "#FFFFFF",
      border: "#E6DCC9",
      input: "#94896F",
      edge: "#D9CDB5",
      sidebar: "#22426F",
      "sidebar-foreground": "#E6ECF5",
      "sidebar-primary": "#FBF6EC",
      "sidebar-primary-foreground": "#22426F",
      "sidebar-accent": "#2E5285",
      "sidebar-border": "#3A5E91",
    },
    dark: {
      background: "#15181E",
      foreground: CREAM,
      card: "#1F242D",
      popover: "#262C36",
      muted: "#2A303B",
      "muted-foreground": "#B4BAC3",
      accent: "#343B47",
      tag: "#414957",
      secondary: "#33527F",
      "secondary-foreground": "#FFFFFF",
      border: "#343B47",
      input: "#7C8594",
      edge: "#454D5A",
      sidebar: "#1A2638",
      "sidebar-foreground": "#D5DEEB",
      "sidebar-primary": "#F3E9D6",
      "sidebar-primary-foreground": "#1A2638",
      "sidebar-accent": "#27374F",
      "sidebar-border": "#2F405B",
    },
  },
  steel: {
    light: {
      background: "#EEF0F3",
      foreground: INK,
      card: "#FFFFFF",
      popover: "#FFFFFF",
      muted: "#E6E9ED",
      "muted-foreground": "#525963",
      accent: "#E3E9F2",
      tag: "#D4D8DC",
      secondary: "#DDE1E7",
      "secondary-foreground": "#1B2530",
      border: "#CBD0D7",
      input: "#7B838E",
      edge: "#A9B0BA",
      sidebar: "#1C222B",
      "sidebar-foreground": "#C9D0D9",
      "sidebar-primary": "#343D4A",
      "sidebar-primary-foreground": "#FFFFFF",
      "sidebar-accent": "#2A323D",
      "sidebar-border": "#343D4A",
    },
    dark: {
      background: "#0F1216",
      foreground: "#E8EBEF",
      card: "#171B21",
      popover: "#1D2229",
      muted: "#222830",
      "muted-foreground": "#A6AEB9",
      accent: "#29313C",
      tag: "#363E48",
      secondary: "#2D343F",
      "secondary-foreground": "#E8EBEF",
      border: "#2E353F",
      input: "#717A87",
      edge: "#48515E",
      sidebar: "#0A0D10",
      "sidebar-foreground": "#B8C0CA",
      "sidebar-primary": "#29313C",
      "sidebar-primary-foreground": "#FFFFFF",
      "sidebar-accent": "#1B2128",
      "sidebar-border": "#262D36",
    },
  },
  outline: {
    light: {
      background: "#FFFFFF",
      foreground: INK,
      card: "#FFFFFF",
      popover: "#FFFFFF",
      muted: "#F6F4EF",
      "muted-foreground": "#5B616B",
      accent: "#F3F1EB",
      tag: "#DEDCD6",
      secondary: "#E3E0D8",
      "secondary-foreground": INK,
      border: "#DEDCD6",
      input: "#767C86",
      edge: INK,
      sidebar: "#FFFFFF",
      "sidebar-foreground": "#3E444D",
      "sidebar-primary": "#FFFFFF",
      "sidebar-primary-foreground": INK,
      "sidebar-accent": "#F3F1EB",
      "sidebar-border": "#DEDCD6",
    },
    dark: {
      background: "#111317",
      foreground: CREAM,
      card: "#111317",
      popover: "#181B21",
      muted: "#1C2027",
      "muted-foreground": "#AEB4BD",
      accent: "#22272F",
      tag: "#2F343D",
      secondary: "#2C323C",
      "secondary-foreground": CREAM,
      border: "#30353E",
      input: "#7F8794",
      edge: "#C9CCD1",
      sidebar: "#111317",
      "sidebar-foreground": "#C4C9D0",
      "sidebar-primary": "#111317",
      "sidebar-primary-foreground": CREAM,
      "sidebar-accent": "#22272F",
      "sidebar-border": "#30353E",
    },
  },
  pop: {
    light: {
      background: "#F7EBD0",
      foreground: INK,
      card: "#FFFFFF",
      popover: "#FFFFFF",
      muted: "#F9F1DF",
      "muted-foreground": "#50565F",
      accent: "#FFE88A",
      tag: "#E8E0CC",
      secondary: "#F5C400",
      "secondary-foreground": INK,
      border: INK,
      input: INK,
      edge: INK,
      sidebar: "#F5C400",
      "sidebar-foreground": INK,
      "sidebar-primary": INK,
      "sidebar-primary-foreground": "#FFFFFF",
      "sidebar-accent": "#FFDC4A",
      "sidebar-border": INK,
    },
    dark: {
      background: "#1B2130",
      foreground: CREAM,
      card: "#262E40",
      popover: "#262E40",
      muted: "#313A4F",
      "muted-foreground": "#C2C8D3",
      accent: "#36405A",
      tag: "#434E68",
      secondary: "#F5C400",
      "secondary-foreground": INK,
      border: "#CFC9BB",
      input: "#CFC9BB",
      edge: "#CFC9BB",
      sidebar: "#121723",
      "sidebar-foreground": CREAM,
      "sidebar-primary": "#F5C400",
      "sidebar-primary-foreground": INK,
      "sidebar-accent": "#2B344A",
      "sidebar-border": "#CFC9BB",
    },
  },
  console: {
    light: {
      background: "#E9E4DA",
      foreground: "#1E1A16",
      card: "#F8F5EF",
      popover: "#FBF9F5",
      muted: "#E1DACD",
      "muted-foreground": "#575048",
      accent: "#E6DFD2",
      tag: "#D5CEC0",
      secondary: "#3D3832",
      "secondary-foreground": "#F8F5EF",
      border: "#D8D0C2",
      input: "#857B6C",
      edge: "#C3B9A8",
      sidebar: "#2B2723",
      "sidebar-foreground": "#DDD6CA",
      "sidebar-primary": "#F1EADD",
      "sidebar-primary-foreground": "#2B2723",
      "sidebar-accent": "#3D3832",
      "sidebar-border": "#443E38",
    },
    dark: {
      background: "#171513",
      foreground: "#F1EBE2",
      card: "#24201D",
      popover: "#332E29",
      muted: "#100E0C",
      "muted-foreground": "#B8AEA2",
      accent: "#3D3731",
      tag: "#100E0C",
      secondary: "#544C43",
      "secondary-foreground": "#F8F5EF",
      border: "#38332D",
      input: "#857B6E",
      edge: "#4E473F",
      sidebar: "#100E0D",
      "sidebar-foreground": "#D3CBC0",
      "sidebar-primary": "#E9E1D3",
      "sidebar-primary-foreground": "#171513",
      "sidebar-accent": "#2B2723",
      "sidebar-border": "#2F2A26",
    },
  },
  linen: {
    light: {
      background: "#FAF6F4",
      foreground: "#211A17",
      card: "#FFFFFF",
      popover: "#FFFFFF",
      muted: "#F3ECE7",
      "muted-foreground": "#5B514B",
      accent: "#EFE5DF",
      tag: "#DDD5CF",
      secondary: "#EBE0D9",
      "secondary-foreground": "#211A17",
      border: "#E2D6CE",
      input: "#897B73",
      edge: "#D2C4BA",
      sidebar: "#F4ECE7",
      "sidebar-foreground": "#211A17",
      "sidebar-primary": "#211A17",
      "sidebar-primary-foreground": "#FFFFFF",
      "sidebar-accent": "#E7DBD3",
      "sidebar-border": "#DDD0C7",
    },
    dark: {
      background: "#151211",
      foreground: "#F6F1EE",
      card: "#1D1917",
      popover: "#231E1C",
      muted: "#282220",
      "muted-foreground": "#B8ADA7",
      accent: "#302926",
      tag: "#3E3634",
      secondary: "#332B28",
      "secondary-foreground": "#F6F1EE",
      border: "#362E2B",
      input: "#827670",
      edge: "#4B413D",
      sidebar: "#191514",
      "sidebar-foreground": "#DFD6D1",
      "sidebar-primary": "#F6F1EE",
      "sidebar-primary-foreground": "#191514",
      "sidebar-accent": "#282220",
      "sidebar-border": "#322B28",
    },
  },
  foundry: {
    light: {
      background: "#E8EDF0",
      foreground: "#11161B",
      card: "#F5F7F8",
      popover: "#FFFFFF",
      muted: "#DDE3E7",
      "muted-foreground": "#475159",
      accent: "#DAE0E4",
      tag: "#C8CFD3",
      secondary: "#CFD7DC",
      "secondary-foreground": "#11161B",
      border: "#BFC8CE",
      input: "#6B767F",
      edge: "#98A3AC",
      sidebar: "#0B0D10",
      "sidebar-foreground": "#D1D7DC",
      "sidebar-primary": "#F26A14",
      "sidebar-primary-foreground": "#16120F",
      "sidebar-accent": "#1C2127",
      "sidebar-border": "#272D35",
    },
    dark: {
      background: "#0B0D10",
      foreground: "#EEF1F2",
      card: "#161A1F",
      popover: "#1C2127",
      muted: "#20262C",
      "muted-foreground": "#A9B1B7",
      accent: "#262C33",
      tag: "#323A41",
      secondary: "#262C33",
      "secondary-foreground": "#EEF1F2",
      border: "#2E353D",
      input: "#79838D",
      edge: "#47505A",
      sidebar: "#07090B",
      "sidebar-foreground": "#C8CFD5",
      "sidebar-primary": "#F26A14",
      "sidebar-primary-foreground": "#16120F",
      "sidebar-accent": "#181D23",
      "sidebar-border": "#252B33",
    },
  },
  brand: {
    light: {
      background: "#FBF6EC",
      foreground: INK,
      card: "#FFFFFF",
      popover: "#FFFFFF",
      muted: "#F3E9D6",
      "muted-foreground": "#5B616B",
      accent: "#EDE0C8",
      tag: "#DBCFB9",
      secondary: "#22426F",
      "secondary-foreground": "#FFFFFF",
      border: "#E0D5C0",
      input: "#8A8171",
      edge: "#D3C5AC",
      sidebar: "#F3E9D6",
      "sidebar-foreground": INK,
      "sidebar-primary": "#D8141C",
      "sidebar-primary-foreground": "#FFFFFF",
      "sidebar-accent": "#E7D9BE",
      "sidebar-border": "#DCD0B8",
    },
    dark: {
      background: "#15181E",
      foreground: CREAM,
      card: "#1E222A",
      popover: "#242934",
      muted: "#2A2F39",
      "muted-foreground": "#AEB4BD",
      accent: "#323845",
      tag: "#3F4653",
      secondary: "#2D4D7B",
      "secondary-foreground": "#FFFFFF",
      border: "#3A404C",
      input: "#7E8591",
      edge: "#4B5260",
      sidebar: "#101318",
      "sidebar-foreground": "#E5E0D6",
      "sidebar-primary": "#FF5A55",
      "sidebar-primary-foreground": INK,
      "sidebar-accent": "#222731",
      "sidebar-border": "#2E3440",
    },
  },
};
export const BASE_STYLE_IDS = ["lobby", "steel", "outline", "pop", "console"] as const;
export const PRODUCT_STYLE_IDS = ["linen", "foundry", "brand"] as const;
export const STYLE_IDS = [...BASE_STYLE_IDS, ...PRODUCT_STYLE_IDS] as const;
export type StyleId = (typeof STYLE_IDS)[number];

export const ACCENT_IDS = ["red", "navy", "teal", "orange"] as const;
export type AccentId = (typeof ACCENT_IDS)[number];
/** `primary` is the filled colour, `text` the same colour where it is a word or a thin line. */
const ACCENT: Record<
  AccentId,
  Record<Mode, { primary: string; hover: string; on: string; text: string }>
> = {
  red: {
    light: { primary: "#D8141C", hover: "#BC1018", on: "#FFFFFF", text: "#B3141C" },
    dark: { primary: "#FF5A55", hover: "#FF7772", on: INK, text: "#FF8A85" },
  },
  navy: {
    light: { primary: "#22426F", hover: "#183254", on: "#FFFFFF", text: "#22426F" },
    dark: { primary: "#8DB4E8", hover: "#A6C5EF", on: INK, text: "#9BBEEC" },
  },
  teal: {
    light: { primary: "#1F6F6C", hover: "#175653", on: "#FFFFFF", text: "#1B625F" },
    dark: { primary: "#6CCBC2", hover: "#88D8D0", on: INK, text: "#6CCBC2" },
  },
  orange: {
    light: { primary: "#F26A14", hover: "#FF8231", on: INK, text: "#9A3F06" },
    dark: { primary: "#FF9A4D", hover: "#FFAF70", on: INK, text: "#FF9A4D" },
  },
};
export const accentColours = (id: AccentId, mode: Mode): Colours => {
  const a = ACCENT[id][mode];
  return {
    primary: a.primary,
    "primary-hover": a.hover,
    "primary-foreground": a.on,
    link: a.text,
    ring: a.text,
  };
};
export function styleColours(id: StyleId, mode: Mode): Colours {
  const g = GROUND[id][mode];
  const s = { ...signal[mode], ...SOFT[id]?.[mode] };
  return {
    ...g,
    // Under the pointer or a finger. Mixed here, so they follow when the colour they come from changes.
    "secondary-hover": mix(g.secondary, 0.9, g.foreground),
    "destructive-soft-hover": mix(s["destructive-soft"], 0.92, s.destructive),
    "switch-off": mix(g.input, 0.82, g.card),
    "card-foreground": g.foreground,
    "popover-foreground": g.foreground,
    "accent-foreground": g.foreground,
    "sidebar-accent-foreground": id === "pop" && mode === "light" ? INK : g["sidebar-foreground"],
    "sidebar-ring": g["sidebar-foreground"],
    ...s,
    ...chart[mode],
  };
}
/** What must be readable on what, and how far apart: 4.5 for words, 3 for the line of a field and the ring. */
const PAIRS: readonly (readonly [front: string, back: string, least: number])[] = [
  ...["background", "card", "popover", "muted", "accent"].flatMap((b) => [
    ["foreground", b, 4.5] as const,
    ["muted-foreground", b, b === "accent" ? 4.5 : 4.5] as const,
    ["link", b, 4.5] as const,
    ["ring", b, 3] as const,
  ]),
  ["primary-foreground", "primary", 4.5],
  ["primary-foreground", "primary-hover", 4.5],
  ["secondary-foreground", "secondary", 4.5],
  ["secondary-foreground", "secondary-hover", 4.5],
  ["destructive", "destructive-soft-hover", 4.5],
  ["foreground", "tag", 4.5],
  ["sidebar-foreground", "sidebar", 4.5],
  ["sidebar-primary-foreground", "sidebar-primary", 4.5],
  ["sidebar-accent-foreground", "sidebar-accent", 4.5],
  ...["success", "warning", "info", "destructive"].flatMap((s) => [
    [s, "card", 4.5] as const,
    [s, "background", 4.5] as const,
    [s, `${s}-soft`, 4.5] as const,
    ["foreground", `${s}-soft`, 4.5] as const,
  ]),
  ["input", "background", 3],
  ["input", "card", 3],
  ...[1, 2, 3, 4, 5].map((n) => [`chart-${n}`, "card", 3] as const),
];
export function contrastReport() {
  const all: {
    style: StyleId;
    mode: Mode;
    accent: AccentId;
    pair: string;
    ratio: number;
    least: number;
  }[] = [];
  for (const style of STYLE_IDS)
    for (const mode of ["light", "dark"] as const)
      for (const accent of ACCENT_IDS) {
        const c = { ...styleColours(style, mode), ...accentColours(accent, mode) };
        for (const [front, back, least] of PAIRS)
          all.push({
            style,
            mode,
            accent,
            pair: `${front} on ${back}`,
            least,
            ratio: contrast(c[front] ?? "", c[back] ?? ""),
          });
      }
  return all;
}
