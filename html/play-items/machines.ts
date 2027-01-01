import type { HtmlPart } from "../items.ts";

const TONES = "`data-tone`: ink, red, navy, teal, yellow or cream.";

export const MACHINES: Record<string, HtmlPart> = {
  "ball-valve": {
    title: "Ball valve",
    about:
      "A quarter-turn valve in a pipe, for what runs until somebody stops it. Turn it or tap it.",
    group: "play",
    react: "ball-valve",
    play: true,
    notes: [
      'A checkbox with `role="switch"`, so it is sent with a form. A change sends `pd:change` with `detail.checked`.',
      TONES + " Put it on `.pd-valve-key`.",
    ],
  },
  "bolt-ring": {
    title: "Bolt ring",
    about: "Progress in whole steps, as the bolts of a flange: each step tightens one, crosswise.",
    group: "play",
    react: "bolt-ring",
    play: true,
    notes: [
      "Set `aria-valuenow` to move it. `data-done` is what it says when all are through.",
      "3 to 16 bolts. The number of bolts is in the markup, so a ring with another `max` is drawn anew by your server.",
    ],
  },
  "pipe-frame": {
    title: "Pipe frame",
    about: "A panel in a frame of welded pipe, with a sign on it.",
    group: "play",
    react: "pipe-frame",
    play: true,
    notes: [
      "`data-pipe`: steel, yellow, red or blue. `data-sign`: navy, red or teal. `.pd-pipe-perch` sits on the top pipe.",
      "The script draws the pipe from the size of the box. Without it a plain pipe stands there.",
    ],
  },
  "pipe-progress": {
    title: "Pipe progress",
    about: "A pipe with a sight glass that fills as the work goes on.",
    group: "play",
    react: "pipe-progress",
    play: true,
    notes: [
      "Set `aria-valuenow` on `.pd-pipe-bar` to move it. Leave it out when nobody knows how long it takes.",
      '`data-tone`: teal, red, yellow or navy. `data-unit="t"` reads the number with that unit instead of a percentage.',
    ],
  },
  "pressure-gauge": {
    title: "Pressure gauge",
    about: "A round gauge with a needle on a spring. Drag it or use the keys.",
    group: "play",
    react: "pressure-gauge",
    play: true,
    notes: [
      "A range input lies under the pointer, so it is sent with a form. A change sends `pd:change` with `detail.value`.",
      'To only show a value, leave the input out and give the box `role="meter"` with `aria-valuenow`.',
    ],
  },
  "ratchet-dial": {
    title: "Ratchet dial",
    about: "A cast handwheel that holds back before each notch and knocks at both ends.",
    group: "play",
    react: "ratchet-dial",
    play: true,
    notes: [
      "A range input, so it is sent with a form. A change sends `pd:change` with `detail.value`.",
      "`data-tone`: red, navy, yellow or teal. The ticks are in the markup, one for each notch.",
    ],
  },
  "rotary-knob": {
    title: "Rotary knob",
    about:
      "A knob for a value on a scale. Turn it with the finger, and it keeps going a little when spun.",
    group: "play",
    react: "rotary-knob",
    play: true,
    notes: [
      "A range input, so it is sent with a form. A change sends `pd:change` with `detail.value`.",
      '`data-format="{n} days"` says how the value reads. ' + TONES + " Put it on `.pd-knob-face`.",
    ],
  },
  "range-faders": {
    title: "Range faders",
    about: "From and to, as two faders in one slot. One pushes the other along.",
    group: "play",
    react: "range-faders",
    play: true,
    notes: [
      "Two range inputs with the same name ending in `[]`. A change sends `pd:change` with both values.",
      '`data-format="{n} kg"` says how a value reads. The bars are optional, one for each step.',
    ],
  },
  "throttle-lever": {
    title: "Throttle lever",
    about:
      "A lever in a gate, for a few steps that go up. It falls into the notch it is nearest to.",
    group: "play",
    react: "throttle-lever",
    play: true,
    notes: [
      "A group of radios, the lowest first, so it is sent with a form. A change sends `pd:change` with `detail.value`.",
      "Arrow up goes up. `data-tone` on `.pd-throttle-grip`: ink, red, navy, teal, yellow or cream.",
    ],
  },
  "pull-cord": {
    title: "Pull cord",
    about:
      "A cord to pull for something fresh. It clicks when pulled far enough and starts when let go.",
    group: "play",
    react: "pull-cord",
    play: true,
    notes: [
      "A pull sends `pd:pull`. Call `detail.wait(promise)` and the wheel turns until it is through.",
      'A `type="submit"` button sends its form. `data-words="under"` puts the words under the cord.',
    ],
  },
};
