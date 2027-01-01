import type { GpuiPart } from "./gpui";

export const SHOWS: Record<string, GpuiPart> = {
  "card-fan": {
    title: "Card fan",
    about:
      "A hand of cards. The one you point at rises and the others make room, and a press chooses it.",
    size: [760, 420],
    differs: [
      "The cards stand upright: GPUI cannot turn a picture, so the hand does not lean.",
      "It is dealt when you say so, not when it first comes into sight.",
      "A finger that slides along and lifts chooses the card it ends on. No sounds.",
    ],
  },
  "card-stack": {
    title: "Card stack",
    about: "A pile to leaf through. The top card goes round and under, or comes out from below.",
    size: [480, 430],
    differs: ["The cards in the pile lie a little aside but are not turned. No sounds."],
  },
  "tactile-card": {
    title: "Tactile card",
    about: "A whole card that is one button. It goes down into its base and comes up again.",
    size: [360, 190],
    differs: ["It does not lean under the pointer: GPUI cannot tilt. No sounds."],
  },
  "tear-ticket": {
    title: "Tear ticket",
    about: "A slip with a stub to tear off: read once more what goes, then off it goes.",
    size: [360, 320],
    differs: [
      "The stub comes off straight, without turning, and its torn edge is not ragged.",
      "The stamp on the slip is not aslant. No sounds.",
    ],
  },
  "stamp-pad": {
    title: "Stamp pad",
    about: "Two stamps and a field on the paper. The stamp comes down and leaves its mark.",
    size: [330, 330],
    differs: ["The mark is not aslant and its ink is even. No sounds."],
  },
  "swipe-deck": {
    title: "Swipe deck",
    about: "A deck one decides on, card by card, by throwing, by the buttons or by the arrows.",
    size: [480, 450],
    differs: ["A thrown card flies off without turning, and its word is not aslant. No sounds."],
  },
  "drawer-stack": {
    title: "Drawer stack",
    about: "Drawers on rails: pull one out or press it, and the one that was open goes back.",
    size: [488, 420],
    differs: ["No sounds."],
  },
};
