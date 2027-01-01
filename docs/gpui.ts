import code from "../gpui/examples/parts.rs?raw";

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
};
/** The lines between the two marks of a part. */
export const gpuiCode = (id: string) =>
  (code.split(`// part: ${id}\n`)[1]?.split("\n// end\n")[0] ?? "").trim();
/** Drawn by GPUI itself, without a screen: `cargo run --example parts`. `gpui/tools/pictures.sh` puts them there. */
export const gpuiPicture = (id: string, style: string, mode: string) =>
  `gpui/${id}-${style}-${mode}.webp`;
