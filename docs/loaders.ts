/**
 * The loaders that are parts. The drawings live once, in src/loaders of this repository: tools/loaders.ts writes a part and a
 * plain HTML version of each from there. `loader-flange` is the drawing `flange`.
 */
export type Mood = "calm" | "lively";
export const MOODS: Record<Mood, string> = {
  calm: "For a tool that is open all day",
  lively: "For a start screen or a moment of pride",
};
export type LoaderDoc = {
  title: string;
  about: string;
  mood: Mood;
  /** It can show how far something is. */
  value: boolean;
};
export const LOADERS: Record<string, LoaderDoc> = {
  ring: {
    title: "Ring loader",
    about: "A round pipe that fills and empties, or fills up to a value.",
    mood: "calm",
    value: true,
  },
  flange: {
    title: "Flange loader",
    about: "A flange turning slowly while its bolts light up one after another.",
    mood: "calm",
    value: false,
  },
  dots: {
    title: "Pipe ends loader",
    about: "Three pipe ends that hop in turn.",
    mood: "lively",
    value: false,
  },
};
