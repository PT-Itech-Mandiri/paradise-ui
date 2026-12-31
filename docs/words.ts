import { ADDRESS, NAMESPACE } from "../address.ts";
import type { Words } from "../cli/prompts.ts";
import { ACCENT_IDS, STYLE_IDS } from "../themes/colours.ts";
import { DENSITY_IDS, STYLES } from "../themes/shape.ts";
import { GROUPS, ITEMS } from "./items.ts";

/** Letters in place of the usual ones. Only shadcn's command sets them, so the list of our own command leaves them out. */
export const OTHER_LETTERS: readonly string[] = ["font-geist", "font-bricolage"];
/** What the prompts are written from, for the showcase. A test holds them against the prompts of the command. */
export const WORDS: Words = {
  address: ADDRESS,
  namespace: NAMESPACE,
  groups: GROUPS,
  parts: Object.entries(ITEMS)
    .filter(([id]) => !OTHER_LETTERS.includes(id))
    .map(([id, { title, about, group }]) => ({
      id,
      title,
      about,
      group,
    })),
  styles: STYLE_IDS.map((id) => ({ id, name: STYLES[id].name, about: STYLES[id].about })),
  accents: ACCENT_IDS,
  densities: DENSITY_IDS,
};
