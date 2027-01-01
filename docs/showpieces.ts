import type { ItemDoc, Prop } from "./items.ts";

const piece = (title: string, about: string, props: readonly Prop[] = []): ItemDoc => ({
  title,
  about,
  group: "play",
  props,
});
/** The showpieces: parts that are there to be played with, taken from what our own apps do well. */
export const SHOWPIECES: Record<string, ItemDoc> = {
  "flip-book": piece(
    "Flip book",
    "A book with a cover and pages that bend as paper does. For cards, photos, a catalogue or a menu. Pull a page, click its edge, swipe, or use the arrow keys.",
    [
      ["label", "string", "", "What the book is, read aloud"],
      ["children", "ReactNode", "", "Each child is a page"],
      ["cover, backCover", "ReactNode", "", "Without a cover the book lies open"],
      ["coverColor, coverInk", "string", "var(--primary)", "The cloth and what is written on it"],
      [
        "sections",
        "{ label, page, color? }[]",
        "",
        "Tabs on the side of the book, a list on a phone",
      ],
      [
        "page, defaultPage",
        "number",
        "0",
        "0 is the closed front, one more than there are pages the closed back",
      ],
      ["onPageChange", "(page) => void", "", ""],
      ["ratio", "number", "0.74", "Width of a page for a height of 1"],
      ["maxPage", "number", "400", "Widest page in pixels"],
      ["view", "auto | one | two", "auto", "Pages side by side"],
      ["onMoment", "(lift | land) => void", "", "For a sound of your own"],
    ],
  ),
  "pack-opening": piece(
    "Pack opening",
    "Sealed packs whose foil tears off in a strip along your finger. Turn each card over by hand, throw it aside for the next, and see them all at the end.",
    [
      ["packs", "Pack[]", "", "id, label, front and cards. They are opened one after the other"],
      ["back", "ReactNode", "", "The back of every card"],
      [
        "rarities",
        "Record<string, Rarity>",
        "five of them",
        "label, color and level: 0 nothing, 1 a glow, 2 and 3 a sun of paper",
      ],
      ["cardRatio", "number", "5 / 7", "Width of a card for a height of 1"],
      ["height", "number", "580", "Of the stage, in pixels"],
      ["onOpen, onEnd", "(pack) => void", "", ""],
      ["onReveal", "(card, pack) => void", "", "A card is turned over"],
      ["onCard", "(card) => void", "", "Makes the cards at the end buttons"],
      ["onFinish, finishLabel", "() => void, string", "", "The button after the last pack"],
      [
        "onMoment",
        "(moment) => void",
        "",
        "grab, tear, open, turn, rare, next and end, for sounds of your own",
      ],
    ],
  ),
  "tilt-card": piece(
    "Tilt card",
    "A card with weight. It gives way under the mouse, a finger or the lean of a phone, and what is printed on it has depth.",
    [
      ["max", "number", "11", "Degrees at the edge"],
      ["scale", "number", "1.03", "How much it grows under the hand"],
      ["lean", "boolean", "false", "Follows the way a phone is held, if its owner allows it"],
      [
        "foil",
        "boolean | string",
        "false",
        "A quiet film of colour, on the whole card or on the dark parts of a picture",
      ],
      ["radius", "string", "18px", ""],
      ["depth", "number", "40", "On TiltLayer: pixels before the card, or behind it when below 0"],
      ["onTilt", "(x, y, lift) => void", "", "For something of your own that follows"],
    ],
  ),
  "card-inspector": piece(
    "Card inspector",
    "Pick a card up from the page, turn it in your hand, look at its back and put it back where it came from.",
    [
      ["name", "string", "", "What the card is, read aloud"],
      ["front, back", "ReactNode", "", "Its two sides. Draw them so that they fit any width"],
      ["children", "ReactNode", "the front", "What lies in the page"],
      ["ratio", "number", "5 / 7", "Width of a card for a height of 1"],
      ["size", "number", "400", "Widest it gets in the hand, in pixels"],
      ["edge", "string", "#efe6d2", "The colour of the card seen from the side"],
      ["foil", "boolean", "false", "A quiet film of colour that shows as it is turned"],
      ["note, actions", "ReactNode", "", "Under the card, and more buttons"],
      ["turnLabel, putLabel", "string", "", ""],
      ["onOpenChange", "(open) => void", "", ""],
      ["onMoment", "(pick | turn | put) => void", "", "For sounds of your own"],
    ],
  ),
  "card-fan": piece(
    "Card fan",
    "A hand of cards. It spreads out, the one you point at rises whole and the others make room for it.",
    [
      ["label", "string", "", "What the hand is, read aloud"],
      ["cards", "FanCard[]", "", "id, name, face and disabled"],
      ["value, defaultValue", "string | null", "null", "The id of the chosen card"],
      ["onValueChange", "(id) => void", "", "Null when a chosen card is laid back"],
      ["open", "boolean", "true", "Spread out, or gathered in a pile"],
      ["ratio", "number", "5 / 7", "Width of a card for a height of 1"],
      ["size", "number", "168", "Widest card in pixels"],
      ["onMoment", "(deal | gather | lift | choose) => void", "", "For sounds of your own"],
    ],
  ),
  "card-stack": piece(
    "Card stack",
    "A pile to leaf through. Pull the top card aside and it goes round and under the pile; going back, the last one comes out on top.",
    [
      ["label", "string", "", "What the pile is, read aloud"],
      ["cards", "StackCard[]", "", "id, name and face"],
      ["index, defaultIndex", "number", "0", "The card on top"],
      ["onIndexChange", "(index) => void", "", ""],
      ["ratio", "number", "5 / 7", "Width of a card for a height of 1"],
      ["size", "number", "248", "Widest card in pixels"],
      ["onMoment", "(lift | under | land) => void", "", "For sounds of your own"],
    ],
  ),
  "swipe-deck": piece(
    "Swipe deck",
    "A deck to decide on, card by card. Throw it right to keep it or left to let it go, and take the last choice back.",
    [
      ["label", "string", "", "What the deck is, read aloud"],
      ["cards", "DeckCard[]", "", "id, name and face"],
      ["left, right", "string", "Pass, Keep", "What it means to throw it to either side"],
      ["onDecide, onUndo", "({ id, side }) => void", "", ""],
      ["done", "ReactNode | (choices) => ReactNode", "", "What is there when all are decided"],
      ["ratio", "number", "5 / 7", "Width of a card for a height of 1"],
      ["size", "number", "248", "Widest card in pixels"],
    ],
  ),
  "medal-reveal": piece(
    "Medal reveal",
    "A medal that drops on its ribbon, swings and comes to rest. Push it and it swings again.",
    [
      ["name, note", "ReactNode", "", "Under the medal, once it hangs"],
      ["metal", "gold | silver | bronze", "gold", ""],
      ["ribbon", "[string, string]", "the accent", "The ribbon and its stripes"],
      ["children", "ReactNode", "", "What is struck on it: a picture or a number, on a square"],
      ["size", "number", "148", "Of the medal, in pixels"],
      ["onLand", "() => void", "", "The ribbon is tight: for a sound or confetti"],
      ["onRest", "() => void", "", ""],
    ],
  ),
  "count-up": piece(
    "Count up",
    "A number on wheels, as on a meter. Each wheel rolls to its new digit, and a screen reader hears the number once.",
    [
      ["value", "number", "", ""],
      ["from", "number", "0", "Where it begins the first time"],
      ["format", "Intl.NumberFormatOptions", "", "Decimals, a currency, a unit"],
      ["locale", "string", "en", ""],
      ["seconds", "number", "1.4", "How long it rolls"],
      ["onEnd", "() => void", "", ""],
    ],
  ),
  "use-celebrate": piece(
    "useCelebrate",
    "Elbows, tees and flanges that fly up, strike the floor and tumble, or cut paper. Give ref to what it comes from and call celebrate. Nothing flies with reduced motion, so say it in words too.",
    [
      ["kind", "fittings | paper", "fittings", ""],
      ["count", "number", "26 or 90", ""],
      ["colors", "string[]", "the theme's", "Names like --primary, or colours"],
      ["power", "number", "980 or 900", "Pixels in a second at the start"],
      ["onHit", "(hard) => void", "", "How hard a fitting strikes the floor, 0 to 1"],
    ],
  ),
  "use-tilt": {
    title: "useTilt",
    about:
      "The tilt of the card for anything else. Give ref to what tilts and area to a parent that stays still. It takes max, scale, lean, disabled and onTilt.",
    group: "code",
  },
  paper: {
    title: "Paper",
    about:
      "Sheets that bend along their folds: the pages of the flip book and the strip that is torn off a pack.",
    group: "code",
  },
  "page-turn": {
    title: "Page turn",
    about: "How leaves move in the air, without React.",
    group: "code",
  },
  springs: {
    title: "Springs",
    about: "Several numbers of one thing on springs, drawn once in each frame.",
    group: "code",
  },
  confetti: {
    title: "Confetti",
    about: "Fittings and paper that fly, on one canvas over the page, without React.",
    group: "code",
  },
  "use-width": {
    title: "useWidth",
    about: "How wide an element is, and whenever that changes.",
    group: "code",
  },
  "use-seen": {
    title: "useSeen",
    about: "Whether an element has come into sight, so that what moves waits until somebody looks.",
    group: "code",
  },
  "sample-cards": {
    title: "Sample cards",
    about:
      "Twelve small prints for the examples of the book, the pack and the cards. Put your own in their place.",
    group: "code",
  },
};
