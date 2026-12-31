import { ADDRESS, NAMESPACE } from "../address.ts";
import type { Words } from "../cli/prompts.ts";
import { ACCENT_IDS, STYLE_IDS } from "../themes/colours.ts";
import { DENSITY_IDS, STYLES } from "../themes/shape.ts";
import { GROUPS, ITEMS } from "./items.ts";

/** Fonts by themselves. The usual ones come with the theme, and only shadcn's command sets others. */
export const OTHER_LETTERS: readonly string[] = Object.keys(ITEMS).filter((id) =>
  /^font(-|$)/.test(id),
);
/** Every part our own command knows. The showcase and `tools/cli.ts` both read this list and keep none of their own. */
export const PART_IDS = Object.keys(ITEMS).filter((id) => !OTHER_LETTERS.includes(id));
/** What the prompts are written from, for the showcase. A test holds them against the prompts of the command. */
export const WORDS: Words = {
  address: ADDRESS,
  namespace: NAMESPACE,
  groups: GROUPS,
  parts: PART_IDS.map((id) => {
    const { title, about, group } = ITEMS[id] as (typeof ITEMS)[string];
    return { id, title, about, group };
  }),
  styles: STYLE_IDS.map((id) => ({ id, name: STYLES[id].name, about: STYLES[id].about })),
  accents: ACCENT_IDS,
  densities: DENSITY_IDS,
};
