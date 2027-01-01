import { LOADING, type LoadingScreen } from "./screens.ts";
import type { Mood } from "../docs/loaders.ts";

/** What people read about a loading screen, and which places it has for what is theirs. */
export type LoadingName = Omit<LoadingScreen, "css" | "body"> & {
  mood: Mood;
  /** The words that stand there until the app says something else. */
  label?: string;
  /** Whether the name of the app stands there too. */
  name?: boolean;
  /** Names of three steps, a picture, or the outline of a logo to draw. */
  own?: "steps" | "picture" | "outline";
};
const drawn = (
  mood: Mood,
  id: string,
  title: string,
  about: string,
  more: Partial<LoadingName> = {},
): LoadingName => ({ id: `loading-${id}`, title, about, mood, value: true, logo: true, ...more });
const READY = "Getting things ready";
/** Drawn in shared/loaders with those of our own apps; tools/loading-kit.ts makes them neutral and gives them the theme. */
export const DRAWN: readonly LoadingName[] = [
  drawn(
    "calm",
    "logo",
    "Loading logo",
    "Your logo over a short bar. When the app is ready it comes towards you and dissolves.",
  ),
  drawn(
    "calm",
    "circle",
    "Loading circle",
    "A wide circle round your logo. With a value, the number travels along with its end.",
  ),
  drawn(
    "calm",
    "count",
    "Loading count",
    "A large number that walks across the screen on the line it fills.",
  ),
  drawn(
    "calm",
    "outline",
    "Loading outline",
    "A line runs round the outline of your logo. With a value it draws it, and when the app is ready it is filled.",
    { name: true, own: "outline", logo: false },
  ),
  drawn(
    "calm",
    "steps",
    "Loading steps",
    "A line comes down past three steps of the work and into your logo.",
    { own: "steps" },
  ),
  drawn(
    "lively",
    "welcome",
    "Loading welcome",
    "A picture of yours over the logo, a bar, the name and what is being done.",
    { name: true, own: "picture", label: "Signing you in" },
  ),
  drawn(
    "lively",
    "gauge",
    "Loading gauge",
    "A gauge as wide as the screen that points at the value. On a phone a quarter of it stands in the corner.",
    { name: true, label: READY },
  ),
  drawn(
    "lively",
    "bolts",
    "Loading bolts",
    "A flange whose eight nuts are run on crosswise, one after another.",
    { name: true, label: READY },
  ),
  drawn(
    "lively",
    "fill",
    "Loading fill",
    "A valve is turned open and the page fills up, as high as the value says.",
    { name: true, label: READY, logo: false },
  ),
  drawn(
    "lively",
    "loop",
    "Loading loop",
    "Balls roll through a pipe with a loop in it, quick downhill and slow over the top.",
    { name: true, label: READY },
  ),
];
export const LOADING_NAMES: readonly LoadingName[] = [
  ...LOADING.map(({ id, title, about, value, logo }) => ({
    id,
    title,
    about,
    value,
    logo,
    mood: "calm" as const,
    name: logo,
  })),
  ...DRAWN,
];
