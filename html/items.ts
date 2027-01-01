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
  "play",
  "layout",
] as const satisfies readonly GroupId[];
const FIREFOX = "Firefox closes it at once. The other browsers let it go out softly.";
export const HTML_PARTS: Record<string, HtmlPart> = {
  "button-group": {
    title: "Button group",
    about: "Buttons that belong together, with one line between them.",
    group: "action",
    react: "button-group",
    notes: [
      'Give it `role="group"` and an `aria-label`. `data-orientation="vertical"` stacks the buttons.',
      "Only buttons and links with the class `pd-button` join. What a button opens may stand in the group too.",
    ],
  },
  toggle: {
    title: "Toggle",
    about: "On or off, such as bold.",
    group: "action",
    react: "toggle",
    notes: [
      '`aria-pressed` is what it is. A press turns it and sends `pd:change`. `data-size="sm"` is smaller.',
      "It is not sent with a form. For that use the switch or a checkbox.",
    ],
  },
  "toggle-group": {
    title: "Toggle group",
    about: "Toggles in a row, one or several on.",
    group: "action",
    react: "toggle-group",
    notes: [
      '`data-multiple` lets more than one be on. `data-orientation="vertical"` stacks them.',
      "One stop for Tab. The arrows, Home and End move. The group sends `pd:change` with the values that are on.",
    ],
  },
  "input-group": {
    title: "Input group",
    about: "A field with an icon, a unit or a button inside its line.",
    group: "form",
    react: "input-group",
    notes: [
      "An `input.pd-input` with `.pd-input-group-addon` or a `.pd-button` before or after it.",
      "`disabled`, `readonly` and `aria-invalid` on the input show on the whole group.",
    ],
  },
  "number-field": {
    title: "Number field",
    about: "A number with steps. Arrows go by one, with Shift by ten.",
    group: "form",
    react: "number-field",
    notes: [
      'An `<input type="number">`, so `name`, `min`, `max` and `step` are those of HTML. Home and End go to the ends.',
      "`step` is what the arrows and buttons add. Any number may be typed, and it is held between `min` and `max`.",
      "Unlike the React part it shows no separators between thousands.",
      "Without script the buttons are gone and the arrows of the browser stand there.",
    ],
  },
  "otp-field": {
    title: "OTP field",
    about: "The code from a message. It can be pasted whole.",
    group: "form",
    react: "otp-field",
    notes: [
      "One input holds the code and is sent. The script makes a box for each of its `maxlength` characters.",
      '`data-split="3"` puts a dash after so many. `data-type`: alphanumeric, alpha or text, else numbers only.',
      "Without script it is one field.",
    ],
  },
  slider: {
    title: "Slider",
    about: "One thumb, or two when the value is a pair.",
    group: "form",
    react: "slider",
    notes: [
      'One or two `<input type="range">`. Two thumbs do not cross: one pushes the other.',
      "`--pd-lo` and `--pd-hi` are the ends of the filled part from 0 to 1, for the picture before the script runs.",
      "Shift with an arrow, Page Up and Page Down go by ten.",
    ],
  },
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
  "alert-dialog": {
    title: "Alert dialog",
    about: "Asks before something that cannot be undone. A click beside it does not close it.",
    group: "overlay",
    react: "alert-dialog",
    notes: [
      '`role="alertdialog"` with `closedby="closerequest"`: Escape cancels, a press beside it only nudges it.',
      'The action is the submit of a form. With `method="dialog"` it only closes, and the dialog\'s `returnValue` is `ok`.',
      "`data-danger` colours the picture. Say on the button what happens.",
    ],
  },
  "preview-card": {
    title: "Preview card",
    about: "What is behind a link, for those who rest the mouse on it.",
    group: "overlay",
    react: "preview-card",
    notes: [
      '`data-preview` on a link names a card with `popover="manual"`. `data-side="top"` puts the card over it.',
      "It opens after a moment for a mouse and for keyboard focus. A finger just follows the link.",
      "Inside a paragraph the card has to be made of `<span>` only.",
    ],
  },
  "context-menu": {
    title: "Context menu",
    about: "The menu of the right mouse button, or of a long press.",
    group: "menu",
    react: "context-menu",
    notes: [
      '`data-context-menu` names a `.pd-menu` with `popover="manual"` and `data-context`. Its lines are those of a menu.',
      'Give the target `tabindex="0"` and the keys open it too, with Shift F10 or the menu key.',
      "It has no menu inside a menu. Without the script the browser's own menu stays.",
    ],
  },
  menubar: {
    title: "Menubar",
    about: "File, Edit, View.",
    group: "menu",
    react: "menubar",
    notes: [
      "One stop for Tab. Left and Right go from word to word, also while a menu is open.",
      "Each `.pd-menubar-trigger` has `popovertarget` for its `.pd-menu`, which stands right after it.",
    ],
  },
  command: {
    title: "Command palette",
    about: "Every page and action from the keyboard, with Ctrl K.",
    group: "menu",
    react: "command",
    notes: [
      "A line is a link with `href`, or a button: listen for `pd:select`, its `detail.value` is the `value`. `data-words` are more words it is found by.",
      '`data-hotkey="off"` leaves Ctrl K and Command K alone.',
      "Without the script it opens and its links work, but typing does not narrow the list.",
    ],
  },
  toolbar: {
    title: "Toolbar",
    about: "Tools that count as one stop for Tab. The arrows go between them.",
    group: "action",
    react: "toolbar",
    notes: [
      "`aria-pressed` shows that a tool is on; turning it on and off is yours to write.",
      '`aria-disabled="true"` keeps a tool in reach of the arrows. `disabled` takes it out.',
    ],
  },
  kbd: {
    title: "Kbd",
    about: "A key.",
    group: "show",
    react: "kbd",
    notes: ["Keys pressed together stand in `.pd-kbd-group`."],
  },
  collapsible: {
    title: "Collapsible",
    about: "One part that most people do not need.",
    group: "layout",
    react: "collapsible",
    notes: [
      "It is the browser's own `<details>`, so it works without a script and a search in the page finds what is closed.",
      "`data-indent` on the content sets it under the words.",
    ],
  },
  separator: {
    title: "Separator",
    about: "A line, with a word in it if you like.",
    group: "layout",
    react: "separator",
    notes: [
      '`data-orientation="vertical"` stands in a row. `.pd-separator-label` is a line with a word in it.',
    ],
  },
  "scroll-area": {
    title: "Scroll area",
    about: "The browser's own scrolling with a thin bar.",
    group: "layout",
    react: "scroll-area",
    notes: [
      'Give `.pd-scroll-area` its height. `aria-label` with `role="region"` names the part.',
      "The bar shows under the mouse and while it scrolls. Without the script the browser's own thin bar stands there.",
    ],
  },
  combobox: {
    title: "Combobox",
    about: "A list you can type in, for one or several choices, also from your server.",
    group: "choice",
    react: "combobox",
    notes: [
      "One choice is an `<input>` with a `<datalist>`, several are a `<select multiple>`. Without script the browser's own list stands.",
      "One choice is sent as its text. What is typed and not in the list goes back to the last choice. Your server still has to check it.",
      '`data-filter="none"` shows every `<option>`: for a list from your server, change them on `input`. `aria-busy="true"` says it searches, `data-status` what to say instead.',
      "`data-placeholder` for the chips, `data-empty` for words of your own when nothing is found. `pd:change` fires with the value.",
    ],
  },
  autocomplete: {
    title: "Autocomplete",
    about: "Free text with help. What is typed counts, the list only suggests.",
    group: "choice",
    react: "autocomplete",
    notes: [
      "An `<input>` with a `<datalist>`. Without script the browser's own suggestions stand.",
      "`data-on-click` opens the list as soon as the field is pressed.",
    ],
  },
  calendar: {
    title: "Calendar",
    about: "Days as a grid. Arrows go a day, Page Up and Page Down a month.",
    group: "time",
    react: "calendar",
    notes: [
      "`data-mode`: single, multiple or range. The values live in its own date fields; without script those are what shows.",
      "`data-month` (2027-01) is where it begins, `data-min`, `data-max`, `data-disabled` and `data-disabled-weekdays` (0 is Sunday) say which days can't be chosen.",
      "Weeks begin on Monday. `data-locale` names the days and months in another language.",
    ],
  },
  "date-picker": {
    title: "Date picker",
    about: "One day, or from and to with the usual ranges beside it.",
    group: "time",
    react: "date-picker",
    notes: [
      "Without script it is the browser's own date field, two for a range. With it they keep the values and a button opens the calendar.",
      '`data-range` with two fields. `data-presets="7,30,90"` are the ranges beside the days, empty for none.',
      "`data-placeholder`, `data-locale` and `data-disabled-weekdays` go on the box, `min` and `max` on the fields.",
    ],
  },
  "time-field": {
    title: "Time field",
    about: "Hours and minutes: typed on a computer, a wheel on a phone.",
    group: "time",
    react: "time-field",
    notes: [
      "An input group round the browser's own `<input type=time>`: no script at all.",
      "The browser decides whether it shows 24 hours or AM and PM.",
    ],
  },
  form: {
    title: "Form",
    about: "Checks its fields, goes to the first wrong one and takes errors from a server.",
    group: "form",
    react: "form",
    notes: [
      "The browser checks. The words stand under the field, and `data-value-missing` or `data-pattern-mismatch` on `.pd-error` give each mistake its own.",
      'A server that draws the page again writes `aria-invalid="true"` and the error. Without a reload, `Paradise.errors(form, { name: "text" })` does the same.',
    ],
  },
  "file-item": {
    title: "File item",
    about: "A file with its kind, its size and how far it is.",
    group: "time",
    react: "file-item",
    notes: [
      "`data-kind`: pdf, sheet, image, zip or text picks the colour of the picture, `data-error` marks it wrong.",
      "Set `aria-valuenow` on `.pd-file-bar` as the file goes up; the line and the percentage follow. At 100 the line goes.",
      'The cross takes the line away with `data-pd-dismiss=".pd-file-item"` and fires `pd:dismiss`: tell your server there.',
    ],
  },
  "color-picker": {
    title: "Colour picker",
    about:
      "One colour by swatch, hex digits or an area of hue and saturation that the keys move too.",
    group: "form",
    react: "color-picker",
    notes: [
      "The value lives in `<input type=color>`, which is all that shows without script. `pd:change` fires with #rrggbb.",
      '`data-parts="area brightness hex"` says what the script adds; swatches are buttons with `data-color`.',
    ],
  },
  "copy-button": {
    title: "Copy button",
    about: "Copies text, shows a tick and says so. Says so too when the browser will not.",
    group: "action",
    react: "copy-button",
    notes: [
      '`data-copy="..."` is what goes to the clipboard, or `data-copy-from="#id"` takes what stands there. `data-rest` is how long the tick stays.',
      "The clipboard needs https. Without it, and without script, nothing is copied: keep the text in sight. `pd:copy` and `pd:copy-error` tell how it went.",
    ],
  },
  "theme-switcher": {
    title: "Theme switcher",
    about: "Light, dark, or as the computer has it. The app keeps and paints the choice.",
    group: "choice",
    react: "theme-switcher",
    notes: [
      "Radios, so a form sends the choice and it works without script. `pd:change` fires with the choice and the mode it comes to.",
      "`data-paint` lets the page wear it: the script keeps it in the browser and follows the computer on system.",
    ],
  },
  "user-menu": {
    title: "User menu",
    about: "A face that opens a menu with the name, what can be done and the way out.",
    group: "menu",
    react: "user-menu",
    notes: [
      "A menu with a round button and the name at its head. The lines are menu lines; the last one is the way out.",
      'A sign out that posts a form: `type="submit" form="logout"` on that line.',
    ],
  },
  "save-bar": {
    title: "Save bar",
    about: "Stays at the foot of the page while something is unsaved, and says how saving went.",
    group: "message",
    react: "save-bar",
    notes: [
      "`data-state`: clean, unsaved, saving, saved or failed. Set it from a server, or with `Paradise.saveBar(bar, state, words)`.",
      "`data-watch` inside a form does it by itself: a changed field shows it, reset takes it away, submit says saving.",
      "Outside a form the buttons send `pd:save` and `pd:discard`. Without script a watching bar is always there.",
    ],
  },
  "bottom-bar": {
    title: "Bottom bar",
    about:
      "The places of an app at the foot of a phone, clear of the home line, with numbers waiting.",
    group: "nav",
    react: "bottom-bar",
    notes: [
      '`aria-current="page"` marks the place. The ground glides to it when a router or a link to a `#` changes it.',
      '`data-fixed="false"` places it yourself. Put `.pd-bottom-bar-space` at the end of the page.',
      "The number does not count up or down when it changes.",
    ],
  },
  "filter-bar": {
    title: "Filter bar",
    about:
      "The filters that are on as chips, a menu to add one and a button to take them all away.",
    group: "data",
    react: "filter-bar",
    notes: [
      "Menu lines with `data-filter-name` and `data-filter-value` become chips. `data-name` on the bar is the field new chips send.",
      "`pd:change` lists the filters that are on; `pd:add`, `pd:remove` and `pd:clear` can be stopped.",
      "To filter on the server give the chips a link: `href` on the cross.",
    ],
  },
  "column-chooser": {
    title: "Column chooser",
    about: "Which columns are shown and in what order, by ticking and dragging or with the keys.",
    group: "data",
    react: "column-chooser",
    notes: [
      "`data-for` is the id of a `.pd-table`: its columns are hidden and moved. A heading is found by `data-column`, else by its words.",
      "`pd:change` lists the columns in order. A form gets the shown ones as `name`, in order.",
      "It does not keep the choice after a reload, and the list does not scroll by itself while a line is dragged.",
    ],
  },
  carousel: {
    title: "Carousel",
    about: "Slides that snap into place, by swipe, drag, buttons, numbers or arrow keys.",
    group: "data",
    react: "carousel",
    notes: [
      "A `section.pd-carousel` with an `aria-label`, a `.pd-carousel-viewport` of `.pd-carousel-slide`, and any of `.pd-carousel-prev`, `.pd-carousel-next`, `.pd-carousel-play`, `.pd-carousel-pages` and `.pd-carousel-thumbnails`.",
      '`data-loop` goes from the last on to the first, `data-autoplay="5000"` is milliseconds on each slide, `data-index` is the slide in view and may be set from outside. It sends `pd:change` with the index.',
      "`--pd-slide: 50%` shows two at a time. Without script it still scrolls and snaps, and the buttons are not shown.",
    ],
  },
  gallery: {
    title: "Gallery",
    about: "Pictures and videos in a grid that open large.",
    group: "data",
    react: "gallery",
    notes: [
      "A `div.pd-gallery` with a `ul.pd-gallery-grid` of links `a.pd-gallery-tile`, and a `dialog.pd-lightbox` whose id they name in `data-pd-lightbox`.",
      "`data-size` gives numbered pages of that many, `data-noun` says what they count, `data-page` is the page. Going on in the large view turns the page behind it.",
      "Without script every tile is shown and opens its file. All pictures are in the page, so for thousands send one page from your server.",
    ],
  },
  lightbox: {
    title: "Lightbox",
    about: "One picture or video over the page, with zoom, pan, download and caption.",
    group: "overlay",
    react: "lightbox",
    notes: [
      'A `dialog.pd-dialog.pd-lightbox` with a `ul.pd-lightbox-items`. A button with `data-pd-lightbox="<id>"` and `data-index` opens it; `Paradise.lightbox(id, index)` does too.',
      'An item is a link: `data-type="video"`, `data-poster`, `data-name` for the saved file, and a caption after it. `data-loop` on the dialog goes round.',
      "The script builds the bar and the stage, so there are no parts of your own to put in them as there are in React.",
    ],
  },
  "file-preview": {
    title: "File preview",
    about: "A picture, video, sound, PDF or text shown where it is, and a download for the rest.",
    group: "data",
    react: "file-preview",
    notes: [
      "In PHP and Blade the kind comes from `type`, or from the ending of the name. In plain HTML you write the tag that fits.",
      '`<div data-pd-text="/notes.md">` is fetched by the script, from your own site or one that allows it. Only the first 100000 characters are shown.',
      "How a PDF looks is up to the browser, and some phones show only its first page or nothing.",
    ],
  },
  "image-compare": {
    title: "Image compare",
    about: "Two pictures over each other, with a line to pull between them.",
    group: "data",
    react: "image-compare",
    notes: [
      'A browser `<input type="range">` lies over the pictures, so `name` sends the value with a form. `--pd-at` on the box is the first value.',
      "The arrows go by one, with Shift by ten. It sends `pd:change` with the value.",
      "Without script both pictures are shown, one under the other.",
    ],
  },
  "code-block": {
    title: "Code block",
    about: "Code or a log with line numbers, long lines wrapped or not, and a key that copies it.",
    group: "data",
    react: "code-block",
    notes: [
      'Each line is a `span.pd-code-line` with `.pd-code-number` and `.pd-code-text`. `data-tone="error"`, `warning` or `success` marks it. `pd\\code_block()` and `<x-pd.code-block>` write the lines for you.',
      "`data-wrap` breaks long lines, `--pd-digits` is the width of the numbers, and a `max-height` makes it scroll.",
      "Copy needs a page on https or on your own computer. There is no colouring of syntax.",
    ],
  },
  "diff-view": {
    title: "Diff view",
    about: "How one text became another, by line and by word, in one column or side by side.",
    group: "data",
    react: "diff-view",
    notes: [
      "A `div.pd-diff-view` with a `pre.pd-diff-before` and a `pre.pd-diff-after`. The script compares them in the browser.",
      '`data-view="split"` puts them side by side, `data-context` is how many lines round a change stay in sight. It sends `pd:change` with the view.',
      "Without script both texts are shown whole, one under the other.",
    ],
  },
  "data-table": {
    title: "Data table",
    about: "Rows that sort, can be chosen and come in numbered pages.",
    group: "data",
    react: "data-table",
    notes: [
      "A `div.pd-data-table` round a `pd-table-frame` and an empty `div.pd-pagination`. `data-size` is how many rows a page has, `data-noun` what they are. Without script every row and detail is there.",
      "A `button.pd-sort` in a head sorts in the browser, by `data-sort` on a cell or by what it says. The third press gives the first order back. An `a.pd-sort` with `aria-sort` on its head leaves sorting to your server; then leave `data-size` out and write pages with `pd\\pagination()`.",
      "Checkboxes named like `orders[]` are sent with a form, also those on other pages. The table sends `pd:change` with what is chosen, `pd:sort`, and with `data-rows` a press on a row sends `pd:row`.",
      "All rows are in the page. For many thousands let the server sort and page them. To filter, take rows out or put them in; do not hide them.",
    ],
  },
  "description-list": {
    title: "Description list",
    about: "Facts with their names.",
    group: "data",
    react: "description-list",
    notes: [
      'A `dl.pd-description-list` with a `div` round each `dt` and `dd`. An empty `dd` shows a dash. `data-columns="2"` or `"3"` puts them beside each other where there is room.',
    ],
  },
  stat: {
    title: "Stat",
    about: "One number that matters.",
    group: "data",
    react: "stat",
    notes: [
      "A `section.pd-card.pd-stat`. `data-bad` on `.pd-stat-change` colours a change that is not a good one.",
      'For a figure of more than seven signs put `data-long` and `style="--long: 11"` on `.pd-stat-figure`, as `pd\\stat()` does. Change what `.pd-stat-number` says and the new number comes in.',
    ],
  },
  tag: {
    title: "Tag",
    about: "Something a person put there and can take away.",
    group: "show",
    react: "tag",
    notes: [
      "A `span.pd-tag`, in a `div.pd-tag-list` with the others. `button.pd-tag-remove` takes it away and sends `pd:remove` first, which you may cancel.",
      "With a `name`, `pd\\tag_item()` puts a hidden field in the tag, so a form no longer sends what was taken away.",
    ],
  },
  timeline: {
    title: "Timeline",
    about: "What happened, on one line.",
    group: "data",
    react: "timeline",
    notes: [
      "An `ol.pd-timeline` of `li.pd-timeline-item`. `data-tone` is `primary`, `success`, `warning` or `destructive`. A mark without a picture is a dot.",
    ],
  },
  tree: {
    title: "Tree",
    about: "Folders in folders, with the keys people know from a file manager.",
    group: "nav",
    react: "tree",
    notes: [
      "Nested lists: `ul.pd-tree[role=tree]`, `li[role=treeitem]` and `ul[role=group]`. `aria-expanded` says a folder is open, `aria-selected` which line is chosen. Without script every folder is open.",
      "Up and Down go a line, Right opens, Left closes or goes to the folder, Home, End and a letter jump. A choice sends `pd:change` with `data-value`.",
      "Lines are indented down to the seventh level. A choice is not sent with a form.",
    ],
  },
  chart: {
    title: "Chart",
    about:
      "Bar, line, area, donut and ranking bars in the colours of the theme, each with its numbers for a screen reader.",
    group: "data",
    react: "chart",
    notes: [
      "A `figure.pd-chart` with `data-kind` and its numbers in a table (bar, line, area) or a list (donut). The script draws the SVG from them; without script the numbers show. `rank` needs no script.",
      "`data-height`, `data-stacked`, `data-legend`, `data-suffix` for the axis, and `data-color` on a head such as `var(--chart-3)`. `data-value` on a cell is the number when the cell says it another way.",
      "Change the numbers in the table and it is drawn anew. A `svg.pd-sparkline` is a small line without axes, written as it is.",
    ],
  },
  meter: {
    title: "Meter",
    about: "How full something is.",
    group: "data",
    react: "meter",
    notes: [
      'A `div.pd-meter[role=meter]` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `style="--pd-value: 64"`. `data-tone` is `success`, `warning` or `destructive`.',
      "Set `aria-valuenow` and the script moves the bar. The words beside it are yours to change.",
    ],
  },
  heatmap: {
    title: "Heatmap",
    about:
      "A year of days as squares that grow with what was done. Arrow keys go from day to day, and weeks there is no room for are a page away.",
    group: "play",
    react: "heatmap",
    notes: [
      'A `div.pd-heatmap` with `data-end` and `data-days`, which is `{"2026-11-18": 3}` or numbers counted back from the last day. The script draws it; what is inside until then shows without script.',
      '`data-label`, `data-unit="page|pages"`, `data-weeks`, `data-steps="1,3,6,10"`, `data-week-start` (0 is Sunday) and `data-locale`. With `data-pick` a day sends `pd:pick`.',
      "The words of the line below and the pager are in `Paradise.words`, in English.",
    ],
  },
};
