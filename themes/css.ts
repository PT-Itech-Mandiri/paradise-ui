import {
  ACCENT_IDS,
  type AccentId,
  accentColours,
  type Colours,
  type Mode,
  STYLE_IDS,
  type StyleId,
  styleColours,
} from "./colours.ts";
import { CORE, DENSITY, DENSITY_IDS, DROP, SHAPE, STYLE_DENSITY } from "./shape.ts";
/** The values of one style, ready for `:root` and `.dark`. */
export function styleVars(id: StyleId, mode: Mode, accent: AccentId = "red"): Colours {
  const colours: Colours = {
    ...styleColours(id, mode),
    ...accentColours(accent, mode),
    drop: DROP[mode],
  };
  return mode === "dark"
    ? colours
    : { ...CORE, ...SHAPE[id], ...DENSITY[STYLE_DENSITY[id]], ...colours };
}
/** Letters as tokens. Another font only changes these. */
export const FONT_VARS = {
  "font-heading": "var(--font-sans)",
  "font-mono": "'Geist Mono Variable', ui-monospace, monospace",
  "font-serif": "ui-serif, Georgia, serif",
};
/** What a component needs beyond shadcn's own names, mixed from the colours a project already has. */
export const coreVars = () => ({
  light: {
    ...CORE,
    ...DENSITY.regular,
    "primary-hover": "color-mix(in oklab, var(--primary) 88%, var(--foreground))",
    link: "var(--primary)",
    "secondary-hover": "color-mix(in oklab, var(--secondary) 90%, var(--foreground))",
    "switch-off": "color-mix(in oklab, var(--input) 82%, var(--card))",
    success: "#1F6F6C",
    "success-soft": "#DDEEEA",
    warning: "#9A3F06",
    "warning-soft": "#FCE6D2",
    info: "#22426F",
    "info-soft": "#E1E9F4",
    "destructive-soft": "color-mix(in oklab, var(--destructive) 12%, var(--background))",
    "destructive-soft-hover": "color-mix(in oklab, var(--destructive-soft) 88%, var(--destructive))",
  },
  dark: {
    success: "#6CCBC2",
    "success-soft": "#1B3A39",
    warning: "#FF9A4D",
    "warning-soft": "#45290F",
    info: "#8DB4E8",
    "info-soft": "#1F3250",
  },
});
/** Colours that are ours, as Tailwind names. The others come with shadcn's own theme. */
export const OWN_COLOURS = [
  "primary-hover",
  "secondary-hover",
  "switch-off",
  "link",
  "edge",
  ...["success", "warning", "info", "destructive"].flatMap((s) =>
    s === "destructive" ? [`${s}-soft`, `${s}-soft-hover`] : [s, `${s}-soft`],
  ),
];
export const block = (selector: string, vars: Colours) =>
  `${selector} {\n${Object.entries(vars)
    .map(([k, v]) => `  --${k}: ${v};`)
    .join("\n")}\n}\n`;
/** All styles, accents and densities behind attributes, so one page can change between them. */
export function switchCss(): string {
  const dark = (attr: string) => `.dark${attr}, .dark ${attr}`;
  return [
    "/* Paradise UI: all styles behind data-style, data-accent and data-density. Written by tools/registry.ts. */\n",
    ...STYLE_IDS.flatMap((id) => {
      const attr = `[data-style="${id}"]`;
      return [block(attr, styleVars(id, "light")), block(dark(attr), styleVars(id, "dark"))];
    }),
    ...ACCENT_IDS.flatMap((id) => {
      const attr = `[data-accent="${id}"]`;
      return [
        block(attr, accentColours(id, "light")),
        block(dark(attr), accentColours(id, "dark")),
      ];
    }),
    ...DENSITY_IDS.map((id) => block(`[data-density="${id}"]`, DENSITY[id])),
  ].join("\n");
}
