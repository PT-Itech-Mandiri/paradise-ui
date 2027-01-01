import type { HtmlPart } from "../items.ts";

export const SWITCHES: Record<string, HtmlPart> = {
  "rocker-switch": {
    title: "Rocker switch",
    about: "The mains switch of a machine. Press it, or rock it over with the finger.",
    group: "play",
    react: "rocker-switch",
    play: true,
    notes: [
      'A checkbox with `role="switch"`, so it is sent with a form. `data-tone` on `.pd-rocker-key`: ink, red, navy, teal, yellow or cream.',
    ],
  },
};
