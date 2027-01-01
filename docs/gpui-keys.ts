import type { GpuiPart } from "./gpui";

export const KEYS: Record<string, GpuiPart> = {
  "push-button": {
    title: "Push button",
    about:
      "A button with a depth. It goes down under the finger and comes up on a spring, and stays down while its work runs.",
    size: [520, 124],
    differs: [
      "It does not lean towards where it is pressed, as GPUI cannot turn a control.",
      "No sounds.",
      "The work is a task you return from `work`, where the web takes a promise.",
    ],
  },
  "hold-button": {
    title: "Hold button",
    about:
      "For what cannot be undone. Hold it and it fills, let go too early and it runs empty again.",
    size: [256, 112],
    differs: [
      "A screen reader cannot ask it to be pressed once more, as GPUI does not tell such a press apart from a key. Give such people another way.",
      "No sounds.",
    ],
  },
  "guard-button": {
    title: "Guard button",
    about: "A button under a hinged cover. Lift the cover, then press. It falls shut by itself.",
    size: [288, 200],
    differs: [
      "The cover is drawn flat: it grows shorter towards the hinge instead of turning in space.",
      "No sounds.",
    ],
  },
  "key-bank": {
    title: "Key bank",
    about:
      "Keys side by side in one slot, locked to each other like an old radio, or each caught by itself.",
    size: [396, 112],
    differs: ["No tooltip on a key with only an icon.", "No sounds."],
  },
  "magnetic-pill": {
    title: "Magnetic pill",
    about: "A push-push pill for filters. It draws a tick when it is caught and keeps its width.",
    size: [520, 104],
    differs: ["No sounds."],
  },
  "press-checkbox": {
    title: "Press checkbox",
    about: "A key in a socket. It goes in when chosen and stays in, with a tick drawn on it.",
    size: [260, 156],
    differs: [
      "It is read aloud as a button that is on or off, not as a check box.",
      "No sounds.",
    ],
  },
  "rocker-switch": {
    title: "Rocker switch",
    about: "The mains switch of a machine: press it, or rock it over with the finger.",
    size: [576, 168],
    differs: [
      "Its two faces are drawn flat, longer and shorter, instead of tipping in space.",
      "No sounds.",
    ],
  },
  "toggle-switch-3d": {
    title: "Toggle switch 3D",
    about: "A ribbed cap in a deep slot that is tapped or pushed over, with a painted floor behind.",
    size: [300, 168],
    differs: ["The cap does not lean with its speed.", "No sounds."],
  },
  "sound-key": {
    title: "Sound key",
    about: "Turns the sounds of the controls on and off and sets how loud, in three bars.",
    size: [336, 116],
    differs: [
      "The crate plays no sound. Your app keeps the value and heeds it, and there is no test tone.",
    ],
  },
  "download-morph-button": {
    title: "Download morph button",
    about:
      "Stays down while it works: a window opens in the cap, the paint runs through with the number.",
    size: [300, 112],
    differs: [
      "You tell how far it is through a `DownloadReport` instead of a callback with a number.",
      "No sounds.",
    ],
  },
  "slide-unlock": {
    title: "Slide to unlock",
    about: "A bolt on a rail for a step that has to be meant. Drag it, throw it or press Enter.",
    size: [396, 140],
    differs: ["No click over the teeth, as there are no sounds."],
  },
  "pull-cord": {
    title: "Pull cord",
    about:
      "A cord to pull for something fresh. The wheel in the box turns until the task is through.",
    size: [300, 232],
    differs: [
      "It swings once after a pull instead of swinging on, as the springs of the crate do not go past their mark.",
      "No sounds.",
    ],
  },
  "spring-tabs": {
    title: "Spring tabs",
    about: "Tabs in a tray with one painted cap that is pulled from tab to tab and catches up.",
    size: [420, 108],
    differs: ["No sounds."],
  },
  "throttle-lever": {
    title: "Throttle lever",
    about: "A lever in a gate for a few steps that go up. It falls into the nearest notch.",
    size: [220, 300],
    differs: ["No sounds."],
  },
};
