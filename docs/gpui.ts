import parts from "../gpui/examples/parts.rs?raw";
import basics from "../gpui/examples/support/basics.rs?raw";
import controls from "../gpui/examples/support/controls.rs?raw";
import records from "../gpui/examples/support/records.rs?raw";
import flows from "../gpui/examples/support/flows.rs?raw";
import data from "../gpui/examples/support/data.rs?raw";
import texts from "../gpui/examples/support/texts.rs?raw";
import boards from "../gpui/examples/support/boards.rs?raw";
import loaders from "../gpui/examples/support/loaders.rs?raw";
import { LOADERS } from "./gpui-loaders";
import keys from "../gpui/examples/support/keys.rs?raw";
import { KEYS } from "./gpui-keys";
import dials from "../gpui/examples/support/dials.rs?raw";
import { DIALS } from "./gpui-dials";
import shows from "../gpui/examples/support/shows.rs?raw";
import { SHOWS } from "./gpui-shows";

const code = [
  parts,
  basics,
  controls,
  records,
  boards,
  texts,
  data,
  flows,
  loaders,
  keys,
  dials,
  shows,
].join("\n");

/** The parts of paradise-gpui for the page "GPUI". The Rust of each is the one its picture was drawn from. */
export type GpuiPart = {
  title: string;
  about: string;
  /** How wide and high the picture is, in points. The files are twice as large. */
  size: [number, number];
  /** What is not as on the web, in plain sentences. */
  differs: string[];
  /** The part on the web, when its name differs. */
  web?: string;
};
export const GPUI_PARTS: Record<string, GpuiPart> = {
  button: {
    title: "Button",
    about:
      "Starts something. It goes down a little under the finger or the space bar and comes up again.",
    size: [830, 100],
    differs: [
      "Pressed, it moves down and does not shrink: GPUI cannot scale a control with its text.",
    ],
  },
  "icon-button": {
    title: "Icon button",
    about: "A button with only a picture. It always has a label, which is read aloud.",
    size: [260, 100],
    differs: ["It shows its label in a Tooltip only when you put it into one."],
  },
  "text-input": {
    title: "Text input",
    about: "A line to write in, with a picture in front and a state for what is wrong.",
    size: [376, 150],
    differs: [
      "Tab puts the cursor before the text that is there. In a browser it chooses all of it.",
      "What is in it lives in an Entity<InputState>, not in a value and onChange.",
      "The label is only read aloud. Put your own words over the field to show them.",
    ],
    web: "input",
  },
  checkbox: {
    title: "Checkbox",
    about: "On, off or partly on. Its words can be pressed as well.",
    size: [260, 180],
    differs: [],
  },
  switch: {
    title: "Switch",
    about: "On or off at once, without a button to save.",
    size: [340, 160],
    differs: [],
  },
  "radio-group": {
    title: "Radio group",
    about: "One of a few, all of them in sight.",
    size: [300, 210],
    differs: [],
  },
  select: {
    title: "Select",
    about: "One of many, in a list that opens. Letters jump to a line.",
    size: [400, 250],
    differs: ["It takes one choice. There is no search in the list."],
  },
  card: {
    title: "Card",
    about: "Things that belong together, with a head and a foot.",
    size: [436, 230],
    differs: [],
  },
  badge: { title: "Badge", about: "A state in one or two words.", size: [620, 90], differs: [] },
  alert: {
    title: "Alert",
    about: "Something people should know, in the page and not over it.",
    size: [576, 320],
    differs: [],
  },
  dialog: {
    title: "Dialog",
    about: "Asks for one thing and holds the rest of the window meanwhile. Escape closes it.",
    size: [640, 330],
    differs: [
      "It stays open when you do not close it: on_confirm says with true or false whether Enter closes it.",
      "It fades and moves up a little. The web lets it grow as well.",
    ],
  },
  popover: {
    title: "Popover",
    about: "A small box beside a button, for a few controls.",
    size: [360, 270],
    differs: [],
  },
  menu: {
    title: "Menu",
    about: "What can be done with a thing, with pictures, keys and lines that can be ticked.",
    size: [320, 330],
    differs: [
      "No menus inside menus, and none on the right button.",
      "The keys are only shown. Bind them in GPUI yourself.",
    ],
    web: "dropdown-menu",
  },
  tooltip: {
    title: "Tooltip",
    about: "The name of a button that has only a picture.",
    size: [230, 130],
    differs: [],
  },
  tabs: {
    title: "Tabs",
    about: "Several sides of one thing. The mark under the chosen one glides over.",
    size: [460, 150],
    differs: ["It draws only the bar. What stands under it is yours."],
  },
  list: {
    title: "List",
    about: "Lines to choose from, in numbered pages. Here they are 100,000 customers.",
    size: [756, 460],
    differs: [
      "The page is yours, as with a table: put a `Pagination` under the list and give it the lines of one page.",
      "All lines are of the same height.",
      "Several at once cannot be chosen.",
    ],
  },
  table: {
    title: "Table",
    about: "Rows and columns that can be sorted, in numbered pages. Here they are 100,000 orders.",
    size: [756, 636],
    differs: [
      "Sorting and the page are yours: it tells you which head or which number was pressed.",
      "The rows of a page scroll in the table when they do not fit. On the web the whole page does.",
      "At the top of a card it needs `.top()`, because GPUI does not cut at round corners.",
      "Columns cannot be moved, widened or hidden, and there are no ticks in front of the rows.",
    ],
    web: "data-table",
  },
  pagination: {
    title: "Pagination",
    about:
      "Numbered pages for a list, with the way back and on. A table takes it with `.pages()` and puts it under its rows.",
    size: [728, 92],
    differs: [
      "The arrow keys, Home and End go along the pages. On the web only Tab does.",
      "An arrow that is off cannot be reached with Tab. The keys stay on it when it goes off under them.",
    ],
  },
  progress: {
    title: "Progress",
    about: "How far something is, or only that it goes on.",
    size: [416, 220],
    differs: [],
  },
  spinner: { title: "Spinner", about: "Something takes a moment.", size: [230, 80], differs: [] },
  toast: {
    title: "Toast",
    about: "Says that something happened, and goes by itself. The pointer on it holds it.",
    size: [460, 200],
    differs: [
      "It is closed with its button. It cannot be swiped away.",
      "At most four stand on one another.",
    ],
  },
  sidebar: {
    title: "Sidebar",
    about: "The menu of an app. It folds to its pictures.",
    size: [300, 386],
    differs: ["The ground of the chosen line does not glide to the next one."],
  },
  "title-bar": {
    title: "Title bar",
    about:
      "The bar of the window in the style of the app. It moves the window and has its buttons.",
    size: [560, 150],
    differs: [
      "The web has none. On a Mac the system keeps its own three buttons and they stand on this bar.",
      "Tried in a window on Linux only.",
    ],
  },
  accordion: {
    title: "Accordion",
    about: "Parts of a page that open and close under their names.",
    size: [476, 300],
    differs: [
      "You keep which ones are open, in `open` and `on_change`.",
      "The arrow keys do not go from one name to the next. Tab does.",
    ],
  },
  avatar: {
    title: "Avatar",
    about:
      "A face, or the first letters of a name in a colour that stays with it. Several stand over each other.",
    size: [340, 190],
    differs: [
      "`status(true)` is online and `status(false)` is away.",
      "A picture that cannot be read leaves the round empty. On the web the letters come instead.",
    ],
  },
  breadcrumb: {
    title: "Breadcrumb",
    about: "Where this page is.",
    size: [360, 80],
    differs: ["A narrow window does not hide the pages in the middle. They are cut short."],
  },
  empty: {
    title: "Empty",
    about:
      "Nothing here yet: why, and what to do about it. It comes with the drawings from the yard.",
    size: [476, 380],
    differs: [],
  },
  field: {
    title: "Field",
    about:
      "One question of a form, with its words, help and what is wrong. `FieldSet` and `FieldGroup` put several together.",
    size: [396, 290],
    differs: [
      "The words and the control are not tied for a screen reader by themselves: give the control its `label` too.",
      "Errors do not show by themselves. Say them with `error`, and mark the control `invalid`.",
    ],
  },
  skeleton: {
    title: "Skeleton",
    about: "Holds the place of what is loading, and breathes.",
    size: [376, 110],
    differs: [],
  },
  separator: {
    title: "Separator",
    about: "A line between two things.",
    size: [376, 200],
    differs: [],
  },
  kbd: {
    title: "Kbd",
    about: "A key of the keyboard.",
    size: [380, 80],
    differs: ["`Kbd::keys` is what `KbdGroup` is on the web."],
  },
  link: {
    title: "Link",
    about: "A link in text.",
    size: [420, 80],
    differs: [
      "`href` opens the browser of the system. Your own pages go through `on_click`.",
      "A link cannot wrap in the middle of a line of text.",
    ],
  },
  tag: {
    title: "Tag",
    about: "Something a person put there and can take away.",
    size: [416, 100],
    differs: ["The tags behind a removed one jump to its place. On the web they glide."],
  },
  stat: {
    title: "Stat",
    about: "One number that matters.",
    size: [536, 200],
    differs: [
      "The number does not roll over when it changes.",
      "The value is words: format it yourself.",
    ],
  },
  "description-list": {
    title: "Description list",
    about: "Facts with their names.",
    size: [476, 300],
    differs: ["Columns stay columns in a narrow window."],
  },
  collapsible: {
    title: "Collapsible",
    about: "More under a line, shown when asked for.",
    size: [376, 150],
    differs: [],
  },
  toggle: {
    title: "Toggle",
    about: "On or off, such as bold in an editor.",
    size: [420, 90],
    differs: [],
  },
  "toggle-group": {
    title: "Toggle group",
    about: "Toggles in a row, one or several on.",
    size: [360, 100],
    differs: [
      "The mark does not glide from one to the next.",
      "Tab goes from one to the next, not the arrow keys.",
    ],
  },
  "button-group": {
    title: "Button group",
    about: "Buttons that belong together.",
    size: [440, 95],
    differs: [
      "The group stands still: its buttons do not go down under the hand, they only darken.",
    ],
  },
  "segmented-control": {
    title: "Segmented control",
    about: "One of a few short choices, all in sight.",
    size: [340, 95],
    differs: [],
  },
  "input-group": {
    title: "Input group",
    about: "A field with a picture, a unit or a button inside its line.",
    size: [376, 145],
    differs: [],
  },
  "number-field": {
    title: "Number field",
    about: "A number with steps.",
    size: [276, 95],
    differs: [
      "What stands in it is text in an `InputState`. Read the number with `NumberField::read`.",
      "It cannot be dragged to change the number, and it writes no thousands separators.",
    ],
  },
  slider: {
    title: "Slider",
    about: "A value picked along a track, or two for a range.",
    size: [376, 190],
    differs: [
      "The thumbs do not grow under the hand.",
      "It goes across only, not from bottom to top.",
    ],
  },
  textarea: {
    title: "Textarea",
    about: "Several lines to type in. It grows with what is typed.",
    size: [416, 150],
    differs: ["It cannot be dragged larger. `auto_grow` says how far it grows by itself."],
  },
  "alert-dialog": {
    title: "Alert dialog",
    about: "Asks before something that cannot be undone.",
    size: [640, 320],
    differs: ["A press beside it does nothing at all. On the web the box moves a little."],
  },
  drawer: {
    title: "Drawer",
    about: "A panel from the side or from below.",
    size: [760, 360],
    differs: [
      "It cannot be swiped away.",
      "It is one part with `.text()` and `.footer()`, not a part for each place in it.",
    ],
  },
  "context-menu": {
    title: "Context menu",
    about: "The menu of the right mouse button.",
    size: [420, 260],
    differs: [
      "No menus inside menus, and no long press on a touch screen. Shift+F10 opens it from the keys.",
    ],
  },
  toolbar: {
    title: "Toolbar",
    about: "Tools in a row.",
    size: [400, 100],
    differs: [
      "Tab stops at each tool, and the arrow keys go along them too. On the web the row is one stop.",
    ],
  },
  "scroll-area": {
    title: "Scroll area",
    about: "A thin bar for what is higher than its room.",
    size: [316, 256],
    differs: ["It scrolls up and down only."],
  },
  menubar: {
    title: "Menubar",
    about: "File, Edit, View.",
    size: [360, 190],
    differs: ["The pointer going to the next word does not open its menu. Press it."],
  },
  "navigation-menu": {
    title: "Navigation menu",
    about: "The first row of an app, with panels of links.",
    size: [620, 210],
    differs: [
      "Panels open on a press, not under the pointer, and do not slide from one to the next.",
    ],
  },
  command: {
    title: "Command",
    about: "Every page and action from the keyboard.",
    size: [700, 440],
    differs: ["Ctrl K is yours to bind: call `Command::open` there."],
  },
  combobox: {
    title: "Combobox",
    about: "A list you can type in, with one choice or several.",
    size: [416, 300],
    differs: [
      "Choices have no groups.",
      "Search on a server by watching the InputState and giving new choices, with `loading` meanwhile.",
    ],
  },
  autocomplete: {
    title: "Autocomplete",
    about: "Free text with help from a list.",
    size: [376, 250],
    differs: [],
  },
  calendar: {
    title: "Calendar",
    about: "Days as a grid.",
    size: [340, 390],
    differs: [
      "One month at a time, and it does not slide in.",
      "`Date` is a plain day without a time zone. Today is the day in UTC unless you say `today`.",
    ],
  },
  "date-picker": {
    title: "Date picker",
    about: "A day or a range from a calendar under the field.",
    size: [620, 420],
    differs: ["The dates are written in English, as 4 Jan 2027."],
  },
  "time-field": {
    title: "Time field",
    about: "Hours and minutes.",
    size: [220, 95],
    differs: [
      "It is typed text, checked when read. The web uses the field of the browser with its wheel.",
    ],
  },
  form: {
    title: "Form",
    about: "Fields under each other, sent with Enter.",
    size: [396, 220],
    differs: [
      "It does not check the fields or move to the first wrong one. Your app says each `error`.",
    ],
  },
  "otp-field": {
    title: "OTP field",
    about: "The code from a message, one box for each figure or letter. It can be pasted whole.",
    size: [420, 130],
    differs: ["There is no blinking cursor in the box that is next."],
  },
  "file-item": {
    title: "File item",
    about: "A file with its kind, its size and how far it is on its way.",
    size: [476, 240],
    differs: ["The name is pressed to open it. There are no links."],
  },
  "file-upload": {
    title: "File upload",
    about: "Drop files on it, or press it to choose them. It hands you their paths.",
    size: [476, 210],
    differs: ["It takes files by the end of their names, not by a media type."],
  },
  "color-picker": {
    title: "Color picker",
    about: "One colour: hue and saturation, brightness, the field and swatches.",
    size: [344, 410],
    differs: [
      "The area has its own brightness slider under it, and no label above the whole picker.",
    ],
  },
  "preview-card": {
    title: "Preview card",
    about: "What is behind a link, for those who rest the pointer on it.",
    size: [460, 180],
    differs: ["The link takes words only."],
  },
  timeline: {
    title: "Timeline",
    about: "What happened, on one line.",
    size: [396, 260],
    differs: [],
  },
  tree: {
    title: "Tree",
    about: "Things in things, such as folders, with the arrow keys and jumping by letter.",
    size: [356, 250],
    differs: [
      "What is under a closed line is gone at once, without folding away.",
      "You keep what is open.",
    ],
  },
  meter: {
    title: "Meter",
    about: "How full something is: a rack, a tank.",
    size: [396, 190],
    differs: [],
  },
  heatmap: {
    title: "Heatmap",
    about: "A year of days. The more was done on a day, the larger and darker its square.",
    size: [1016, 260],
    differs: ["It shows as many weeks as there is room for, with buttons for the rest."],
  },
  "copy-button": {
    title: "Copy button",
    about: "Copies a text and shows a tick for a moment.",
    size: [300, 95],
    differs: [],
  },
  "theme-switcher": {
    title: "Theme switcher",
    about: "Light, dark, or as the computer has it.",
    size: [360, 150],
    differs: [],
  },
  "user-menu": {
    title: "User menu",
    about: "Who is signed in, what can be done and the way out.",
    size: [300, 320],
    differs: ["The name and address in the menu are one heading of two lines."],
  },
  "save-bar": {
    title: "Save bar",
    about:
      "Stands at the foot of the page while there is something to save, and says how saving went.",
    size: [536, 120],
    differs: ["Put it where the foot of your page is. It does not stick there by itself."],
  },
  "bottom-bar": {
    title: "Bottom bar",
    about: "The places of an app at the foot of a narrow window.",
    size: [416, 130],
    differs: ["Put it at the end of a column. It is not fixed to the window."],
  },
  "sortable-list": {
    title: "Sortable list",
    about:
      "Lines that are put in order, by hand or with the keys, in numbered pages if there are many.",
    size: [416, 270],
    differs: ["The other lines take their new places at once, without gliding."],
  },
  "column-chooser": {
    title: "Column chooser",
    about: "Which columns a table shows, and in what order.",
    size: [336, 300],
    differs: [],
  },
  kanban: {
    title: "Kanban",
    about:
      "Columns of cards that move within a column and between columns. A full column refuses another one.",
    size: [716, 420],
    differs: [
      "You are given the ids of the cards in each column, not the cards.",
      "The other cards take their new places at once, without gliding.",
    ],
  },
  bento: {
    title: "Bento",
    about:
      "Tiles of different sizes in a grid that follows its room, and can be put in another order.",
    size: [856, 420],
    differs: ["The other tiles take their new places at once, without gliding."],
  },
  resizable: {
    title: "Resizable",
    about: "Panels whose borders can be pulled, with the mouse or the arrow keys.",
    size: [536, 256],
    differs: ["The panels of one group are given as a list, each with its size in per cent."],
  },
  "filter-bar": {
    title: "Filter bar",
    about:
      "What narrows a list, in one line: the filters that are on, what can still be added and a way to take all away.",
    size: [536, 110],
    differs: ["The chips go at once, and the others do not glide into their places."],
  },
  "code-block": {
    title: "Code block",
    about: "Code or a log, line by line, with wrap and copy.",
    size: [616, 220],
    differs: [
      "The line numbers scroll along with long lines.",
      "The text cannot be selected. The copy button takes all of it.",
    ],
  },
  "diff-view": {
    title: "Diff view",
    about:
      "How one text became another, in one column or side by side, with the unchanged lines folded away.",
    size: [696, 340],
    differs: ["The text cannot be selected."],
  },
  "image-compare": {
    title: "Image compare",
    about:
      "Two pictures of the same size, one over the other, and a line between them that is moved.",
    size: [536, 326],
    differs: ["The pictures do not follow the round corners where the line cuts them."],
  },
  "chat-bubble": {
    title: "Chat bubble",
    about: "One message, and the dots while someone is writing.",
    size: [476, 356],
    differs: [],
  },
  chart: {
    title: "Chart",
    about:
      "Bars, lines and areas, a ring of parts, bars in order of size and a small line beside a number.",
    size: [760, 800],
    differs: [
      "Nothing grows or draws itself in when it appears.",
      "A screen reader gets the numbers as one label, not as a table.",
    ],
  },
  "data-table": {
    title: "Data table",
    about: "Rows that sort, can be chosen, opened and come in numbered pages.",
    size: [736, 420],
    differs: [
      "You give the number of rows and what stands in each cell. What is chosen is given as places in your data.",
      "The rows do not glide to their new places when you sort. It does not scroll by itself: put it in a box that does.",
    ],
  },
  "chat-composer": {
    title: "Chat composer",
    about:
      "A box for a message with files added to it. Enter sends and Shift with Enter starts a line.",
    size: [476, 170],
    differs: [
      "on_send answers true or false at once. The web can also wait for a promise.",
      "Files come from the system's file window or are dropped on the box. A pasted file is not taken.",
    ],
  },
  comment: {
    title: "Comment",
    about: "A remark under a piece of work, with its replies inside it.",
    size: [516, 230],
    differs: [],
  },
  reactions: {
    title: "Reactions",
    about:
      "What people think of something, in short: a key for each reaction with its count, and one to add another.",
    size: [360, 250],
    differs: [],
  },
  "notification-list": {
    title: "Notification list",
    about: "What happened, newest first, by day. A press opens a line and marks it read.",
    size: [496, 400],
    differs: [],
  },
  "upload-dock": {
    title: "Upload dock",
    about:
      "Uploads and other jobs that run on while someone does something else. It folds down to one line.",
    size: [440, 300],
    differs: ["You place it. It does not fix itself to a corner of the window."],
  },
  "month-calendar": {
    title: "Month calendar",
    about: "A month with what happens in it, worked with the mouse or the keys.",
    size: [756, 640],
    differs: [],
  },
  gantt: {
    title: "Gantt",
    about:
      "Tasks over days. A bar is moved by dragging it or with the keys, while the names stay put.",
    size: [776, 250],
    differs: ["A bar is carried by its middle, and Escape does not take a drag back."],
  },
  "editable-table": {
    title: "Editable table",
    about:
      "A table to work in: a cell is changed where it stands, and rows are put in order by their grip.",
    size: [616, 380],
    differs: [
      "The table does not scroll sideways, so the head and the first column have nothing to stay put against.",
    ],
  },
  carousel: {
    title: "Carousel",
    about: "Slides side by side, moved by dragging, by the buttons or by the arrow keys.",
    size: [576, 270],
    differs: [],
  },
  gallery: {
    title: "Gallery",
    about: "Pictures in a grid that open large, in numbered pages when there are many.",
    size: [656, 420],
    differs: ["Pictures only, no video."],
  },
  lightbox: {
    title: "Lightbox",
    about: "One picture at a time over the window, zoomed with the wheel or a double press.",
    size: [760, 520],
    differs: [
      "Pictures only, no video.",
      "Two fingers do not pinch.",
      "Saving is your own callback, as there is no download.",
    ],
  },
  "file-preview": {
    title: "File preview",
    about: "Shows a file where it is, and offers it when it cannot be shown.",
    size: [496, 356],
    differs: [
      "A picture or a text is shown. GPUI has no reader of PDF and no video or sound player, so those are offered as files.",
    ],
  },
  ...LOADERS,
  ...KEYS,
  ...DIALS,
  ...SHOWS,
};
/** The lines between the two marks of a part. */
export const gpuiCode = (id: string) =>
  (code.split(`// part: ${id}\n`)[1]?.split("\n// end\n")[0] ?? "").trim();
/** Drawn by GPUI itself, without a screen: `cargo run --example parts`. `gpui/tools/pictures.sh` puts them there. */
export const gpuiPicture = (id: string, style: string, mode: string) =>
  `gpui/${id}-${style}-${mode}.webp`;
