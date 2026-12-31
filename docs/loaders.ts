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
  /** Longer than high: `size` is then the width. */
  wide?: boolean;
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
  bar: {
    title: "Bar loader",
    about: "A length of pipe with flow in it, or one that fills up to a value.",
    mood: "calm",
    value: true,
    wide: true,
  },
  loop: {
    title: "Pipe loop loader",
    about: "Flow going round a loop of pipe with four joints.",
    mood: "calm",
    value: false,
  },
  gauge: {
    title: "Gauge loader",
    about: "A needle coming up to its mark, or pointing at a value.",
    mood: "calm",
    value: true,
  },
  wheel: {
    title: "Handwheel loader",
    about: "A handwheel given two good turns.",
    mood: "lively",
    value: false,
  },
  nut: {
    title: "Nut loader",
    about: "A nut running along a thread.",
    mood: "lively",
    value: false,
  },
  fitting: {
    title: "Fittings loader",
    about: "A straight pipe that becomes an elbow, a tee and a valve.",
    mood: "lively",
    value: false,
  },
  kawung: {
    title: "Kawung loader",
    about: "The four petals of the kawung batik, turning and opening by twos.",
    mood: "lively",
    value: false,
  },
};
