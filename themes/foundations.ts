/**
 * Fonts, type scale, sizes, layers and movement, once. The CSS of the registry, the token files, the command and the pages under
 * "Foundations" all read this. Lengths are pixels; the CSS gets rem where a person may set their own size of letters.
 */

export type FontId = "heading" | "sans" | "mono" | "serif";
export type Font = {
  /** The name of the typeface, and the one its file on npm registers. */
  name: string;
  family: string;
  npm: string;
  fallback: string;
  weights: readonly [number, number];
  role: string;
  not: string;
};
const SANS = "ui-sans-serif, system-ui, sans-serif";
/** All four are under the SIL Open Font License 1.1. The registry sends the text of it along, read from the packages. */
export const FONTS: Record<FontId, Font> = {
  heading: {
    name: "Archivo",
    family: "Archivo Variable",
    npm: "@fontsource-variable/archivo",
    fallback: `"Plus Jakarta Sans Variable", ${SANS}`,
    weights: [100, 900],
    role: "Titles, names of parts and big figures, best from 18 px",
    not: "Not for text to read, and not in buttons or fields",
  },
  sans: {
    name: "Plus Jakarta Sans",
    family: "Plus Jakarta Sans Variable",
    npm: "@fontsource-variable/plus-jakarta-sans",
    fallback: SANS,
    weights: [200, 800],
    role: "Everything else: text, buttons, fields, menus, tables",
    not: "Not below 11 px",
  },
  mono: {
    name: "Geist Mono",
    family: "Geist Mono Variable",
    npm: "@fontsource-variable/geist-mono",
    fallback: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
    weights: [100, 900],
    role: "Code, part numbers, and figures that stand under each other",
    not: "Not for sentences",
  },
  serif: {
    name: "Newsreader",
    family: "Newsreader Variable",
    npm: "@fontsource-variable/newsreader",
    fallback: 'ui-serif, Georgia, "Times New Roman", serif',
    weights: [200, 800],
    role: "Titles and quotes of a story, from 22 px",
    not: "Not in the controls of an app",
  },
};
export const FONT_IDS = Object.keys(FONTS) as FontId[];
/** A family as CSS writes it. */
export const stack = (id: FontId) => `"${FONTS[id].family}", ${FONTS[id].fallback}`;

/** The steps every size of text is taken from: size and line height. `text-sm` in a class is `sm` here. */
export const TEXT = {
  micro: [11, 16],
  xs: [12, 16],
  sm: [14, 20],
  base: [16, 24],
  lg: [18, 28],
  xl: [20, 28],
  "2xl": [24, 32],
  "3xl": [30, 36],
  "4xl": [36, 40],
  "5xl": [48, 48],
  "6xl": [60, 60],
} as const satisfies Record<string, readonly [size: number, line: number]>;
export type TextStep = keyof typeof TEXT;

/** Title and label weight belong to the style: `--w-title` and `--w-label`. */
export type TypeWeight = "title" | "label" | 400 | 500 | 600 | 700;
export type TypeRole = {
  name: string;
  font: FontId;
  weight: TypeWeight;
  /** Below 640 px, and from there on. */
  phone: TextStep;
  desktop: TextStep;
  /** Letter spacing in em, or that of the titles of the style. */
  spacing: number | "title";
  use: string;
  sample: string;
};
const role = (
  name: string,
  font: FontId,
  weight: TypeWeight,
  [phone, desktop]: readonly [TextStep, TextStep],
  spacing: TypeRole["spacing"],
  use: string,
  sample: string,
): TypeRole => ({ name, font, weight, phone, desktop, spacing, use, sample });
/** What a piece of text is. One class each: `type-title`. */
export const TYPE = {
  display: role(
    "Display",
    "heading",
    "title",
    ["4xl", "6xl"],
    "title",
    "The one big line at the top of a page for visitors. Once a page.",
    "Steel, cut to length",
  ),
  title: role(
    "Title",
    "heading",
    "title",
    ["2xl", "3xl"],
    "title",
    "The name of a page.",
    "Orders of this week",
  ),
  heading: role(
    "Heading",
    "heading",
    "title",
    ["xl", "xl"],
    "title",
    "The name of a part of a page, a card or a dialog.",
    "Ready to leave the yard",
  ),
  subheading: role(
    "Subheading",
    "sans",
    700,
    ["base", "base"],
    0,
    "A group inside a part.",
    "Deliver to",
  ),
  lead: role(
    "Lead",
    "sans",
    400,
    ["base", "lg"],
    0,
    "One or two sentences under a title.",
    "Every length on the rack, with its size, its heat number and its place.",
  ),
  body: role(
    "Body",
    "sans",
    400,
    ["base", "base"],
    0,
    "Text to read. Lines of 45 to 75 letters.",
    "The truck leaves at two. Bring the delivery paper to gate three and have the weight checked before you load.",
  ),
  small: role(
    "Small",
    "sans",
    400,
    ["sm", "sm"],
    0,
    "Tables, lists and help beside a control.",
    "Counted this morning, 14 lengths left",
  ),
  label: role(
    "Label",
    "sans",
    "label",
    ["sm", "sm"],
    0,
    "The name of a field, a button, a tab.",
    "Add to order",
  ),
  caption: role(
    "Caption",
    "sans",
    500,
    ["xs", "xs"],
    0,
    "Under a field or a picture, and dates.",
    "Changed two minutes ago",
  ),
  micro: role(
    "Micro",
    "sans",
    600,
    ["micro", "micro"],
    0,
    "A number in a badge, a key. Never a sentence.",
    "3 new",
  ),
  code: role(
    "Code",
    "mono",
    400,
    ["sm", "sm"],
    0,
    "Commands, part numbers, figures under each other.",
    "ASTM A106 B  168.3 x 7.11",
  ),
  story: role(
    "Story",
    "serif",
    500,
    ["3xl", "5xl"],
    -0.01,
    "The title of a story or a report.",
    "A pipe has a past",
  ),
  quote: role(
    "Quote",
    "serif",
    400,
    ["xl", "2xl"],
    0,
    "Somebody's words, set apart.",
    "We measured it twice and sent it once.",
  ),
} as const satisfies Record<string, TypeRole>;
export type TypeId = keyof typeof TYPE;
export const TYPE_IDS = Object.keys(TYPE) as TypeId[];

/** One step of room. `gap-4` is four of them. */
export const SPACING = 4;
export const SPACE = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24] as const;
/** From this width on. A phone needs no name: it is what comes first. */
export const BREAKPOINTS = { sm: 640, md: 768, lg: 1024, xl: 1280, "2xl": 1536 } as const;
/** The least a finger needs, whatever it looks like. */
export const TOUCH = 44;
/** The widest a page of an app gets: `max-w-7xl`. */
export const PAGE = 1280;
/** What lies over what. A part stays on one of these; a number of its own between them is a mistake waiting to happen. */
export const LAYERS = [
  { z: 0, name: "The page", use: "Cards, tables, text" },
  { z: 10, name: "Heads that stay", use: "The head of a table, the button under the pointer" },
  { z: 20, name: "Top bar", use: "The page goes on under it" },
  { z: 50, name: "What opens", use: "Menus, lists, dialogs, drawers" },
  { z: 60, name: "Tips", use: "They also explain what stands in a dialog" },
  { z: 70, name: "Notices", use: "They are seen whatever is open" },
  { z: 100, name: "Loading screen", use: "It covers everything until the app is there" },
] as const;

const REM = 16;
export const rem = (px: number) => `${px / REM}rem`;
/** What Tailwind reads. `text-sm`, `gap-4` and `lg:` in every part get their numbers from here. */
export const themeVars = (): Record<string, string> => ({
  spacing: rem(SPACING),
  ...Object.fromEntries(
    Object.entries(TEXT).flatMap(([id, [size, line]]) => [
      [`text-${id}`, rem(size)],
      [`text-${id}--line-height`, String(Math.round((line / size) * 10000) / 10000)],
    ]),
  ),
  ...Object.fromEntries(Object.entries(BREAKPOINTS).map(([id, w]) => [`breakpoint-${id}`, rem(w)])),
});
const weightOf = (w: TypeWeight) => (typeof w === "number" ? String(w) : `var(--w-${w})`);
const spacingOf = (s: TypeRole["spacing"]) =>
  s === "title" ? "var(--track-title)" : s ? `${s}em` : "normal";
type Rule = Record<string, string | Record<string, string>>;
/** The classes of the roles, as `@utility` blocks for shadcn and for a CSS file. */
export function typeUtilities(): Record<`@utility type-${string}`, Rule> {
  const size = (s: TextStep) => ({
    "font-size": `var(--text-${s})`,
    "line-height": `var(--text-${s}--line-height)`,
  });
  return Object.fromEntries(
    Object.entries(TYPE as Record<string, TypeRole>).map(([id, r]) => [
      `@utility type-${id}`,
      {
        // `--theme()` also reads a font from `@theme inline`, which gives no variable unless something else uses it.
        "font-family": `--theme(--font-${r.font}, ${stack(r.font)})`,
        "font-weight": weightOf(r.weight),
        "letter-spacing": spacingOf(r.spacing),
        ...size(r.phone),
        ...(r.phone === r.desktop
          ? {}
          : { [`@media (width >= ${rem(BREAKPOINTS.sm)})`]: size(r.desktop) }),
      },
    ]),
  );
}
