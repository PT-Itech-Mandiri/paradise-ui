import type { GpuiPart } from "./gpui";

const NO_SOUND = "It makes no sound: GPUI has no audio.";

export const DIALS: Record<string, GpuiPart> = {
  "ball-valve": {
    title: "Ball valve",
    about:
      "A quarter-turn valve in a pipe, for what runs until somebody stops it. Turn the lever or press it.",
    size: [320, 300],
    differs: [NO_SOUND, "The paint of the caps is called Enamel."],
  },
  "bolt-ring": {
    title: "Bolt ring",
    about: "Progress in whole steps: each one tightens a bolt of a flange, crosswise.",
    size: [320, 300],
    differs: [NO_SOUND],
  },
  "breaker-panel": {
    title: "Breaker panel",
    about:
      "Settings that are on or off, as breakers, with one main breaker over them. One that failed says why.",
    size: [488, 340],
    differs: [NO_SOUND],
  },
  "bubble-slider": {
    title: "Bubble slider",
    about:
      "A slider with a loose cap that leans against its way, and the number in a sign over it.",
    size: [432, 150],
    differs: [NO_SOUND, "The sign swings to the side and does not turn: GPUI cannot turn words."],
  },
  "code-lock": {
    title: "Code lock",
    about: "A combination lock for a short code. Type it, paste it or turn the wheels.",
    size: [260, 260],
    differs: [
      NO_SOUND,
      "The check answers at once. There is no state for waiting on a server.",
      "A phone does not offer a code from a message.",
    ],
  },
  "drum-picker": {
    title: "Drum picker",
    about: "Drums in a housing, for a time, a date or a size. Throw one and it stops on a line.",
    size: [372, 250],
    differs: [
      NO_SOUND,
      "The lines further round get smaller but are not squeezed.",
      "The value is the number of the line of each drum.",
    ],
  },
  "pressure-gauge": {
    title: "Pressure gauge",
    about: "A round gauge with a needle on a spring. Press or drag it, or use it only to show.",
    size: [240, 240],
    differs: [NO_SOUND, "The needle stops at the value and does not swing past it."],
  },
  "range-faders": {
    title: "Range faders",
    about:
      "From and to, as two faders in one slot, with bars of how much lies in each step if you give them.",
    size: [496, 250],
    differs: [NO_SOUND],
  },
  "ratchet-dial": {
    title: "Ratchet dial",
    about: "A handwheel that holds back before each notch and drops into the next.",
    size: [224, 224],
    differs: [NO_SOUND],
  },
  "roll-stepper": {
    title: "Roll stepper",
    about: "A counter like the one on a water meter. Hold a key and it runs.",
    size: [320, 110],
    differs: [NO_SOUND],
  },
  "rotary-knob": {
    title: "Rotary knob",
    about: "A knob for a value on a scale. It keeps going a little when it is spun.",
    size: [224, 276],
    differs: [NO_SOUND],
  },
  stepper: {
    title: "Stepper",
    about: "Where someone is in a task with a fixed order.",
    size: [624, 160],
    differs: ["It does not hide the names of the other steps in a narrow window."],
  },
  "list-row": {
    title: "List row",
    about: "Rows with a line between them, that lead somewhere or hold a switch or a checkbox.",
    size: [496, 270],
    differs: [
      "The rows are called Rows and ListRow. List is the long list with numbered pages.",
      "The control of a row is a switch or a checkbox, made by the row itself.",
    ],
  },
  "top-bar": {
    title: "Top bar",
    about: "The bar over a page, and the title of a page with its buttons.",
    size: [680, 220],
    differs: ["It does not stick by itself. Put what scrolls under it."],
  },
  "shutter-dialog": {
    title: "Shutter dialog",
    about: "A dialog as the rolling door of a warehouse. It rolls out of its hood and back.",
    size: [620, 460],
    differs: ["It opens and closes through a DialogState, as a Dialog does."],
  },
  dock: {
    title: "Dock",
    about: "A bar of icons that grow under the pointer and make room for each other.",
    size: [480, 200],
    differs: [
      "An item cannot be a link.",
      "Your app says with theme::calm that it should stay still. There is no layout for a finger.",
    ],
  },
};
