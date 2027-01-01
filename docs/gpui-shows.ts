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
  "tilt-card": {
    title: "Tilt card",
    about: "A card with weight: what lies deeper moves further under the pointer.",
    size: [700, 330],
    differs: [
      "It does not turn in space: the layers and the shadow move, which gives the depth.",
      "The foil is laid over the card, not blended into it. A finger does not turn the card.",
    ],
  },
  "medal-reveal": {
    title: "Medal reveal",
    about: "A medal that drops on its ribbon, swings, comes to rest, and then has its name.",
    size: [440, 490],
    differs: [
      "What is struck into the medal stays upright while it swings.",
      "It drops when it is first drawn, not when it comes into sight. The ribbon stops it without a bounce.",
    ],
  },
  "paper-tray": {
    title: "Paper tray",
    about: "An in-tray for files. Drop them on it or press it, and the sheets fall in.",
    size: [424, 320],
    differs: [
      "The front goes lower rather than leaning towards you. No sounds.",
      "Which files fit is said by their ending, not by their kind.",
    ],
  },
  "drag-to-bin": {
    title: "Drag to bin",
    about:
      "Throw things away by hand. The lid opens as you come near, and the last can be taken back.",
    size: [740, 420],
    differs: ["Things do not turn as they are carried or fall. No sounds."],
  },
  "card-inspector": {
    title: "Card inspector",
    about: "Pick a card up, turn it in the hand to see its back, and put it where it was.",
    size: [560, 620],
    differs: [
      "Turning is flat: the card narrows and its other side widens. It does not lean towards the pointer.",
      "The dark behind it is there at once. No sounds.",
    ],
  },
  "story-player": {
    title: "Story player",
    about: "Full pages that follow each other, each with a bar that fills.",
    size: [700, 720],
    differs: ["The page does not scale down as it is pulled away. No sounds."],
  },
  "flip-book": {
    title: "Flip book",
    about: "A book with a cover, turned by hand, by its halves or with the arrow keys.",
    size: [720, 490],
    differs: [
      "A turning page does not bend: its edge travels over the book with a shadow beside it.",
      "The names on the section tabs stand one letter under the other. No sounds.",
    ],
  },
  "pack-opening": {
    title: "Pack opening",
    about: "Tear a pack open, turn its cards over one by one, then see them all side by side.",
    size: [560, 620],
    differs: [
      "Nothing turns: cards flip flat, the packs behind do not lean, and the torn wrapper drops straight down.",
      "All cards are laid out at once at the end, without pages. No sounds.",
    ],
  },
};
