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
    success: "#1F6F6C",
    "success-soft": "#DDEEEA",
    warning: "#9A3F06",
    "warning-soft": "#FCE6D2",
    info: "#22426F",
    "info-soft": "#E1E9F4",
    "destructive-soft": "color-mix(in oklab, var(--destructive) 12%, var(--background))",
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
/** A reader who asked their computer for less movement gets fades and no ways. `--motion` stays what the app says. */
export const CALM = "@media (prefers-reduced-motion: reduce)";
/** A button that could not do it. */
export const SHAKE = Object.fromEntries(
  Object.entries({ "0%, 100%": 0, "20%": -1, "45%": 0.8, "65%": -0.5, "85%": 0.25 }).map(
    ([at, k]) => [at, { transform: `translateX(calc(var(--m-shake) * ${k}))` }],
  ),
);
type Rules = { [name: string]: string | number | Rules };
/** What the parts need beside values. The registry and our own command both write it from here. */
export const CORE_CSS = {
  [CALM]: { ":root": { "--travel": "0" } },
  "@keyframes paradise-slide": { from: { translate: "-110%" }, to: { translate: "330%" } },
  "@keyframes paradise-shake": SHAKE,
} satisfies Rules;
/** Rules as CSS text. */
export const ruleCss = (rules: Rules, deep = ""): string =>
  Object.entries(rules)
    .map(([k, v]) =>
      typeof v === "object"
        ? `${deep}${k} {\n${ruleCss(v, `${deep}  `)}${deep}}\n`
        : `${deep}${k}: ${v};\n`,
    )
    .join("");
/** One look fades into the next, and nothing under it waits for that. */
export const LOOK_FADE = `::view-transition { pointer-events: none; }
::view-transition-old(root), ::view-transition-new(root) { animation-duration: calc(160ms * var(--motion, 1)); }
`;
/** Colours that are ours, as Tailwind names. The others come with shadcn's own theme. */
export const OWN_COLOURS = [
  "primary-hover",
  "link",
  "edge",
  ...["success", "warning", "info", "destructive"].flatMap((s) =>
    s === "destructive" ? [`${s}-soft`] : [s, `${s}-soft`],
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
    `${CALM} {\n${block(":root", { travel: "0" })}}\n`,
    LOOK_FADE,
  ].join("\n");
}
