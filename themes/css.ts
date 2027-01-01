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
import { FONT_IDS, FONTS, stack, themeVars, typeUtilities } from "./foundations.ts";
import { scaleVars } from "./scale.ts";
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
/** The four typefaces under the names the classes use. */
export const FACES = Object.fromEntries(FONT_IDS.map((id) => [`font-${id}`, stack(id)]));
/** The packages their files come from. */
export const FONT_PACKAGES = FONT_IDS.map((id) => FONTS[id].npm);
export const scaleNames = (): Colours =>
  Object.fromEntries(Object.entries(scaleVars()).map(([k, v]) => [`color-${k}`, v]));
/** Text steps, room, widths and the rows of colours for Tailwind, and a class for each role of text. */
export const foundationCss = () =>
  `/* Paradise UI: sizes, colour rows and text roles. Written by tools/registry.ts from themes/. */
${block("@theme", { ...themeVars(), ...scaleNames() })}
${ruleCss(typeUtilities())}`;
const SIGNALS = ["success", "warning", "info"].flatMap((name) => [name, `${name}-soft`]);
const signals = (mode: Mode): Colours => {
  const all = styleColours("lobby", mode);
  return Object.fromEntries(SIGNALS.map((name) => [name, all[name] ?? ""]));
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
    tag: "color-mix(in oklab, var(--muted) 90%, var(--foreground))",
    ...signals("light"),
    "destructive-soft": "color-mix(in oklab, var(--destructive) 12%, var(--background))",
    "destructive-soft-hover":
      "color-mix(in oklab, var(--destructive-soft) 92%, var(--destructive))",
  },
  dark: signals("dark"),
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
  "secondary-hover",
  "switch-off",
  "link",
  "edge",
  "tag",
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
    `${CALM} {\n${block(":root", { travel: "0" })}}\n`,
    LOOK_FADE,
  ].join("\n");
}
/** Every value as plain CSS: the first style in `:root`, the others behind their attributes. */
export const tokensCss = () =>
  `/* Paradise UI: colours, sizes and fonts as CSS. Dark is the class "dark" on <html>. Fonts come from npm: ${FONT_PACKAGES.join(", ")}. */
${block(":root", { ...FACES, ...themeVars(), ...scaleNames(), ...styleVars("lobby", "light") })}
${block(".dark", styleVars("lobby", "dark"))}
${switchCss()}`;
/** The names for Tailwind 4, to be imported after Tailwind and paradise.css. */
export const tailwindCss = () =>
  `/* Paradise UI for Tailwind 4: @import "tailwindcss"; @import "./paradise.css"; @import "./tailwind.css"; */
@custom-variant dark (&:is(.dark *));

${block("@theme inline", {
  ...FACES,
  ...Object.fromEntries(
    Object.keys({ ...styleColours("lobby", "light"), ...accentColours("red", "light") }).map(
      (c) => [`color-${c}`, `var(--${c})`],
    ),
  ),
})}
${foundationCss()}`;
