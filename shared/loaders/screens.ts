/** A loading screen, ready to be written out. `%LABEL%` in its markup is where the text goes, `%STEP1%` a step. */
export type ScreenCode = {
  id: string;
  name: string;
  about: string;
  seconds: number;
  /** What it says unless told otherwise. */
  label?: string;
  steps?: readonly string[];
  css: string;
  body: string;
};
