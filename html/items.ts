import type { GroupId } from "../docs/items.ts";

/**
 * The parts without React, in the order of the page. What to copy is in `html/docs/<id>.html`, `.php` and `.blade.php`, and a
 * test holds this list against those files.
 */
export type HtmlPart = {
  title: string;
  about: string;
  group: GroupId;
  /** The React part with the same look. */
  react: string;
  /** What the attributes do, and what somebody has to know. Names stand in `ticks`. */
  notes: string[];
};
export const HTML_GROUPS = [
  "action",
  "form",
  "choice",
  "time",
  "overlay",
  "menu",
  "nav",
  "data",
  "loading",
  "message",
  "show",
  "layout",
] as const satisfies readonly GroupId[];
const FIREFOX = "Firefox closes it at once. The other browsers let it go out softly.";
export const HTML_PARTS: Record<string, HtmlPart> = {
  button: {
    title: "Button",
    about: "One default button on a screen. The others step back.",
    group: "action",
    react: "button",
    notes: [
      "`data-variant`: secondary, outline, ghost, destructive or link. `data-size`: sm or lg.",
      '`aria-busy="true"` shows that it waits. It keeps its width and takes no second press.',
      "A link that looks like a button is an `<a>` with the same class.",
    ],
  },
  "icon-button": {
    title: "Icon button",
    about: "A button with only a picture.",
    group: "action",
    react: "icon-button",
    notes: [
      "`data-size`: icon-sm, icon or icon-lg.",
      "`aria-label` says what it does. `data-tip` shows the same words when the mouse or the focus is on it.",
      "The pictures are in the stylesheet: `data-icon` takes the names in the list below.",
    ],
  },
  link: {
    title: "Link",
    about: "A link in a text.",
    group: "action",
    react: "link",
    notes: ["`data-quiet` shows the line only under the mouse."],
  },
  input: {
    title: "Input",
    about: "A line to write in, with its label, help and error.",
    group: "form",
    react: "input",
    notes: [
      "The words in `.pd-error` stay hidden until the browser finds the field wrong: `required`, `type`, `min` and `pattern` do the checking.",
      'From a server, write `aria-invalid="true"` on the field and the error shows at once.',
      "Without words of yours the browser's own stand there, in the language of the person.",
      "`data-reserve` on the error keeps its line free, so nothing moves.",
    ],
  },
  textarea: {
    title: "Text area",
    about: "Several lines. It grows while you write.",
    group: "form",
    react: "textarea",
    notes: ["`rows` is how high it begins."],
  },
  select: {
    title: "Select",
    about: "One of a list that is known.",
    group: "form",
    react: "select",
    notes: [
      "It is the browser's own `<select>`. Where the browser can style its list it does, and elsewhere the script draws ours on top of it.",
      '`data-note` on an option stands at its end. `data-size="sm"` makes it smaller.',
      "In Chromium the browser draws the list, so a screen reader and a phone treat it as they treat any other.",
      FIREFOX,
    ],
  },
  checkbox: {
    title: "Checkbox",
    about: "Yes or no in a form, or any number of several.",
    group: "choice",
    react: "checkbox",
    notes: [
      "`data-all` with the name of the others makes one that stands for all of them. It shows a line when only some are chosen.",
      "Several that answer one question go into a `<fieldset>`, as with radio.",
    ],
  },
  radio: {
    title: "Radio",
    about: "One of a few, all in sight. As cards when each needs a line of explanation.",
    group: "choice",
    react: "radio-group",
    notes: ["The arrows go from one to the next, because they share a `name`."],
  },
  switch: {
    title: "Switch",
    about: "On or off, and it counts at once.",
    group: "choice",
    react: "switch",
    notes: ["In a form that has to be sent, take a checkbox."],
  },
  "file-upload": {
    title: "File upload",
    about: "Files, dropped or chosen.",
    group: "time",
    react: "file-upload",
    notes: [
      "`data-max-size` is in bytes. A larger file is not taken, and the words under the field say so.",
      "`accept` and the size are only a help for the person. The server has to check both again.",
    ],
  },
  dialog: {
    title: "Dialog",
    about: "A short task over the page.",
    group: "overlay",
    react: "dialog",
    notes: [
      'A button opens it with `commandfor` and `command="show-modal"`, without a line of script.',
      '`closedby="none"` keeps it open when somebody presses beside it or Escape. `data-size`: sm, lg or xl.',
      '`data-open` opens it as soon as the page is there, for a form that came back with errors. `Paradise.open("ask")` and `Paradise.close("ask")` do it from a script.',
      FIREFOX,
    ],
  },
  drawer: {
    title: "Drawer",
    about: "Details beside a list. A finger can push it away.",
    group: "overlay",
    react: "drawer",
    notes: ["`data-side`: right, left or bottom.", FIREFOX],
  },
  popover: {
    title: "Popover",
    about: "A little more, beside the button that asks for it.",
    group: "overlay",
    react: "popover",
    notes: [
      '`data-align`: start, center or end. `data-side="top"` opens it over the button.',
      FIREFOX,
    ],
  },
  tooltip: {
    title: "Tooltip",
    about: "The name of a picture, or one line more.",
    group: "overlay",
    react: "tooltip",
    notes: [
      '`data-tip` has the words, `data-tip-keys` the keys, `data-tip-side="bottom"` puts it under.',
      "A phone has no mouse, so nothing that is needed may stand only here.",
    ],
  },
  menu: {
    title: "Menu",
    about: "Actions behind one button.",
    group: "menu",
    react: "menu",
    notes: [
      "Arrows, Home, End and first letters move in it.",
      '`aria-checked="true"` on a line shows a tick.',
      FIREFOX,
    ],
  },
  nav: {
    title: "Navigation",
    about: "The links over a site, with panels for more of them.",
    group: "nav",
    react: "navigation-menu",
    notes: ['`aria-current="page"` marks the page you are on.'],
  },
  sidebar: {
    title: "Sidebar and top bar",
    about:
      "The frame of an app. It folds to a row of pictures, and on a phone it opens over the page.",
    group: "nav",
    react: "sidebar",
    notes: [
      "How it was left stays in this browser. Load the script in the `<head>`, so it is right before the page shows.",
      '`aria-current="page"` marks the page you are on.',
    ],
  },
  tabs: {
    title: "Tabs",
    about: "Two to five views of one thing.",
    group: "nav",
    react: "tabs",
    notes: ["The arrows move, Enter chooses. Panels that are not shown have `hidden`."],
  },
  breadcrumb: {
    title: "Breadcrumb",
    about: "Where this page is, and the way back.",
    group: "nav",
    react: "breadcrumb",
    notes: ["On a phone only the step before stays."],
  },
  pagination: {
    title: "Pagination",
    about: "Long lists come in numbered pages.",
    group: "nav",
    react: "pagination",
    notes: [
      "In Laravel `{{ $orders->links() }}` shows it, with and without Livewire, once `add pagination` has run.",
      "For a list your script draws: `Paradise.pages(box, { page, total, size, noun, go })`. Call it again with every new page.",
    ],
  },
  table: {
    title: "Table",
    about: "A small list with its columns. The box scrolls sideways, not the page.",
    group: "data",
    react: "table",
    notes: [
      '`data-align="end"` puts a number to the right. `data-nowrap` keeps a date or a code in one line.',
    ],
  },
  progress: {
    title: "Progress",
    about: "How far a task is.",
    group: "loading",
    react: "progress",
    notes: [
      "The bar follows `aria-valuenow`. Without it nobody knows how long it takes, and it only moves.",
    ],
  },
  skeleton: {
    title: "Skeleton",
    about: "Holds the place of what is loading, so nothing jumps.",
    group: "loading",
    react: "skeleton",
    notes: ["Give it the size of what comes. In Livewire it is what `placeholder()` shows."],
  },
  spinner: {
    title: "Spinner",
    about: "For a second or two, in a button or a line of text.",
    group: "loading",
    react: "spinner",
    notes: [],
  },
  loader: {
    title: "Loaders",
    about: "For a place that waits longer. Ten of them, each one file without a script.",
    group: "loading",
    react: "loader-ring",
    notes: [
      "ring, flange, dots, bar, loop, nut, wheel, gauge, fitting and kawung lie in `paradise/loaders/`.",
      "`data-size`: sm, lg or xl. `data-wide` is for bar, which is longer than high.",
    ],
  },
  alert: {
    title: "Alert",
    about: "News about the page itself.",
    group: "message",
    react: "alert",
    notes: [
      "`data-variant`: success, warning or destructive. `data-banner` lets it run from edge to edge.",
      "`data-pd-dismiss` on a button takes it away. The event `pd:dismiss` comes before and can be stopped.",
    ],
  },
  toast: {
    title: "Toast",
    about: "Something happened. It leaves by itself.",
    group: "message",
    react: "toast",
    notes: [
      '`variant`: success, warning, destructive, info or loading. Words alone do as well: `Paradise.toast("Saved")`.',
      "It waits while the mouse or the focus is on it. F6 goes there with the keys.",
      "`Paradise.words` has every word the script says, to put another language in.",
    ],
  },
  empty: {
    title: "Empty",
    about: "Nothing here yet: why, and the one thing to do about it.",
    group: "message",
    react: "empty",
    notes: ["The drawings crate, rack, joint, packed, wheel and line lie in `paradise/drawings/`."],
  },
  badge: {
    title: "Badge",
    about: "The state of one thing, in a word.",
    group: "show",
    react: "badge",
    notes: [
      "`data-variant`: default, success, warning, destructive, info or outline. `data-dot` puts a dot before the word.",
    ],
  },
  avatar: {
    title: "Avatar",
    about: "A face, or the first letters of a name.",
    group: "show",
    react: "avatar",
    notes: [
      "`data-tone` is 1 to 4. PHP and Blade count it from the name, so a person always has the same.",
      "`data-size`: sm, lg or xl. `data-status`: online or away.",
    ],
  },
  card: {
    title: "Card",
    about: "One subject on its own ground.",
    group: "layout",
    react: "card",
    notes: [
      "Every row is optional. A table in it needs no `.pd-card-body` and runs from edge to edge.",
    ],
  },
  accordion: {
    title: "Accordion",
    about: "Questions that open.",
    group: "layout",
    react: "accordion",
    notes: [
      "Plain `<details>`, so the search of the browser finds what is closed. The same `name` lets one be open at a time.",
    ],
  },
};
