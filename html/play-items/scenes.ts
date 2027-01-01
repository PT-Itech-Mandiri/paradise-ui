import type { HtmlPart } from "../items.ts";

export const SCENES: Record<string, HtmlPart> = {
  "flip-book": {
    title: "Flip book",
    about: "A book with a cover and pages that bend.",
    group: "show",
    react: "flip-book",
    play: true,
    notes: [
      "`.pd-book` holds `.pd-book-cover` (the one with `data-back` is the end) and `.pd-book-page`. `data-section` and `data-color` on a page make a tab, `data-view` is auto, one or two.",
      "Pull a page, press its outer edge, or use the arrows, Home and End. `data-page` sets the page, and `pd:change` and `pd:moment` tell you what happens.",
      "Without the script the pages stand under each other.",
    ],
  },
  "pack-opening": {
    title: "Pack opening",
    about: "Sealed packs: tear off the strip, turn each card, see them all.",
    group: "play",
    react: "pack-opening",
    play: true,
    notes: [
      "`.pd-packs` holds a `.pd-pack` for each pack, with `.pd-pack-front` and `.pd-pack-cards`, and one `.pd-pack-back`. `data-rarity` on a card: common, uncommon, rare, epic or legendary.",
      "`data-finish` is the word on the last button, `data-pick` makes the cards at the end buttons. Events: `pd:open`, `pd:reveal`, `pd:end`, `pd:card`, `pd:finish`, `pd:moment`.",
      "Without the script every pack shows its front and its cards.",
    ],
  },
  "story-player": {
    title: "Story player",
    about: "Full pages that follow each other, each with a bar that fills.",
    group: "overlay",
    react: "story-player",
    play: true,
    notes: [
      "A `dialog.pd-stories` of `.pd-story` pages with `data-title` and `data-seconds`, opened by a button with `commandfor`.",
      "Press on the right to go on, on the left to go back, hold to keep a page, pull down to close. Arrows, Space and Escape do the same. With reduced motion nothing goes on by itself.",
      "Events: `pd:change`, `pd:moment`, `pd:end`.",
    ],
  },
  dock: {
    title: "Dock",
    about: "A bar of icons that grow under the pointer.",
    group: "nav",
    react: "dock",
    play: true,
    notes: [
      "`nav.pd-dock` with a list of `.pd-dock-item` buttons or links. `data-most` is how large the one under the pointer gets, `--size` how large it is at rest.",
      "A button moves `aria-current` to itself and sends `pd:change`. On a phone and with reduced motion it is a plain bar.",
    ],
  },
  "drag-to-bin": {
    title: "Drag to bin",
    about: "Throw things into a bin, and take the last one back.",
    group: "play",
    react: "drag-to-bin",
    play: true,
    notes: [
      "`.pd-bin` with a `.pd-bin-things` list. `--w` and `--h` are the size of one thing, `data-empty` the words when all are gone.",
      "Every thing has a button, Delete works on it and Ctrl Z takes it back. Events: `pd:remove`, `pd:restore`, `pd:moment`.",
    ],
  },
  "drawer-stack": {
    title: "Drawer stack",
    about: "Drawers on rails: one stands open and the others make room.",
    group: "layout",
    react: "drawer-stack",
    play: true,
    notes: [
      "`.pd-drawers` with `.pd-drawer-one` drawers, `data-open` on the open one. `--room` is how deep a tray is.",
      "Pull a front or press it. `pd:change` says which one is open. Without the script all stand open.",
    ],
  },
  "shutter-dialog": {
    title: "Shutter dialog",
    about: "A dialog as the rolling door of a warehouse.",
    group: "overlay",
    react: "shutter-dialog",
    play: true,
    notes: [
      'A `dialog.pd-shutter` opened by `commandfor` with `command="show-modal"`. `data-hood` is navy, red, yellow or steel.',
      "It is the browser's own dialog, so Escape, the focus and the page behind are handled.",
    ],
  },
  "list-row": {
    title: "List row",
    about: "One line of a list: words, an icon, and a link, a button or a switch.",
    group: "data",
    react: "list-row",
    play: true,
    notes: [
      "`ul.pd-list` of `.pd-list-row`, which is an `a`, a `button` or a `div`. With `data-control` the label lies over the whole row, so a press anywhere counts.",
      "It needs no script.",
    ],
  },
  glyph: {
    title: "Glyph",
    about: "Our own drawings, outlined or filled.",
    group: "show",
    react: "glyph",
    play: true,
    notes: [
      'An `svg.pd-glyph` with `viewBox="-52 -52 104 104"` and one path. `data-filled` fills it. With a name give it `role="img"` and `aria-label`, else `aria-hidden`.',
      "The path data of every icon is in the Paradise glyph set. In PHP `pd\\glyph()` takes `['outline' => ..., 'filled' => ...]`.",
    ],
  },
  "drawn-tick": {
    title: "Drawn tick",
    about: "A tick that is drawn from left to right.",
    group: "show",
    react: "drawn-tick",
    play: true,
    notes: [
      '`.pd-drawn-tick` is drawn while it has `data-on`. A button with `data-tick="id"` turns it on and off and sends `pd:change`.',
      "It is decoration: say in words what it means. In PHP it is `pd\\drawn_tick()`.",
    ],
  },
};
