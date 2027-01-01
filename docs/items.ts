import { LOADING_NAMES, type LoadingName } from "../loading/names.ts";
import { LOADERS } from "./loaders.ts";
import { SHOWPIECES } from "./showpieces.ts";
/**
 * What the showcase and the registry say about each item. `props` are ours; the rest of a part goes through to Base UI,
 * whose page is in `base`.
 */
export const GROUPS = {
  start: "Theme",
  action: "Buttons and links",
  form: "Fields",
  choice: "Choices",
  time: "Dates and files",
  overlay: "Over the page",
  menu: "Menus",
  nav: "Finding the way",
  data: "Data",
  loading: "Loading",
  message: "Messages",
  show: "Pieces",
  layout: "Layout",
  feel: "Controls you feel",
  lobby: "Lobby art",
  play: "Showpieces",
  blocks: "Screens",
  code: "Code",
} as const;
/** Loaders and loading screens stand on their own page as well: app/pages/loading.tsx. */
export type GroupId = keyof typeof GROUPS;
export type Prop = readonly [name: string, type: string, standard: string, note: string];
export type ItemDoc = {
  title: string;
  about: string;
  group: GroupId;
  base?: string;
  props?: readonly Prop[];
};
const item = (
  group: GroupId,
  title: string,
  about: string,
  props?: readonly Prop[],
  base?: string,
): ItemDoc => ({
  title,
  about,
  group,
  props,
  base,
});
const size = (list: string, standard = "default"): Prop => [
  "size",
  list,
  standard,
  "Height, from the density",
];

const LOADER_PROPS: readonly Prop[] = [
  ["value", "number | null", "", "0 to 100. Without it nobody knows how long it takes"],
  [
    "size",
    "sm | default | lg | xl",
    "default",
    "18, 32, 56 and 96 pixels. Another one with className",
  ],
  [
    "tone",
    "text | theme",
    "text",
    "The colour of the words around it, or the colours of the theme",
  ],
  ["speed", "number", "1", "2 is twice as fast"],
  ["label", "string", "Loading", "What a screen reader says"],
];

const OWN: Record<NonNullable<LoadingName["own"]>, Prop> = {
  outline: ["outline", "string", "a nut", "Your logo as path data, in a square of 160 about 0, 0"],
  picture: ["picture", "ReactNode", "", "At most 160 pixels high"],
  steps: ["steps", "[string, string, string]", "", "What is done on the way"],
};
const screenProps = (s: LoadingName): Prop[] => [
  ...(s.logo ? [["logo", "ReactNode", "", "It takes the height of its place"] satisfies Prop] : []),
  ...(s.own ? [OWN[s.own]] : []),
  ...(s.name ? [["name", "string", "", "What the app is called"] satisfies Prop] : []),
  ["label", "string", s.label ?? "Loading", "What is being done"],
  ...(s.value ? [["value", "number", "", "How far it is, 0 to 100"] satisfies Prop] : []),
  ["done", "boolean", "", "The app is ready: it fades into it"],
];
export const ITEMS: Record<string, ItemDoc> = {
  // Theme and code
  core: item(
    "start",
    "Core",
    "The values and class names every component reads. It takes your own colours and leaves them as they are.",
  ),
  foundations: item(
    "start",
    "Foundations",
    "Fonts, colour rows, sizes and text roles in one go. The usual start for a project with a look of its own.",
  ),
  colours: item(
    "start",
    "Colour rows",
    "Red, orange, yellow, teal and navy from 50 to 950, as bg-pd-red-600. Tailwind's own colours stay.",
  ),
  sizes: item(
    "start",
    "Sizes and text roles",
    "Text steps, room and widths, and a class for each kind of text: type-title, type-body.",
  ),
  fonts: item(
    "start",
    "Fonts",
    "Archivo, Plus Jakarta Sans, Geist Mono and Newsreader from npm, so your own server sends them, with their licence.",
  ),
  "font-heading": item("start", "Archivo", "For titles. SIL Open Font License."),
  "font-serif": item("start", "Newsreader", "For stories and quotes. SIL Open Font License."),
  font: item(
    "start",
    "Plus Jakarta Sans",
    "For everything people read and press, from npm, so no page asks another server for it. SIL Open Font License.",
  ),
  "font-mono": item("start", "Geist Mono", "For code and part numbers. SIL Open Font License."),
  "font-geist": item(
    "start",
    "Geist",
    "Plain and narrow, good with Steel. It takes the place of the usual letters. SIL Open Font License.",
  ),
  "font-bricolage": item(
    "start",
    "Bricolage Grotesque",
    "Headings with character, good with Pop. SIL Open Font License.",
  ),
  dnd: item(
    "code",
    "Drag and drop",
    "Rearranging by mouse, finger and keys, with what happens read out. The sortable list, the board, the tiles and the editable table stand on it. No other library.",
    [
      [
        "useSort",
        "({ lanes, onMove, name }) => sort",
        "",
        "Props for the box, lists, things and grips",
      ],
      [
        "moveIn",
        "(lanes, id, place) => lanes",
        "",
        "One thing to another place; nothing lost or doubled",
      ],
      ["Grip", "", "", "The handle that a finger drags and the keys pick up"],
    ],
  ),
  motion: item(
    "code",
    "Motion",
    "The movements CSS cannot do alone: a mark that glides, a box that follows what is in it, things that come and go.",
    [
      [
        "Glide to",
        "string",
        "",
        "A selector. The mark goes to the one line in the box that fits it",
      ],
      ["Room", "", "", "Last child of a box: its height glides when what is in it changes"],
      [
        "Turn on, way",
        '"up" | "side" | "pop" | "fade"',
        "up",
        "Something that changes in its place",
      ],
      ["Presence", "", "", "Keeps what is taken away until it has gone"],
      ["useOrder", "(on) => ref", "", "Rows glide to their new place when on changes"],
    ],
  ),
  "use-work": item(
    "code",
    "useWork",
    "Work behind a button: busy, done or failed, and back to the words after a moment.",
    [["work", "() => Promise", "", "Gives { state, run } for a Button"]],
  ),
  "theme-switch": item(
    "start",
    "Theme switch",
    "All styles, accents and densities behind attributes, with a provider that remembers the choice.",
    [
      ["first", "Partial<Look>", "lobby, red, light", "The look before someone chooses"],
      ["remember", "string | null", "paradise-look", "Name in localStorage. null keeps nothing"],
    ],
  ),
  glyphs: item(
    "code",
    "Paradise icons",
    "Our own icons: flange, elbow, valve, gasket, forklift, mill certificate and the rest.",
  ),
  "use-media": item("code", "useMedia", "Whether the page fits a media query."),
  "app-shell": item(
    "blocks",
    "App shell",
    "Sidebar, top bar, search for commands, news and the menu of a person. The screens stand in it.",
    [
      ["page", "string", "", "Which line of the sidebar is lit"],
      ["crumbs", "{ label, href? }[]", "[]", "The way to this page"],
      ["logo", "ReactNode", "", "Your logo, 32 pixels high"],
      ["name", "string", "", "The name beside it"],
    ],
  ),
  // Buttons and links
  button: item(
    "action",
    "Button",
    "One default button on a screen. The others step back.",
    [
      [
        "variant",
        "default | secondary | outline | ghost | destructive | link",
        "default",
        "How loud it is",
      ],
      size("sm | default | lg | icon-sm | icon | icon-lg"),
      ["state", "idle | loading | done | error", "idle", "Keeps its width. useWork gives it"],
      ["stateLabel", "string", "", "What a screen reader hears"],
      [
        "loading",
        "boolean",
        "false",
        "A spinner in the same width. It keeps the focus and says it is busy",
      ],
    ],
    "button",
  ),
  "icon-button": item("action", "Icon button", "A button that is only a picture.", [
    ["label", "string", "", "What a screen reader says"],
    ["size", "icon-sm | icon | icon-lg", "icon", ""],
    ["variant", "as Button", "ghost", ""],
  ]),
  "button-group": item(
    "action",
    "Button group",
    "Buttons that belong together, with one line between them.",
    [["orientation", "horizontal | vertical", "horizontal", ""]],
  ),
  link: item("action", "Link", "A link in text. Give it the link of your router with render.", [
    ["external", "boolean", "false", "Opens a new tab, with a mark that says so"],
    ["quiet", "boolean", "false", "The colour of the text, a line when the mouse is on it"],
  ]),
  toggle: item("action", "Toggle", "On or off, such as bold.", [size("sm | default")], "toggle"),
  "toggle-group": item(
    "action",
    "Toggle group",
    "Toggles in a row, one or several on.",
    [["multiple", "boolean", "false", "Lets more than one be on"]],
    "toggle-group",
  ),
  toolbar: item(
    "action",
    "Toolbar",
    "Tools that count as one stop for Tab. The arrows go between them.",
    [],
    "toolbar",
  ),
  // Fields
  field: item(
    "form",
    "Field",
    "Label, control, help and error, tied together for a screen reader.",
    [
      ["optional", "boolean", "false", "On FieldLabel: adds (optional)"],
      ["reserve", "boolean", "false", "On FieldError: keeps its line free, so nothing jumps"],
      ["match", "ValidityState key | boolean", "", "On FieldError: which mistake it speaks of"],
    ],
    "field",
  ),
  form: item(
    "form",
    "Form",
    "Checks its fields, goes to the first wrong one and takes errors from a server.",
    [["errors", "Record<string, string>", "", "Errors by name of the field, from your server"]],
    "form",
  ),
  input: item("form", "Input", "One line of text.", [], "input"),
  textarea: item("form", "Textarea", "Several lines. It grows with what is typed.", [], "field"),
  "input-group": item(
    "form",
    "Input group",
    "A field with an icon, a unit or a button inside its line.",
  ),
  "number-field": item(
    "form",
    "Number field",
    "A number with steps. Arrows go by one, with Shift by ten.",
    [["unit", "string", "", "Stands behind the number"]],
    "number-field",
  ),
  "otp-field": item(
    "form",
    "OTP field",
    "The code from a message. It can be pasted whole.",
    [
      ["length", "number", "6", ""],
      ["split", "number", "", "A dash after so many"],
    ],
    "otp-field",
  ),
  slider: item(
    "form",
    "Slider",
    "One thumb, or two when the value is a pair.",
    [
      ["label", "string", "", "Above it, or only read aloud"],
      ["showValue", "boolean", "true", ""],
      ["thumbLabels", "[string, string]", "Least, Most", "Names of the two thumbs"],
    ],
    "slider",
  ),
  // Choices
  checkbox: item(
    "choice",
    "Checkbox",
    "Any number of a list, or one yes. A group can have a parent that is half chosen.",
    [["indeterminate", "boolean", "false", "Some of the lines under it are chosen"]],
    "checkbox",
  ),
  "radio-group": item(
    "choice",
    "Radio group",
    "One of a few, all in sight. RadioCard has room for a line of explanation.",
    [
      ["title", "string", "", "On RadioCard"],
      ["icon", "ReactNode", "", "On RadioCard"],
    ],
    "radio-group",
  ),
  switch: item("choice", "Switch", "On or off at once, without a save button.", [], "switch"),
  "segmented-control": item(
    "choice",
    "Segmented control",
    "One of two to five short words. A mark slides to it.",
    [
      ["options", "{ value, label, icon?, iconOnly? }[]", "", ""],
      ["value", "string", "", ""],
      ["onValueChange", "(value) => void", "", ""],
      ["label", "string", "", "Read aloud"],
      size("sm | default"),
    ],
  ),
  select: item(
    "choice",
    "Select",
    "One of a list that is known. SelectField is the usual case in one line.",
    [
      ["options", "{ value, label, note?, disabled? }[]", "", "On SelectField"],
      ["placeholder", "string", "", ""],
      size("sm | default"),
    ],
    "select",
  ),
  combobox: item(
    "choice",
    "Combobox",
    "A long list you can type in: one, several as chips, or from a server.",
    [
      ["multiple", "boolean", "false", "Several, shown by ComboboxChips"],
      ["filter", "function | null", "contains", "null when a server filters"],
      ["loading", "boolean", "false", "On ComboboxContent"],
      ["status", "ReactNode", "", "On ComboboxContent: a line above the list"],
      ["empty", "ReactNode", "Nothing found", "On ComboboxContent"],
    ],
    "combobox",
  ),
  autocomplete: item(
    "choice",
    "Autocomplete",
    "Free text with help. What is typed counts, the list only suggests.",
    [],
    "autocomplete",
  ),
  // Dates and files
  calendar: item(
    "time",
    "Calendar",
    "Days as a grid. Arrows go a day, Page Up and Page Down a month.",
    [
      ["mode", "single | multiple | range", "", ""],
      ["disabled", "Matcher | Matcher[]", "", "Days nobody can choose"],
    ],
  ),
  "date-picker": item(
    "time",
    "Date picker",
    "One day, or from and to with the usual ranges beside it.",
    [
      ["value", "Date | DateRange", "", ""],
      ["onValueChange", "(value) => void", "", ""],
      ["presets", "{ label, range }[]", "7, 30, 90 days", "On DateRangePicker"],
      ["disabledDays", "Matcher", "", "On DatePicker"],
      ["invalid", "boolean", "false", ""],
    ],
  ),
  "time-field": item(
    "time",
    "Time field",
    "Hours and minutes: typed on a computer, a wheel on a phone.",
    [["zone", "string", "", "Stands behind it"]],
  ),
  "file-upload": item(
    "time",
    "File upload",
    "Drop files on it or press it. It says which files it refused and why.",
    [
      ["onFiles", "(files: File[]) => void", "", ""],
      ["onRefused", "(refused) => void", "", ""],
      ["accept", "string", "", "As on an input: .pdf, image/*"],
      ["maxSize", "number", "", "Bytes"],
      ["multiple", "boolean", "true", ""],
    ],
  ),
  "file-item": item("time", "File item", "A file with its kind, its size and how far it is.", [
    ["name", "string", "", "The ending picks the icon"],
    ["size", "number", "", "Bytes"],
    ["progress", "number", "", "Below 100 shows a line"],
    ["error", "string", "", ""],
    ["onRemove", "() => void", "", ""],
    ["href", "string", "", "Makes the name a download"],
  ]),
  // Over the page
  dialog: item(
    "overlay",
    "Dialog",
    "A short task that needs an answer now. On a phone it stays clear of the edges.",
    [
      size("sm | default | lg | xl"),
      ["showClose", "boolean", "true", ""],
      ["DialogStep", "{ at: number }", "", "Steps in one dialog. The box follows their height"],
    ],
    "dialog",
  ),
  "alert-dialog": item(
    "overlay",
    "Alert dialog",
    "Asks before something that cannot be undone. A click beside it does not close it.",
    [
      ["title", "string", "", ""],
      ["action", "string", "", "Say what happens: Delete order"],
      ["onAction", "() => void", "", ""],
      ["danger", "boolean", "false", ""],
    ],
    "alert-dialog",
  ),
  drawer: item(
    "overlay",
    "Drawer",
    "A panel from the side, or from below on a phone. It can be swiped away.",
    [["side", "right | left | bottom", "right", ""]],
    "drawer",
  ),
  popover: item(
    "overlay",
    "Popover",
    "A little more beside a button.",
    [["side", "top | right | bottom | left", "bottom", ""]],
    "popover",
  ),
  tooltip: item(
    "overlay",
    "Tooltip",
    "Names a control. A phone has none, so it is never the only place.",
    [
      ["label", "ReactNode", "", ""],
      ["keys", "string", "", "The keys that do the same"],
      ["delay", "number", "350", "Milliseconds"],
    ],
    "tooltip",
  ),
  "preview-card": item(
    "overlay",
    "Preview card",
    "What is behind a link, for those who rest the mouse on it.",
    [],
    "preview-card",
  ),
  // Menus
  menu: item(
    "menu",
    "Menu",
    "Actions behind a button, with groups, choices and a menu in a menu.",
    [
      ["icon", "ReactNode", "", "On a line"],
      ["keys", "string", "", "The keys that do the same"],
      ["danger", "boolean", "false", ""],
      [
        "neighbours",
        "string",
        "",
        "On MenuContent. Menus with the same name slide over from each other",
      ],
    ],
    "menu",
  ),
  "context-menu": item(
    "menu",
    "Context menu",
    "The menu of the right mouse button, or of a long press.",
    [],
    "context-menu",
  ),
  menubar: item("menu", "Menubar", "File, Edit, View.", [], "menubar"),
  command: item(
    "menu",
    "Command palette",
    "Every page and action from the keyboard, with Ctrl K.",
    [
      ["groups", "{ label, items }[]", "", "items: label, icon, keys, words, run"],
      ["open, onOpenChange", "", "", ""],
      ["hotkey", "boolean", "true", "Listens to Ctrl K and Command K"],
    ],
  ),
  // Finding the way
  tabs: item(
    "nav",
    "Tabs",
    "Parts of one thing. Each style has its own tabs.",
    [["TabPanels", "", "", "Round the panels, when what is under them should follow their height"]],
    "tabs",
  ),
  breadcrumb: item("nav", "Breadcrumb", "Where this page is. A phone shows the last two.", [
    ["items", "{ label, href?, render? }[]", "", ""],
  ]),
  pagination: item(
    "nav",
    "Pagination",
    "Numbered pages. Always as many places, so the arrows stay under the mouse.",
    [
      ["page, total, size", "number", "", ""],
      ["onPageChange", "(page) => void", "", ""],
      ["onSizeChange", "(size) => void", "", "Shows how many to a page"],
      ["noun", "string", "rows", "What is counted"],
    ],
  ),
  "navigation-menu": item(
    "nav",
    "Navigation menu",
    "The first row of a site, with links under a word.",
    [],
    "navigation-menu",
  ),
  stepper: item("nav", "Stepper", "Where someone is in a task with a fixed order.", [
    ["steps", "{ label, note? }[]", "", ""],
    ["current", "number", "", "From 0"],
    ["onStep", "(at) => void", "", "Lets people go back"],
  ]),
  tree: item("nav", "Tree", "Folders in folders, with the keys people know from a file manager.", [
    ["nodes", "TreeNode[]", "", "id, label, icon, note, children"],
    ["selected, onSelect", "", "", ""],
    ["defaultOpen", "string[]", "[]", ""],
  ]),
  sidebar: item(
    "nav",
    "Sidebar",
    "Pages of an app. It folds to icons, and is a drawer on a phone.",
    [
      ["defaultNarrow", "boolean", "false", "On SidebarProvider"],
      ["active", "boolean", "false", "On SidebarItem"],
      ["badge", "ReactNode", "", "On SidebarItem"],
    ],
  ),
  "top-bar": item(
    "nav",
    "Top bar",
    "The bar over a page, and the title of a page with its buttons.",
  ),
  // Data
  table: item("data", "Table", "The box scrolls, not the page, and the head stays.", [
    ["label", "string", "", "Read aloud"],
    ["selected", "boolean", "false", "On TableRow"],
    ["align", "start | center | end", "start", "Numbers go to the end"],
  ]),
  "data-table": item(
    "data",
    "Data table",
    "Rows that sort, can be chosen and come in numbered pages.",
    [
      ["columns", "Column<Row>[]", "", "id, head, cell, sort, align, className"],
      ["rows", "Row[]", "", "Filter them before"],
      ["rowId", "(row) => string", "", ""],
      ["selected, onSelectedChange", "Set<string>", "", "Shows the checkboxes"],
      ["onRowClick, active", "", "", "Opens a row beside the table"],
      ["detail", "(row) => ReactNode", "", "What a row shows under itself"],
      ["loading", "boolean", "false", "Lines of the same height"],
      ["empty", "ReactNode", "", ""],
      ["size", "number", "10", "Rows on a page"],
    ],
  ),
  stat: item("data", "Stat", "One number that matters.", [
    ["label, value, unit", "", "", ""],
    ["change", "number", "", "Percent"],
    ["good", "boolean", "true", "Whether that change is a good one"],
  ]),
  bento: item(
    "layout",
    "Bento grid",
    "Tiles of different sizes that follow the room they get, and can be rearranged.",
    [
      ["items", "{ id, name, cols?, rows? }[]", "", "cols 1, 2 or 4; rows 1 or 2"],
      ["onItemsChange", "(items, move) => void", "", "With it the tiles can be moved"],
    ],
  ),
  "sortable-list": item(
    "data",
    "Sortable list",
    "Lines put in order by dragging, or with space and the arrows.",
    [
      ["items, onItemsChange", "Item[]", "", "The lines, and the lines in their new order"],
      ["itemId, itemName", "(item) => string", "", "Which one it is, and what is read out"],
      ["size", "number", "", "Numbered pages of this many lines"],
      ["disabled", "boolean", "false", ""],
    ],
  ),
  kanban: item(
    "data",
    "Kanban board",
    "Cards in columns, moved within and between them by mouse, finger or keys.",
    [
      [
        "columns, onColumnsChange",
        "KanbanColumn[]",
        "",
        "id, title, limit and cards of each column",
      ],
      ["cardName", "(card) => string", "", "What is read out"],
      ["empty", "ReactNode", "No cards", "In a column without cards"],
      ["disabled", "boolean", "false", ""],
    ],
  ),
  "editable-table": item(
    "data",
    "Editable table",
    "Cells changed where they stand, rows put in order, rows in groups. The head and the first column stay while it scrolls.",
    [
      ["rows, onRowsChange", "Row[]", "", "Every change comes back as new rows"],
      ["columns", "EditColumn[]", "", "value, and set for a cell that can be edited"],
      ["groups, groupOf, setGroup", "", "", "Rows in groups; with setGroup they move between them"],
      ["reorder", "boolean", "true", "Grips on the rows"],
      ["size", "number", "", "Numbered pages of this many rows"],
    ],
  ),
  chart: item(
    "data",
    "Chart",
    "Bar, line, area, donut and ranking bars in the colours of the theme, each with its numbers for a screen reader.",
    [
      ["items, top", "", "", "RankBars: names and numbers by size, the rest added up past top"],
      ["data, x", "", "", "Rows, and which key names them"],
      ["series", "{ key, label, color? }[]", "", ""],
      ["format", "(n) => string", "1,234", ""],
      ["stacked", "boolean", "false", "On BarChartView"],
      ["parts", "{ label, value }[]", "", "On DonutChart"],
    ],
  ),
  "description-list": item("data", "Description list", "Facts with their names.", [
    ["items", "{ term, value }[]", "", ""],
    ["columns", "1 | 2 | 3", "1", ""],
  ]),
  timeline: item("data", "Timeline", "What happened, on one line.", [
    ["tone", "default | primary | success | warning | destructive", "default", "On TimelineItem"],
  ]),
  meter: item(
    "data",
    "Meter",
    "How full something is.",
    [
      ["value, min, max", "number", "", ""],
      ["tone", "default | success | warning | destructive", "default", ""],
      ["valueText", "string", "", "Instead of the percent"],
    ],
    "meter",
  ),
  // Messages
  alert: item("message", "Alert", "News about the page itself, in it or as a banner above it.", [
    ["tone", "info | success | warning | destructive", "info", ""],
    ["banner", "boolean", "false", "From edge to edge"],
    ["action, onClose", "", "", ""],
  ]),
  toast: item(
    "message",
    "Toast",
    "Says that something happened, and lets you undo it. Call it from anywhere.",
    [
      ["title, description", "string", "", "In toast.add()"],
      ["type", "success | error | warning | info | loading", "", ""],
      ["actionProps", "ButtonProps", "", "Undo"],
      ["limit, timeout", "number", "4, 5000", "On Toaster"],
    ],
    "toast",
  ),
  progress: item(
    "loading",
    "Progress",
    "How far a task is.",
    [["value", "number | null", "", "null when nobody knows"]],
    "progress",
  ),
  spinner: item(
    "loading",
    "Spinner",
    "For less than a second or two. Longer needs a skeleton or a progress.",
  ),
  ...Object.fromEntries(
    Object.entries(LOADERS).map(([id, l]) => [
      `loader-${id}`,
      item("loading", l.title, l.about, LOADER_PROPS.slice(l.value ? 0 : 1)),
    ]),
  ),
  skeleton: item("loading", "Skeleton", "Holds the place of what is loading, in its size."),
  empty: item("message", "Empty state", "Who, why, and the one thing to do about it.", [
    [
      "picture",
      "ReactNode",
      "a crate",
      "A Drawing: crate, rack, joint, packed, wheel or line. Or a picture of your own, or null for none",
    ],
    ["title", "string", "", ""],
    ["action", "ReactNode", "", ""],
  ]),
  // Pieces
  badge: item("show", "Badge", "A short state. CountBadge is a number on something else.", [
    [
      "variant",
      "default | neutral | outline | success | warning | info | destructive",
      "neutral",
      "",
    ],
    ["dot", "boolean", "false", ""],
  ]),
  tag: item("show", "Tag", "Something a person put there and can take away.", [
    ["onRemove", "() => void", "", "Shows the cross"],
    ["TagList", "", "", "Round tags that come and go. Give each a key"],
  ]),
  avatar: item(
    "show",
    "Avatar",
    "A face, or the first letters in a colour that stays with the name.",
    [
      ["name", "string", "", ""],
      ["src", "string", "", ""],
      ["size", "sm | md | lg | xl", "md", ""],
      ["status", "online | away", "", ""],
      ["names, max", "", "4", "On AvatarGroup"],
    ],
    "avatar",
  ),
  kbd: item("show", "Kbd", "A key."),
  glyph: item("show", "Glyph", "One of our own icons, in lines or filled.", [
    ["icon", "GlyphPaths", "", "From @/lib/glyphs"],
    ["filled", "boolean", "false", ""],
    ["label", "string", "", "When it stands alone"],
  ]),
  "chat-bubble": item(
    "show",
    "Chat bubble",
    "One message, yours or theirs, and someone who is writing.",
    [
      ["mine", "boolean", "false", ""],
      ["first", "boolean", "true", "Starts a run of the same person"],
      ["state", "sent | read", "", ""],
    ],
  ),
  comment: item("show", "Comment", "A remark under a piece of work, with replies inside it.", [
    ["replies", "ReactNode", "", ""],
  ]),
  // Layout
  card: item(
    "layout",
    "Card",
    "One subject on its own ground. Rows and lines go in it, not another card.",
  ),
  "list-row": item(
    "layout",
    "List row",
    "One line of a list. It leads somewhere, or its words belong to a switch.",
    [
      ["title, text", "string", "", ""],
      ["leading", "ReactNode", "", "An icon, an avatar or a picture"],
      ["trailing", "ReactNode", "", "A few words, a badge or a number"],
      ["control", "ReactElement", "", "A switch or a checkbox. The whole row presses it"],
      ["onClick", "(event) => void", "", "Makes it a button with an arrow"],
      ["render", "ReactElement", "", "A link of your router"],
      ["chevron", "boolean", "When it leads somewhere", ""],
      ["disabled", "boolean", "false", ""],
    ],
  ),
  accordion: item(
    "layout",
    "Accordion",
    "Questions with their answers folded.",
    [["multiple", "boolean", "false", ""]],
    "accordion",
  ),
  collapsible: item(
    "layout",
    "Collapsible",
    "One part that most people do not need.",
    [],
    "collapsible",
  ),
  separator: item(
    "layout",
    "Separator",
    "A line, with a word in it if you like.",
    [["label", "string", "", ""]],
    "separator",
  ),
  "scroll-area": item(
    "layout",
    "Scroll area",
    "The browser's own scrolling with a thin bar.",
    [["label", "string", "", "Names the part"]],
    "scroll-area",
  ),
  resizable: item(
    "layout",
    "Resizable panels",
    "Panels whose border can be pulled, with the mouse or the arrows.",
    [["defaultSize, minSize", "string | number", "", "On ResizablePanel"]],
  ),
  // Controls you feel
  "push-button": item(
    "feel",
    "Push button",
    "A button with a depth. It goes down under the finger and comes up on a spring.",
    [
      ["tone", "red | navy | teal | yellow | cream | ink", "red", "The paint"],
      ["size", "sm | md | lg", "md", ""],
      ["square", "boolean", "false", "Only an icon"],
      [
        "onClick",
        "() => void | Promise",
        "",
        "A promise keeps it down while the wheel turns, then it shows a tick",
      ],
      ["state", "idle | busy | done", "", "When you keep it yourself"],
    ],
  ),
  "hold-button": item(
    "feel",
    "Hold to confirm",
    "For what cannot be undone. Let go early and it runs empty.",
    [
      ["onConfirm", "() => void", "", ""],
      ["time", "number", "1100", "Milliseconds"],
      [
        "done, again",
        "string",
        "Done, Press again to confirm",
        "What it says after, and to those who cannot hold",
      ],
    ],
  ),
  "roll-stepper": item(
    "feel",
    "Counter",
    "The rolling numbers of a water meter. Hold a button and it runs.",
    [
      ["value, onValueChange", "", "", ""],
      ["min, max", "number", "0, 999", "max also sets how many wheels there are"],
    ],
  ),
  "bubble-slider": item(
    "feel",
    "Slider with a sign",
    "The cap leans against its way, the number swings behind it in a sign.",
    [
      ["value, onValueChange", "", "", ""],
      ["min, max, step", "number", "0, 100, 1", ""],
      ["format", "(n) => string", "", "What the sign says"],
    ],
  ),
  "press-checkbox": item(
    "feel",
    "Key checkbox",
    "A key that goes in and stays in, with a tick drawn on it.",
    [
      ["label", "string", "", ""],
      ["tone", "teal | red | navy | yellow | cream | ink", "teal", "Paint of a chosen key"],
    ],
  ),
  "ratchet-dial": item(
    "feel",
    "Valve dial",
    "A cast handwheel that drops into a notch at every step and knocks at both ends.",
    [
      ["value, onValueChange", "", "", ""],
      ["min, max, step", "number", "0, 10, 1", "A notch for every step"],
      ["unit", "string", "", ""],
      ["tone", "red | navy | yellow | teal", "red", "Paint of the valve wheel"],
    ],
  ),
  "drawn-tick": item("feel", "Drawn tick", "A tick that is drawn from left to right.", [
    ["on", "boolean", "", ""],
  ]),
  "slide-unlock": item(
    "feel",
    "Slide to unlock",
    "A bolt on a rail, for a step that has to be meant. Drag it, throw it, or press Enter.",
    [
      ["label, done", "string", "Slide to dispatch, Dispatched", "Track caption before and after"],
      ["tone", "red | navy | teal | yellow | cream | ink", "red", "Handle paint"],
      ["onUnlock", "() => void", "", "Called when slid all the way"],
      ["resetAfter", "number", "2200", "Milliseconds before resetting, 0 stays unlocked"],
    ],
  ),
  "download-morph-button": item(
    "feel",
    "Download morph button",
    "Stays down while it works. A window in the cap shows how far it is, then it comes up with a tick.",
    [
      ["tone", "red | navy | teal | yellow | cream | ink", "navy", "Cap paint"],
      ["onDownload", "(report) => Promise", "", "Call report(0..100) as the parts arrive"],
      ["done", "string", "Saved", "Label shown with the drawn tick"],
    ],
  ),
  "toggle-switch-3d": item(
    "feel",
    "Slide switch",
    "A ribbed cap in a deep slot. Tap it or push it over with the finger.",
    [
      ["checked, defaultChecked, onCheckedChange", "", "", ""],
      ["tone", "teal | red | navy | yellow", "teal", "Active track paint"],
      ["label", "string", "", ""],
    ],
  ),
  "spring-tabs": item(
    "feel",
    "Spring tabs",
    "One painted cap in a tray, pulled from tab to tab. It stretches on the way.",
    [
      ["options", "{ value, label, icon?, badge? }[]", "", ""],
      ["value, onValueChange", "", "", ""],
      ["tone", "navy | red | teal | yellow", "navy", "Active pill paint"],
    ],
  ),
  "magnetic-pill": item(
    "feel",
    "Magnetic pill",
    "A push-push filter: in and it stays in, again and it comes out. It leans to the mouse.",
    [
      ["selected", "boolean", "false", "Painted, half way in, with a tick"],
      ["tone", "red | navy | teal | yellow | cream | ink", "navy", "Selected paint"],
      ["size", "sm | md", "md", ""],
    ],
  ),
  "pressure-gauge": item(
    "feel",
    "Pressure gauge",
    "A round gauge with a needle on a spring, and bands for safe, watch and high.",
    [
      ["value, defaultValue, onValueChange", "", "", ""],
      ["min, max, step", "number", "0, 12, 0.5", ""],
      ["unit", "string", "bar", ""],
      ["interactive", "boolean", "true", "Drag or use keys when true, read-only meter when false"],
    ],
  ),
  "tactile-card": item(
    "feel",
    "Tactile card",
    "A whole card that is one button. It gives way on the side where it is pressed.",
    [
      ["tone", "cream | navy | red | teal | yellow", "navy", "The painted strip at its edge"],
      ["onClick", "() => void", "", "Makes the card interactive and keyboard focusable"],
    ],
  ),
  "rocker-switch": item(
    "feel",
    "Rocker switch",
    "The mains switch of a machine. Two faces on one axle, and a lamp in the upper one.",
    [
      ["checked, defaultChecked, onCheckedChange", "", "", ""],
      ["label, hint", "string", "", ""],
      ["tone", "ink | red | navy | teal | yellow | cream", "ink", "Paint of the rocker"],
    ],
  ),
  "throttle-lever": item(
    "feel",
    "Lever",
    "A lever in a gate for a few steps that go up. It falls into the nearest notch.",
    [
      ["options", "{ value, label }[]", "", "From the lowest to the highest"],
      ["value, defaultValue, onValueChange", "", "", ""],
      ["tone", "red | navy | teal | yellow | cream | ink", "red", "Paint of the grip"],
    ],
  ),
  "guard-button": item(
    "feel",
    "Guarded button",
    "Under a hinged cover, for what cannot be taken back. Lift, then press.",
    [
      ["onConfirm", "() => void | Promise", "", ""],
      ["cover", "string", "Lift to unlock", "What stands on the cover"],
      ["wait", "number", "5000", "Milliseconds it stays open once nobody is at it"],
    ],
  ),
  "stamp-pad": item(
    "feel",
    "Stamps",
    "Approve or reject: the stamp comes down and leaves its mark, with who and when.",
    [
      ["options", "{ value, label, mark, tone? }[]", "", "One stamp each"],
      ["value, defaultValue, onValueChange", "", "null", ""],
      ["by, on", "string", "", "Under the mark"],
    ],
  ),
  "rotary-knob": item(
    "feel",
    "Knob",
    "A fluted knob that turns round its middle, with a scale and the value in the well.",
    [
      ["value, defaultValue, onValueChange", "number", "", ""],
      ["min, max, step", "number", "0, 100, 1", ""],
      ["marks", "number", "5", "How many numbers stand round it"],
      ["format", "(value) => string", "", "How the value reads"],
      ["tone", "ink | red | navy | teal | yellow | cream", "ink", "Paint of the knob"],
    ],
  ),
  "range-faders": item(
    "feel",
    "Range faders",
    "From and to on one track. The two push each other, and bars show how much lies between.",
    [
      ["value, defaultValue, onValueChange", "[number, number]", "", ""],
      ["min, max, step", "number", "0, 100, 1", ""],
      ["counts", "number[]", "", "How many there are at each step, drawn as bars"],
      ["names", "[string, string]", "From, To", "What the two are called"],
      ["format", "(value) => string", "", ""],
    ],
  ),
  "drum-picker": item(
    "feel",
    "Drum picker",
    "Drums side by side for a day and a time. Flick one and it runs out and stops on a line.",
    [
      ["columns", "{ id, label, options, wide? }[]", "", "One drum each"],
      ["value, defaultValue, onValueChange", "{ [id]: value }", "", ""],
    ],
  ),
  "key-bank": item(
    "feel",
    "Key bank",
    "Keys on one bar, as on an old radio. One goes in and stays, the last one jumps out.",
    [
      ["options", "{ value, label, icon?, iconOnly?, disabled? }[]", "", ""],
      ["value, defaultValue, onValueChange", "value[]", "the first", ""],
      ["multiple", "boolean", "false", "Each key by itself"],
    ],
  ),
  "ball-valve": item(
    "feel",
    "Valve",
    "A lever over a pipe: along it open, across it shut. The window shows whether something runs.",
    [
      ["checked, defaultChecked, onCheckedChange", "", "", ""],
      ["hint", "[string, string]", "Shut, Open", "The word for each"],
    ],
  ),
  "bolt-ring": item(
    "feel",
    "Bolt ring",
    "Progress in whole steps. Each step drives a bolt home, crosswise, as on a real flange.",
    [
      ["value", "number", "", "How many are through"],
      ["max", "number", "8", "How many there are, 3 to 16"],
      ["done", "string", "Done", "Stands there at the end"],
    ],
  ),
  "code-lock": item(
    "feel",
    "Code lock",
    "A padlock for a short code. Right, and the bow springs up. Wrong, and it rattles.",
    [
      ["check", "(code) => boolean | Promise<boolean>", "", "Ask your server here"],
      ["length", "number", "4", ""],
      ["onOpen", "(code) => void", "", ""],
      ["wrong, right", "string", "", "What it says"],
    ],
  ),
  "pull-cord": item(
    "feel",
    "Pull cord",
    "Pull the bead to fetch something again. It swings back, and the wheel turns while it works.",
    [
      ["onPull", "() => void | Promise", "", ""],
      ["note", "string", "", "Such as when it was last done"],
    ],
  ),
  "drawer-stack": item(
    "feel",
    "Drawers",
    "One out, the others in. Pull or tap. The cabinet keeps its height, so nothing jumps.",
    [
      ["items", "{ id, label, note?, children }[]", "", ""],
      ["value, defaultValue, onValueChange", "id | null", "null", "The one that is open"],
      ["room", "number", "168", "How deep a tray is, in pixels"],
    ],
  ),
  "tear-ticket": item(
    "feel",
    "Tear-off slip",
    "Read it once more, then tear off the stub to send it. It rips along the holes from one side.",
    [
      ["action, hint, done", "string", "", "On the stub, and on the slip afterwards"],
      ["onTear", "() => void", "", ""],
      ["resetAfter", "number", "0", "Milliseconds until a new stub comes, 0 for never"],
      ["defaultTorn", "boolean", "false", "It went before"],
    ],
  ),
  "paper-tray": item(
    "feel",
    "Paper tray",
    "A file field as an in-tray. It leans open when you hold files over it, and the sheets fall in.",
    [
      ["value, defaultValue, onValueChange", "File[]", "", ""],
      ["accept", "string", "", "As on a file field"],
      ["max", "number", "10", ""],
    ],
  ),
  "breaker-panel": item(
    "feel",
    "Breaker panel",
    "On and off for a set of jobs, with a main breaker. A job that failed stands tripped and says why.",
    [
      ["breakers", "{ id, label, note?, on, tripped?, disabled? }[]", "", ""],
      ["onChange", "(id, on) => void", "", "Thrown or reset"],
      ["main, onMainChange", "boolean", "", "Leave away for a panel without a main breaker"],
    ],
  ),
  "sound-key": item(
    "feel",
    "Sound key",
    "Turns the click sounds on and off and sets how loud they are.",
    [
      ["label", "string", "Click sounds", "For a screen reader"],
      ["words", "boolean", "true", "Says beside the key whether it is on"],
    ],
  ),
  spring: item("code", "Spring", "A number on a spring that can change its mind on the way."),
  "click-sound": item(
    "code",
    "Click sounds",
    "Sounds for the controls, off until somebody turns them on, and how loud.",
    [
      ["volume", "off | low | normal | loud", "off", "On FeelProvider, when you keep it yourself"],
      ["onVolumeChange", "(volume) => void", "", ""],
      [
        "everywhere",
        "boolean",
        "false",
        "Also for the ordinary buttons, switches, tabs, menus and sliders",
      ],
      [
        "remember",
        "string | null",
        "paradise-feel",
        "The name in the browser under which the choice is kept",
      ],
      ["sound", "boolean", "", "Only on or off, from outside"],
    ],
  ),
  sound: item("code", "Sounds", "How each sound is made, and the limiter behind it. No files."),
  drag: item(
    "code",
    "Drag",
    "Follows the finger, knows its speed, and leaves a plain click alone.",
  ),
  paint: item(
    "code",
    "Paint",
    "The matte material of the controls: caps, sides, slots and housings from your own colours.",
  ),
  // Lobby art
  "pipe-frame": item(
    "lobby",
    "Pipe frame",
    "A panel in a frame of welded pipe, drawn from the size it has.",
    [
      ["title", "string", "", "On an enamel sign that hangs on the pipe"],
      ["tone", "steel | yellow | red | blue", "steel", ""],
      ["perch", "ReactNode", "", "Who sits on the top pipe"],
    ],
  ),
  "pipe-progress": item(
    "lobby",
    "Pipe progress",
    "A bolted steel pipe with a sight glass that fills smoothly as work progresses.",
    [
      ["value", "number | null", "", "null shows a continuous indeterminate flow"],
      ["max", "number", "100", ""],
      ["tone", "teal | red | yellow | navy", "teal", "Liquid paint"],
      ["unit", "string", "%", ""],
    ],
  ),
  "shutter-dialog": item(
    "lobby",
    "Shutter dialog",
    "A warehouse rolling shutter door dialog with overhead lintel hood and guide rails.",
    [
      ["bay", "string", "BAY 04", "Stencil label on the hood"],
      ["tone", "navy | red | yellow | steel", "navy", "Hood paint"],
    ],
    "dialog",
  ),
  ...SHOWPIECES,
  // Screens
  dashboard: item(
    "blocks",
    "Dashboard",
    "The first screen of a trading office: orders, stock, late deliveries.",
  ),
  orders: item("blocks", "Orders", "A table with filters, choices and the order beside it."),
  product: item("blocks", "Product", "A flange with its measures, stock and papers."),
  quotation: item("blocks", "Quotation", "A long form in steps, with a server that answers."),
  ...Object.fromEntries(
    LOADING_NAMES.map((s) => [s.id, item("blocks", s.title, s.about, screenProps(s))]),
  ),
  loading: item(
    "code",
    "Loading",
    "loadingAt(40) and loadingDone() for the screen that stands in the page before the app.",
  ),
  settings: item("blocks", "Settings", "Profile, notices, looks and who may do what."),
  inbox: item("blocks", "Inbox", "Conversations and the one that is open."),
  library: item("blocks", "Library", "Pictures and files of a team: gallery, filters and uploads."),
  workspace: item("blocks", "Workspace", "A team's schedule, notices, chat and reviews."),
  "sign-in": item("blocks", "Sign in", "Mail and password, then a code.", [
    ["onSignIn", "(step, values) => Promise<string | undefined>", "", "Gives back what is wrong"],
    ["logo", "ReactNode", "", "Your logo, 28 pixels high"],
    ["name", "string", "", "The name beside it"],
  ]),
  "work-item-row": item(
    "blocks",
    "Work item row",
    "A work item list with status cycling, priority badges and tags.",
  ),
  "pipe-spec-card": item(
    "blocks",
    "Pipe spec card",
    "Foundry-matched steel pipe specification card with blueprint section and mass calculator.",
  ),
  "wallpaper-card": item(
    "blocks",
    "Wallpaper card",
    "Brand-matched wallpaper picker with colour pairs, resolution switch and live preview.",
  ),
  carousel: item(
    "data",
    "Carousel",
    "Slides that snap into place, by swipe, drag, buttons, numbers or arrow keys.",
    [
      ["label", "string", "", "Read out as the name of the carousel"],
      ["index, defaultIndex, onIndexChange", "number", "0", "The slide in view"],
      ["loop", "boolean", "false", "From the last on to the first"],
      [
        "autoplay",
        "number",
        "0",
        "Milliseconds on each slide. It waits on hover, focus and reduced motion",
      ],
    ],
  ),
  gallery: item("data", "Gallery", "Pictures and videos in a grid that open large.", [
    ["label, items", "string, MediaItem[]", "", "Its name, and src, alt, type, caption of each"],
    ["size", "number", "", "Numbered pages of this many items"],
    ["page, defaultPage, onPageChange", "number", "1", ""],
    ["noun", "string", "items", "What the pages count"],
  ]),
  lightbox: item(
    "overlay",
    "Lightbox",
    "One picture or video over the page, with zoom, pan, download and caption.",
    [
      ["items", "MediaItem[]", "", "src, alt, type, caption, poster, name"],
      ["index, defaultIndex, onIndexChange", "number", "0", "Which one is shown"],
      ["loop", "boolean", "false", "From the last on to the first"],
    ],
    "dialog",
  ),
  "file-preview": item(
    "data",
    "File preview",
    "A picture, video, sound, PDF or text shown where it is, and a download for the rest.",
    [
      ["src, name", "string", "", "Where the file is, and what it is called"],
      ["type", "string", "", "Media type. Without it the ending of the name decides"],
      ["size", "number", "", "In bytes"],
      ["text", "string", "", "Words of a text file, else fetched from src"],
    ],
  ),
  "image-compare": item(
    "data",
    "Image compare",
    "Two pictures over each other, with a line to pull between them.",
    [
      ["before, after", "{ src, alt, label? }", "", "The two pictures"],
      [
        "value, defaultValue, onValueChange",
        "number",
        "50",
        "How much of the first shows, 0 to 100",
      ],
      ["label", "string", "Compare the two pictures", "Name of the line"],
    ],
    "slider",
  ),
  "copy-button": item(
    "action",
    "Copy button",
    "Copies text, shows a tick and says so. Says so too when the browser will not.",
    [
      ["text", "string | () => string", "", "What goes to the clipboard"],
      ["label", "string", "Copy", "The name when it is only a picture"],
      ["copiedLabel, failedLabel", "string", "Copied, Could not copy", "Read out after the press"],
      ["rest", "number", "1600", "How long the tick or the cross stays, ms"],
      ["onCopy, onCopyError", "(text) => void, (error) => void", "", ""],
    ],
  ),
  "theme-switcher": item(
    "choice",
    "Theme switcher",
    "Light, dark, or as the computer has it. The app keeps and paints the choice.",
    [
      ["value, defaultValue", "light | dark | system", "system", ""],
      ["onValueChange", "(theme) => void", "", "What was chosen"],
      ["useResolvedTheme", "(theme) => light | dark", "", "Follows the computer on system"],
      ["iconOnly", "boolean", "false", "Only the pictures"],
    ],
  ),
  "user-menu": item(
    "menu",
    "User menu",
    "A face that opens a menu with the name, what can be done and the way out.",
    [
      ["name, email", "string", "", "Shown at the top of the menu"],
      ["src, status", "string, online | away", "", "Of the avatar"],
      ["UserMenuSignOut", "MenuItem", "", "The last line. Other lines are menu items"],
    ],
  ),
  "save-bar": item(
    "message",
    "Save bar",
    "Stays at the foot of the page while something is unsaved, and says how saving went.",
    [
      ["state", "clean | unsaved | saving | saved | failed", "", "clean takes it away"],
      ["onSave, onDiscard", "() => void", "", "Without onDiscard there is no second button"],
      ["messages", "Partial<Record<SaveState, string>>", "", "Other words for a state"],
    ],
  ),
  "bottom-bar": item(
    "nav",
    "Bottom bar",
    "The places of an app at the foot of a phone, clear of the home line, with numbers waiting.",
    [
      ["fixed", "boolean", "true", "false to place it yourself"],
      ["icon, active", "ReactNode, boolean", "", "On a BottomBarItem"],
      ["badge, badgeLabel", "number, string", "new", "On a BottomBarItem"],
      ["render", "ReactElement", "", "For a router link"],
      ["BottomBarSpace", "", "", "At the end of the page, so nothing hides behind the bar"],
    ],
  ),
  "filter-bar": item(
    "data",
    "Filter bar",
    "The filters that are on as chips, a menu to add one and a button to take them all away.",
    [
      ["FilterChip", "name, value, onRemove", "", "One filter"],
      ["name, value", "string", "", "On a FilterChip: what it looks at and wants"],
      ["FilterAdd", "menu items", "", "What can still be filtered"],
      ["FilterClear", "Button", "", "The focus goes on to FilterAdd"],
    ],
  ),
  "column-chooser": item(
    "data",
    "Column chooser",
    "Which columns are shown and in what order, by ticking and dragging or with the keys.",
    [
      ["columns, onColumnsChange", "{ id, label, hidden?, locked? }[]", "", "In their order"],
      ["label", "string", "Columns", "Name of the list"],
      ["disabled", "boolean", "false", ""],
    ],
  ),
  "color-picker": item(
    "form",
    "Colour picker",
    "One colour by swatch, hex digits or an area of hue and saturation that the keys move too.",
    [
      ["value, defaultValue, onValueChange", "#rrggbb", "#3366cc", ""],
      ["swatches", "{ value, label }[]", "", "Ready colours"],
      ["ColorArea, ColorBrightness, ColorHex, ColorSwatches", "", "", "Put in only some"],
      ["disabled", "boolean", "false", ""],
    ],
  ),
  "code-block": item(
    "data",
    "Code block",
    "Code or a log with line numbers, long lines wrapped or not, and a key that copies it.",
    [
      ["code, label", "string", "", "The text, and the name of the file or the log"],
      ["lineNumbers", "boolean", "true", ""],
      ["start", "number", "1", "The number of the first line"],
      ["lineTone", "(line, number) => tone", "", "error, warning or success behind a line"],
      ["wrap, defaultWrap, onWrapChange", "boolean", "false", "Whether long lines break"],
      ["actions", "ReactNode", "", "More keys in the head"],
    ],
  ),
  "diff-view": item(
    "data",
    "Diff view",
    "How one text became another, by line and by word, in one column or side by side.",
    [
      ["before, after, label", "string", "", "The two texts and what they are"],
      ["view, defaultView, onViewChange", "unified | split", "unified", ""],
      ["context", "number", "3", "Unchanged lines kept round a change; the rest folds away"],
    ],
  ),
  "chat-composer": item(
    "message",
    "Chat composer",
    "A box that grows, sends on Enter and holds attached files.",
    [
      [
        "onSend",
        "({ text, files }) => unknown",
        "",
        "A promise is waited for; when it fails nothing is lost",
      ],
      ["value, defaultValue, onValueChange", "string", "", "What is written"],
      ["files, defaultFiles, onFilesChange", "File[]", "", "What is attached"],
      ["attach", "boolean", "true", "The key that adds files"],
      ["accept", "string", "", "Which files"],
      ["actions", "ReactNode", "", "More keys under the box"],
      ["textareaProps", "object", "", "Handed to the text box"],
    ],
  ),
  reactions: item(
    "message",
    "Reactions",
    "A key for each reaction with its count, and a small picker to add one.",
    [
      ["reactions, onReactionsChange", "Reaction[]", "", "emoji, count and mine of each"],
      ["choices", "ReactionChoice[]", "REACTIONS", "What the picker offers"],
      ["disabled", "boolean", "false", ""],
    ],
  ),
  "notification-list": item(
    "message",
    "Notification list",
    "Notices by day, read or not, in numbered pages.",
    [
      ["items, onItemsChange", "Notice[]", "", "id, title, text, at, read and icon of each"],
      ["onOpen", "(item) => void", "", "A line was pressed"],
      ["size", "number", "10", "Lines on a page"],
      ["empty", "ReactNode", "", "When there is nothing"],
      ["now", "Date", "", "What counts as today"],
    ],
  ),
  "upload-dock": item(
    "message",
    "Upload dock",
    "Running uploads and jobs with how far they are, to stop, try again or fold away.",
    [
      ["jobs", "Job[]", "", "id, name, status, progress, note and error of each"],
      ["onCancel, onRetry, onRemove", "(job) => void", "", "A key appears for each one you give"],
      ["open, defaultOpen, onOpenChange", "boolean", "true", "Folded or not"],
      ["title", "string", "Uploads", ""],
    ],
  ),
  "month-calendar": item(
    "time",
    "Month calendar",
    "A month with its events, walked with the keys, with more behind +n.",
    [
      ["events", "CalendarEvent[]", "", "id, title, date, end and tone of each"],
      ["month, defaultMonth, onMonthChange", "Date", "", "The month shown"],
      ["weekStart", "monday | sunday", "monday", ""],
      ["max", "number", "3", "Lines of events in a day"],
      ["onDaySelect, onEventSelect", "function", "", ""],
      ["today", "Date", "", ""],
    ],
  ),
  gantt: item("data", "Gantt", "Tasks as bars over days, moved by hand or with the keys.", [
    ["tasks, onTasksChange", "Task[]", "", "id, name, start, end and tone of each"],
    ["label", "string", "", "What the plan is"],
    ["dayWidth", "number", "32", "Pixels of one day"],
    ["today", "Date", "", "Where the line stands"],
    ["disabled", "boolean", "false", ""],
  ]),
};
