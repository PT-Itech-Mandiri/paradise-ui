import type { HtmlPart } from "../items.ts";

export const CONTROLS: Record<string, HtmlPart> = {
  "segmented-control": {
    title: "Segmented control",
    about: "One of two to five short choices, all in sight. A raised mark goes to the chosen one.",
    group: "choice",
    react: "segmented-control",
    play: true,
    notes: [
      'Radios in a `role="radiogroup"`, so the choice is sent with a form and the arrows move it. `data-size="sm"` is smaller.',
      "A change sends `pd:change` with the value.",
    ],
  },
  "spring-tabs": {
    title: "Spring tabs",
    about: "Tabs in a tray with one painted cap that stretches from tab to tab.",
    group: "nav",
    react: "spring-tabs",
    play: true,
    notes: [
      "`data-tone`: navy, red, teal or yellow. The arrows, Home and End move.",
      "A change sends `pd:change` with the value. A tab with `aria-controls` shows and hides that element. It is not sent with a form.",
    ],
  },
  stepper: {
    title: "Stepper",
    about: "Where someone is in a task with a fixed order.",
    group: "nav",
    react: "stepper",
    play: true,
    notes: [
      "`data-current` on the list counts from 0. As many as there are steps means all are done. Change it and the marks follow.",
      "`data-back` lets people go back to a step that is done. That sends `pd:change` with the step, and `preventDefault()` holds it.",
    ],
  },
  "roll-stepper": {
    title: "Roll stepper",
    about: "A counter like the one on a water meter. Hold a key and it runs.",
    group: "form",
    react: "roll-stepper",
    play: true,
    notes: [
      "A number field with `min` and `max`, so it is sent with a form. Arrows, Page Up, Page Down, Home, End and typing work.",
      "A change sends `input`, `change` and `pd:change`. Without the script the plain field is there.",
    ],
  },
  "drum-picker": {
    title: "Drum picker",
    about: "Drums in a housing, for a time, a date or a size. Throw one and it stops on a line.",
    group: "time",
    react: "drum-picker",
    play: true,
    notes: [
      "Each drum is a `<select>`, so it is sent with a form, and without the script the selects are there. `data-wide` is for words.",
      "Typing jumps to what starts with it. A change sends `pd:change` with all values by name.",
    ],
  },
  "bubble-slider": {
    title: "Bubble slider",
    about: "A slider with a loose cap that leans, and the number in a sign that swings behind it.",
    group: "form",
    react: "bubble-slider",
    play: true,
    notes: [
      "A range field, so keys, forms and screen readers work as everywhere. `data-format` says how it reads, with `{}` for the number.",
      "`data-paint` on the field: red, navy, teal, yellow or ink. A change sends `input` and `pd:change`.",
    ],
  },
  "code-lock": {
    title: "Code lock",
    about: "A combination lock for a short code. Type it, paste it or turn the wheels.",
    group: "form",
    react: "code-lock",
    play: true,
    notes: [
      "A whole code sends `pd:check`. Call `e.detail.answer()` with true or false, or a promise of it. Ask your server there, never compare in the browser.",
      "One field with `maxlength` holds the code and is sent. `data-right` and `data-wrong` are the words. The right code sends `pd:open`.",
    ],
  },
  "count-up": {
    title: "Count up",
    about:
      "A number on wheels, as on a meter. It rolls when it comes into sight and when it changes.",
    group: "data",
    react: "count-up",
    play: true,
    notes: [
      "Change `data-value` and it rolls there. `data-format` is the JSON that `Intl.NumberFormat` takes; also `data-locale`, `data-from` and `data-seconds`.",
      "A screen reader reads the number itself. It sends `pd:end` when it stands.",
    ],
  },
  "download-morph-button": {
    title: "Download button",
    about: "It stays down while it works, the paint runs through it, and it comes up with a tick.",
    group: "action",
    react: "download-morph-button",
    play: true,
    notes: [
      "On `pd:download` call `e.detail.wait(promise)` and `e.detail.report(percent)`. A promise that fails puts it back. The bar never goes back.",
      "Without a listener it only shows the way, in `data-duration` milliseconds. With `href` it is a link the browser downloads.",
    ],
  },
  "magnetic-pill": {
    title: "Magnetic pill",
    about: "A pill that catches half way in when chosen, and leans to the mouse.",
    group: "choice",
    react: "magnetic-pill",
    play: true,
    notes: [
      'A checkbox, so a row of filters is sent with a form. `data-paint`: navy, red, teal, yellow or ink. `data-size="sm"` is smaller.',
      "Space and Enter press it. It sends `change`.",
    ],
  },
};
