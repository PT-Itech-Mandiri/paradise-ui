import { themeCss } from "./css.ts";
import type { Data, Look } from "./data.ts";
import type { Context } from "./starter.ts";

/**
 * What a project gets under every part: colours, sizes and fonts. `init` of a React project and every starter take it from here
 * and nowhere else, so this is the one file to change when the foundations grow.
 */
export const foundationCss = (data: Data, look: Look, dark?: string, variant?: boolean) =>
  themeCss(data, look, dark, variant);
/** The packages it needs, as `name@range`. */
export const foundationPackages = (data: Data) =>
  Object.entries(data.fonts).map(([name, range]) => `${name}@${range}`);
/** Runs last in `new`, for any framework. A loading screen or another extra of a new app plugs in here, through `c.put`. */
export function extras(_c: Context) {}
