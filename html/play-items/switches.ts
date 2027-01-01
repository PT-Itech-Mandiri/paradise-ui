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
  "toggle-switch-3d": {
    title: "Slide switch",
    about: "A ribbed cap in a deep slot. Tap it or push it over with the finger.",
    group: "play",
    react: "toggle-switch-3d",
    play: true,
    notes: [
      'A checkbox with `role="switch"`, so it is sent with a form. `data-tone` on `.pd-toggle3d-floors` and `.pd-toggle3d-one`: teal, red, navy or yellow.',
      "Every change also sends `pd:change` with `checked`.",
    ],
  },
  "press-checkbox": {
    title: "Press checkbox",
    about:
      "A key in a socket. It goes in when it is chosen and stays in, and a tick is drawn on it.",
    group: "play",
    react: "press-checkbox",
    play: true,
    notes: [
      "A checkbox, so it is sent with a form. `data-tone` on `.pd-press-painted` gives the colour of a chosen key. It sends `pd:change` with `checked`.",
    ],
  },
  "push-button": {
    title: "Push button",
    about:
      "A button with a depth. It goes down under the finger, leans to where it is pressed, and can stay down while work runs.",
    group: "play",
    react: "push-button",
    play: true,
    notes: [
      "`data-tone`: red, navy, teal, yellow, cream or ink. `data-size`: sm or lg. `data-square` for an icon alone, which then needs an `aria-label`.",
      'A click sends `pd:press`. Call `event.detail.wait(promise)` to keep it down until the promise is through, or write `data-state="busy"` and `data-state="done"` yourself. `preventDefault()` stops a submit.',
      "`data-working` and `data-done` are what a screen reader hears.",
    ],
  },
  "key-bank": {
    title: "Key bank",
    about:
      "Keys side by side in one slot. The one that goes in throws the other out, or each is caught by itself.",
    group: "play",
    react: "key-bank",
    play: true,
    notes: [
      "Radios, or checkboxes for several, so the choice is sent with a form. It sends `pd:change` with `value`, a list.",
      "`data-tone` on `.pd-key-lamp` is the colour of the lamps. As radios, the arrow keys move and choose at once.",
    ],
  },
  "sound-key": {
    title: "Sound key",
    about: "One key turns the sounds of the controls on and off, and three bars set how loud.",
    group: "play",
    react: "sound-key",
    play: true,
    notes: [
      "It needs the script: the choice is kept in the browser, where the React parts keep theirs. `ParadisePlay.volume()` reads it.",
      "`data-on` and `data-off` on `.pd-sound-words` are the two texts.",
    ],
  },
  "guard-button": {
    title: "Guard button",
    about:
      "A button under a hinged cover, for what cannot be taken back. Lift the cover, then press.",
    group: "play",
    react: "guard-button",
    play: true,
    notes: [
      'It sends `pd:confirm`. Call `event.detail.wait(promise)` to keep the key down until the work is through. Give the inner button `type="submit"` to send a form.',
      "`data-wait` is how long the cover stays up when nobody is at it. Esc shuts it at once.",
      "Without script no cover is drawn, so the server should ask once more.",
    ],
  },
  "hold-button": {
    title: "Hold button",
    about: "For what cannot be undone. Hold it and it fills, let go and it runs empty.",
    group: "play",
    react: "hold-button",
    play: true,
    notes: [
      'It sends `pd:confirm`. With `type="submit"` it then sends its form, unless you stop the event with `preventDefault()`. Without script such a button sends at the first click.',
      "`data-time` is how long to hold, in milliseconds. A screen reader or a switch cannot hold, so there a second press confirms.",
    ],
  },
  "slide-unlock": {
    title: "Slide to unlock",
    about:
      "A bolt on a rail, for one step that has to be meant. Drag it to the end, throw it, or press Enter.",
    group: "play",
    react: "slide-unlock",
    play: true,
    notes: [
      'It sends `pd:unlock`. Inside is a range, so with a `name` it is sent with a form: 100 when open. `data-reset="0"` keeps it open, which a form wants; otherwise it locks again after that many milliseconds.',
      "Without script it is the range of the browser.",
    ],
  },
  "breaker-panel": {
    title: "Breaker panel",
    about:
      "Settings that are on or off, as a panel of breakers, with one main breaker over all of them.",
    group: "play",
    react: "breaker-panel",
    play: true,
    notes: [
      "Each breaker is a checkbox, so the panel is sent with a form. A throw sends `pd:change` with `id` and `on`.",
      '`data-tripped="reason"` on a row trips it: it stands in the middle until somebody throws it again. `data-note` is its usual line and `data-stopped` the words before the reason.',
      "A script that sets `checked` by itself should send `change` too.",
    ],
  },
};
