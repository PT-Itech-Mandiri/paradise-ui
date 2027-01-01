import type { HtmlPart } from "../items.ts";

export const CARDS: Record<string, HtmlPart> = {
  "card-fan": {
    title: "Card fan",
    about: "A hand of cards. The one you point at rises and the others make room; tap to choose.",
    group: "play",
    react: "card-fan",
    play: true,
    notes: [
      "A radio button per card under one name, so the choice is sent with a form. Arrow keys, Home and End go through them, Enter or Space chooses, and choosing the same card again lays it back.",
      "`data-gathered` lays them in a pile. Events: `pd:change` (the id or null) and `pd:moment` (deal, gather, lift, choose).",
    ],
  },
  "card-stack": {
    title: "Card stack",
    about: "A pile of cards to leaf through. Pull the top one aside and it goes under the pile.",
    group: "show",
    react: "card-stack",
    play: true,
    notes: [
      "Tap, swipe, use the buttons or the arrow keys. `data-index` is the card on top; change it and the pile goes round to that card.",
      "Events: `pd:change` (the index) and `pd:moment` (lift, under, land). Without script the cards are a row that scrolls.",
    ],
  },
  "card-inspector": {
    title: "Card inspector",
    about: "A card one can pick up: it comes to the middle of the page and is turned in the hand.",
    group: "show",
    react: "card-inspector",
    play: true,
    notes: [
      "A `<dialog>`. Drag to turn it, throw it round, or use the button and the arrow keys; Escape and a click beside it put it back. Events: `pd:change` (open or not) and `pd:moment` (pick, turn, put).",
      "The film of colour of the React part is left out.",
    ],
  },
  "swipe-deck": {
    title: "Swipe deck",
    about: "A deck one decides on, card by card: to the right to keep, to the left to pass.",
    group: "play",
    react: "swipe-deck",
    play: true,
    notes: [
      "The buttons and the arrow keys do the same, Backspace takes one back. With a name every choice is sent with the form as `name[id]`.",
      'Events: `pd:decide`, `pd:undo` and `pd:change`. In what stands at the end, `data-pd-count="right"`, `"left"` or `"all"` is filled in.',
    ],
  },
  "tilt-card": {
    title: "Tilt card",
    about:
      "A card with weight: it gives way under the mouse or a finger, and its layers have depth.",
    group: "show",
    react: "tilt-card",
    play: true,
    notes: [
      "`data-max` degrees, `data-scale`, `data-lean` to follow the way a phone is held, `data-disabled`. A `.pd-tilt-layer` with `data-depth` stands before or behind the card. Each frame tells `pd:tilt`.",
      "The film of colour of the React part is left out.",
    ],
  },
  "tactile-card": {
    title: "Tactile card",
    about: "A whole card that is one button. It gives way where it is pressed and settles back.",
    group: "play",
    react: "tactile-card",
    play: true,
    notes: [
      '`role="button"`, pressed with a click, Enter or Space. `data-tone` on the strip: red, navy, teal, yellow or cream.',
    ],
  },
  "tear-ticket": {
    title: "Tear ticket",
    about: "A slip with a stub to tear off: read it once more, and off it goes.",
    group: "play",
    react: "tear-ticket",
    play: true,
    notes: [
      "Pull the stub down, click it or press Enter. The stub is a button, so `type: 'submit'` sends a form with it. `pd:tear` can be cancelled. `data-reset` brings a new stub after that many milliseconds.",
    ],
  },
  "paper-tray": {
    title: "Paper tray",
    about:
      "An in-tray for files. It leans open under what you hold over it, and the sheets fall in.",
    group: "play",
    react: "paper-tray",
    play: true,
    notes: [
      "A file field that holds what the tray holds, so a form sends it. `accept`, `data-max` and `data-disabled` work as you expect. `pd:change` gives the files.",
    ],
  },
  "stamp-pad": {
    title: "Stamp pad",
    about:
      "Yes or no as it is done at a desk: a stamp comes down on the paper and leaves its mark.",
    group: "play",
    react: "stamp-pad",
    play: true,
    notes: [
      "Radio buttons, so the choice is sent with a form. The arrow keys only go from stamp to stamp; Space or Enter decides. Tell `pd:change`.",
    ],
  },
  "medal-reveal": {
    title: "Medal reveal",
    about: "A medal that drops on its ribbon, swings to rest and then shows its name.",
    group: "show",
    react: "medal-reveal",
    play: true,
    notes: [
      "Push or drag it and it swings again. `data-confetti` throws confetti when it lands. Events: `pd:land` and `pd:rest`. `ParadisePlay.celebrate(element)` throws confetti on its own.",
    ],
  },
};
