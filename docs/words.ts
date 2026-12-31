import { ADDRESS, NAMESPACE } from "../address.ts";
import type { Words } from "../cli/prompts.ts";
import { ACCENT_IDS, STYLE_IDS } from "../themes/colours.ts";
import { DENSITY_IDS, STYLES } from "../themes/shape.ts";
import { GROUPS, ITEMS } from "./items.ts";

/** What the prompts are written from, for the showcase. A test holds them against the prompts of the command. */
export const WORDS: Words = {
  address: ADDRESS,
  namespace: NAMESPACE,
  groups: GROUPS,
  // The fonts come from npm with the theme, so there is nothing to add by name.
  parts: Object.entries(ITEMS)
    .filter(([id]) => !/^font(-|$)/.test(id))
    .map(([id, { title, about, group }]) => ({ id, title, about, group })),
  styles: STYLE_IDS.map((id) => ({ id, name: STYLES[id].name, about: STYLES[id].about })),
  accents: ACCENT_IDS,
  densities: DENSITY_IDS,
};
