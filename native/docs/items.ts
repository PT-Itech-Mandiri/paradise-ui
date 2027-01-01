/**
 * What the docs say about each part for React Native. `differs` is what someone who knows the web part has to know. Props with the
 * same name do the same.
 */
type Prop = readonly [name: string, type: string, standard: string, note: string];
export type NativePart = {
  title: string;
  about: string;
  group:
    | "action"
    | "form"
    | "choice"
    | "layout"
    | "message"
    | "nav"
    | "overlay"
    | "data"
    | "time"
    | "feel"
    | "screens";
  props?: readonly Prop[];
  /** A screen that takes the whole window. */
  full?: boolean;
  /** What is not as on the web. */
  differs: readonly string[];
};
export const NATIVE_GROUPS: Record<NativePart["group"], string> = {
  action: "Buttons and words",
  form: "Fields",
  choice: "Choices",
  layout: "Layout",
  message: "Messages",
  nav: "Finding the way",
  overlay: "Over the page",
  data: "Data",
  time: "Dates and files",
  feel: "Controls you feel",
  screens: "Screens",
};
const LABEL =
  "A label gives its words to the control by itself. Outside a field the control needs `accessibilityLabel`, where the web takes `aria-label`.";
/** For the parts that click on the web. */
const HAPTIC = "Where the web makes a sound, the phone answers in the hand.";
const FELT = "The clicks and knocks are haptics, and there is no sound.";
const VALUE = ["value, defaultValue, onValueChange", "", "", ""] as const;
export const PARTS: Record<string, NativePart> = {
  button: {
    title: "Button",
    about: "Six kinds in three sizes. It moves under the finger as the style says.",
    group: "action",
    props: [
      ["variant", "default | secondary | outline | ghost | destructive | link", "default", ""],
      ["size", "sm | default | lg | icon-sm | icon | icon-lg", "default", ""],
      ["loading", "boolean", "false", "Keeps the width and takes no second press"],
      ["haptic", "Feel | null", "press", "What the hand feels"],
    ],
    differs: [
      "`onPress` instead of `onClick`.",
      "Smaller sizes look small and still take a touch of 44 points.",
      "An icon takes the colour and the size of the words by itself.",
    ],
  },
  "icon-button": {
    title: "Icon button",
    about: "A button that is only a picture.",
    group: "action",
    props: [["label", "string", "", "Read aloud"]],
    differs: ["The label does not show under a mouse, because there is none."],
  },
  text: {
    title: "Text",
    about: "Words by what they are: a title, text to read, a caption, a part number.",
    group: "action",
    props: [
      [
        "role",
        "display | title | heading | subheading | lead | body | small | label | caption | micro | code",
        "body",
        "Letter, size and weight",
      ],
      ["ink", "Colour", "foreground", "A colour of the theme"],
    ],
    differs: [
      "Only here. The web has class names for this. React Native draws words nowhere but in a text.",
      "It grows with the text size that is set on the phone.",
    ],
  },
  input: {
    title: "Input",
    about: "One line to type.",
    group: "form",
    props: [
      ["disabled, readOnly, invalid", "boolean", "", "A field round it sets them too"],
      ["textStyle", "TextStyle", "", "Of the letters. `style` is the box"],
    ],
    differs: [
      "`onChangeText` gives the words, and `inputMode` chooses the keyboard.",
      "At least 44 points high, in every density.",
      LABEL,
    ],
  },
  textarea: {
    title: "Textarea",
    about: "Several lines. It grows with what is typed, up to 320 points.",
    group: "form",
    differs: ["It has no corner to pull."],
  },
  field: {
    title: "Field",
    about: "One question of a form: label, control, help and error, read together.",
    group: "form",
    props: [
      ["invalid", "boolean", "false", "Shows the error and reads it aloud"],
      ["disabled", "boolean", "false", ""],
      ["optional", "boolean", "false", "On the label"],
      ["reserve", "boolean", "false", "On the error: keeps its line free, so nothing jumps"],
    ],
    differs: [
      "A phone has no tie between a label and a field, so the field hands its words to the control.",
      "It does not check anything itself. Set `invalid` from your form.",
      "In a `FieldItem` the whole row presses the control.",
    ],
  },
  select: {
    title: "Select",
    about: "One of a list. On a phone the choices open as a sheet.",
    group: "form",
    props: [
      ["items", "{ value, label }[] | Record", "", "So the closed field shows the label"],
      ["value, defaultValue, onValueChange", "", "", ""],
      ["title", "string", "The label", "On SelectContent: the name of the sheet"],
      ["note", "string", "", "On SelectItem: a few words at the end"],
    ],
    differs: [
      "A sheet from below instead of a list at the field. The thumb reaches it, and long lists scroll.",
      "`SelectField` makes the whole in one line, as on the web.",
    ],
  },
  checkbox: {
    title: "Checkbox",
    about: "On, off, or some of it. Several in a group make one answer.",
    group: "choice",
    props: [
      ["checked, defaultChecked, onCheckedChange", "", "", ""],
      ["indeterminate", "boolean", "false", "Only some of what is under it are on"],
      ["value", "string", "", "In a CheckboxGroup"],
    ],
    differs: [LABEL],
  },
  "radio-group": {
    title: "Radio group",
    about: "One of a few, all in sight. RadioCard is a choice with a line of explanation.",
    group: "choice",
    props: [
      ["value, defaultValue, onValueChange", "", "", ""],
      ["title, icon", "string, ReactNode", "", "On RadioCard"],
    ],
    differs: [LABEL],
  },
  switch: {
    title: "Switch",
    about: "On or off at once, without a save button.",
    group: "choice",
    props: [["checked, defaultChecked, onCheckedChange", "", "", ""]],
    differs: ["On and off feel different in the hand.", LABEL],
  },
  "segmented-control": {
    title: "Segmented control",
    about: "One of two to five short choices, all in sight.",
    group: "choice",
    props: [
      ["options", "{ value, label, icon?, iconOnly?, disabled? }[]", "", ""],
      ["value, onValueChange", "", "", ""],
      ["label", "string", "", "Read aloud"],
      ["size", "sm | default", "default", ""],
    ],
    differs: ['`style={{ alignSelf: "stretch" }}` makes it as wide as the page.'],
  },
  card: {
    title: "Card",
    about: "One subject on its own ground. Rows and lines go in it, not another card.",
    group: "layout",
    differs: ["Plain words in a `CardBody` become a paragraph."],
  },
  "list-row": {
    title: "List row",
    about: "One line of a list. It leads somewhere, or its words belong to a switch.",
    group: "layout",
    props: [
      ["title, text", "string", "", ""],
      ["leading", "ReactNode", "", "An icon, an avatar or a picture"],
      ["trailing", "ReactNode", "", "A few words, a badge or a number"],
      ["control", "ReactElement", "", "A switch or a checkbox. The whole row presses it"],
      ["onPress", "() => void", "", "Makes it a button with an arrow"],
      ["chevron", "boolean", "With onPress", ""],
    ],
    differs: ["`onPress`, where the web takes `onClick`, or `render` with a link."],
  },
  accordion: {
    title: "Accordion",
    about: "Questions with their answers folded.",
    group: "layout",
    props: [
      ["value, defaultValue, onValueChange", "string[]", "", ""],
      ["multiple", "boolean", "false", "Several open at the same time"],
    ],
    differs: ["The value of an item is a string."],
  },
  avatar: {
    title: "Avatar",
    about: "A face, or the first letters of the name in a colour that stays with that name.",
    group: "layout",
    props: [
      ["name", "string", "", ""],
      ["src", "string", "", "An address. Letters take its place when it does not load"],
      ["size", "sm | md | lg | xl", "md", ""],
      ["status", "online | away", "", ""],
      ["names, max", "string[], number", "4", "On AvatarGroup"],
    ],
    differs: ["The same name has the same colour on the web and here."],
  },
  badge: {
    title: "Badge",
    about: "A short state. A dot says the colour, the word says the rest.",
    group: "message",
    props: [
      [
        "variant",
        "default | neutral | outline | success | warning | info | destructive",
        "neutral",
        "",
      ],
      ["dot", "boolean", "false", ""],
      ["count, label", "number, string", "", "On CountBadge"],
    ],
    differs: [],
  },
  alert: {
    title: "Alert",
    about: "News about the page itself.",
    group: "message",
    props: [
      ["tone", "info | success | warning | destructive", "info", ""],
      ["title", "string", "", ""],
      ["action", "ReactNode", "", ""],
      ["onClose", "() => void", "", "Shows a cross"],
      ["banner", "boolean", "false", "From edge to edge"],
    ],
    differs: ["React Native has an `Alert` of its own. Import this one from `ui/alert`."],
  },
  toast: {
    title: "Toast",
    about:
      "A message that comes and goes. One line in the root of the app, and then from anywhere.",
    group: "message",
    props: [
      ["toast.add", "{ title, description?, type?, timeout?, actionProps? }", "", ""],
      ["toast.promise", "(work, { loading, success, error })", "", ""],
      ["offset", "number", "0", "On Toaster: room for a tab bar"],
    ],
    differs: [
      "`actionProps` takes `onPress`.",
      "Good and bad news feel different in the hand.",
      "They stay three times as long while a screen reader is on.",
    ],
  },
  progress: {
    title: "Progress",
    about: "How far a task is.",
    group: "message",
    props: [
      ["value", "number | null", "", "null when nobody knows"],
      ["label", "string", "", ""],
      ["showValue", "boolean", "true", ""],
      ["min, max", "number", "0, 100", ""],
    ],
    differs: [],
  },
  spinner: {
    title: "Spinner",
    about: "Something is going on, and nobody knows how long.",
    group: "message",
    props: [
      ["label", "string", "Loading", ""],
      ["size, color", "number, string", "18", ""],
    ],
    differs: ["`size` and `color` instead of class names."],
  },
  "loader-ring": {
    title: "Ring loader",
    about: "A round pipe that fills and empties, or fills up to a value.",
    group: "message",
    props: [
      ["size", "sm | default | lg | xl | number", "default", "A number is its width"],
      ["tone", "text | theme", "text", "One colour, or the two of the theme"],
      ["color", "string", "", 'With `tone="text"`, another colour than the one of text'],
      ["speed", "number", "1", "2 is twice as fast"],
      ["value", "number | null", "", "0 to 100. Leave it out while nobody knows"],
    ],
    differs: [
      "`color` and a number for `size` instead of class names.",
      "With less movement it stands still and breathes.",
    ],
  },
  "loader-bar": {
    title: "Bar loader",
    about: "A length of pipe with flow in it, or one that fills up to a value.",
    group: "message",
    props: [
      ["size", "sm | default | lg | xl | number", "default", "A number is its width"],
      ["tone", "text | theme", "text", "One colour, or the two of the theme"],
      ["color", "string", "", 'With `tone="text"`, another colour than the one of text'],
      ["speed", "number", "1", "2 is twice as fast"],
      ["value", "number | null", "", "0 to 100. Leave it out while nobody knows"],
    ],
    differs: [
      "`color` and a number for `size` instead of class names.",
      "With less movement it stands still and breathes.",
    ],
  },
  "loader-flange": {
    title: "Flange loader",
    about: "A flange turning slowly while its bolts light up one after another.",
    group: "message",
    props: [
      ["size", "sm | default | lg | xl | number", "default", "A number is its width"],
      ["tone", "text | theme", "text", "One colour, or the two of the theme"],
      ["color", "string", "", 'With `tone="text"`, another colour than the one of text'],
      ["speed", "number", "1", "2 is twice as fast"],
    ],
    differs: [
      "`color` and a number for `size` instead of class names.",
      "With less movement it stands still and breathes.",
    ],
  },
  "loading-bar": {
    title: "Loading screen with a bar",
    about: "Your logo and name over one bar that runs, or fills up to a value.",
    group: "message",
    props: [
      ["logo, name", "ReactNode, string", "", "Yours"],
      ["label", "string", "Loading", "What is being done"],
      ["value", "number", "", "0 to 100. Leave it out while nobody knows"],
      ["done", "boolean", "false", "The app is ready: it fades away and lets touches through"],
    ],
    differs: [
      "It needs the theme and the fonts, so it comes after the splash screen of the phone. Hide that one when this one is drawn.",
      "Without `loadingDone()`, which is for a page a server drew. Here `done` takes it away.",
    ],
  },
  "loading-steps": {
    title: "Loading screen with steps",
    about: "A line comes down past three steps of the work and into your logo.",
    group: "message",
    props: [
      ["logo", "ReactNode", "", "Yours, 76 by 68 at most"],
      ["steps", "three strings", "", "Done at 36, 58 and 80 of 100"],
      ["label", "string", "Loading", "What is being done"],
      ["value", "number", "", "0 to 100. Leave it out while nobody knows"],
      ["done", "boolean", "false", "The app is ready: it fades away and lets touches through"],
    ],
    differs: [
      "It needs the theme and the fonts, so it comes after the splash screen of the phone. Hide that one when this one is drawn.",
      "Without `loadingDone()`, which is for a page a server drew. Here `done` takes it away.",
    ],
  },
  "loading-app": {
    title: "Loading screen of the frame",
    about: "The frame of the app in grey. When the app is ready it fades into it.",
    group: "message",
    props: [
      ["label", "string", "Loading", "What is being done"],
      ["done", "boolean", "false", "The app is ready: it fades away and lets touches through"],
    ],
    differs: [
      "It comes after the splash screen of the phone. Hide that one when this one is drawn.",
      "Without `loadingDone()`, which is for a page a server drew. Here `done` takes it away.",
    ],
  },
  "loading-logo": {
    title: "Loading screen with your logo",
    about: "Your logo over a short bar. When the app is ready it comes towards you and dissolves.",
    group: "message",
    props: [
      ["logo", "ReactNode", "", "Yours, about 48 points high"],
      ["label", "string", "Loading", "What is being done"],
      ["value", "number", "", "0 to 100. Leave it out while nobody knows"],
      ["done", "boolean", "false", "The app is ready: it fades away and lets touches through"],
    ],
    differs: [
      "It comes after the splash screen of the phone. Hide that one when this one is drawn.",
      "Without `loadingDone()`, which is for a page a server drew. Here `done` takes it away.",
    ],
  },
  "loading-welcome": {
    title: "Loading screen with a picture",
    about: "A picture of yours over the logo, a bar, the name and what is being done.",
    group: "message",
    props: [
      ["logo, picture", "ReactNode", "", "Yours; the picture 160 points at most"],
      ["name", "string", "", "What the app is called"],
      ["label", "string", "Signing you in", "What is being done"],
      ["value", "number", "", "0 to 100. Leave it out while nobody knows"],
      ["done", "boolean", "false", "The app is ready: it fades away and lets touches through"],
    ],
    differs: [
      "It comes after the splash screen of the phone. Hide that one when this one is drawn.",
      "Without `loadingDone()`, which is for a page a server drew. Here `done` takes it away.",
    ],
  },
  "loading-circle": {
    title: "Loading screen with a circle",
    about: "A wide circle round your logo. With a value, the number travels along with its end.",
    group: "message",
    props: [
      ["logo", "ReactNode", "", "Yours, about 76 points high"],
      ["label", "string", "Loading", "What is being done"],
      ["value", "number", "", "0 to 100. Leave it out while nobody knows"],
      ["done", "boolean", "false", "The app is ready: it fades away and lets touches through"],
    ],
    differs: [
      "It comes after the splash screen of the phone. Hide that one when this one is drawn.",
      "Without `loadingDone()`, which is for a page a server drew. Here `done` takes it away.",
    ],
  },
  "loading-count": {
    title: "Loading screen with a count",
    about: "A large number that walks across the screen on the line it fills.",
    group: "message",
    props: [
      ["logo", "ReactNode", "", "Yours, about 40 points high"],
      ["label", "string", "Loading", "What is being done"],
      ["value", "number", "", "0 to 100. Leave it out while nobody knows"],
      ["done", "boolean", "false", "The app is ready: it fades away and lets touches through"],
    ],
    differs: [
      "It comes after the splash screen of the phone. Hide that one when this one is drawn.",
      "Without `loadingDone()`, which is for a page a server drew. Here `done` takes it away.",
    ],
  },
  "loading-outline": {
    title: "Loading screen with an outline",
    about: "A line runs round the outline of your logo and draws it.",
    group: "message",
    props: [
      ["outline", "string", "a nut", "SVG path data, in a square of 160 about 0, 0"],
      ["name", "string", "", "What the app is called"],
      ["label", "string", "Loading", "What is being done"],
      ["value", "number", "", "0 to 100. Leave it out while nobody knows"],
      ["done", "boolean", "false", "The app is ready: it fades away and lets touches through"],
    ],
    differs: [
      "It comes after the splash screen of the phone. Hide that one when this one is drawn.",
      "Without `loadingDone()`, which is for a page a server drew. Here `done` takes it away.",
    ],
  },
  "loading-gauge": {
    title: "Loading screen with a gauge",
    about: "A gauge as wide as the screen that points at the value.",
    group: "message",
    props: [
      ["logo, name", "ReactNode, string", "", "Yours"],
      ["label", "string", "Loading", "What is being done"],
      ["value", "number", "", "0 to 100. Leave it out while nobody knows"],
      ["done", "boolean", "false", "The app is ready: it fades away and lets touches through"],
    ],
    differs: [
      "It comes after the splash screen of the phone. Hide that one when this one is drawn.",
      "Without `loadingDone()`, which is for a page a server drew. Here `done` takes it away.",
    ],
  },
  "loading-bolts": {
    title: "Loading screen with bolts",
    about: "A flange whose eight nuts are run on crosswise.",
    group: "message",
    props: [
      ["logo, name", "ReactNode, string", "", "Yours"],
      ["label", "string", "Loading", "What is being done"],
      ["value", "number", "", "0 to 100. Leave it out while nobody knows"],
      ["done", "boolean", "false", "The app is ready: it fades away and lets touches through"],
    ],
    differs: [
      "It comes after the splash screen of the phone. Hide that one when this one is drawn.",
      "Without `loadingDone()`, which is for a page a server drew. Here `done` takes it away.",
    ],
  },
  "loading-fill": {
    title: "Loading screen that fills",
    about: "A valve is turned open and the page fills up.",
    group: "message",
    props: [
      ["name", "string", "", "What the app is called"],
      ["label", "string", "Loading", "What is being done"],
      ["value", "number", "", "0 to 100. Leave it out while nobody knows"],
      ["done", "boolean", "false", "The app is ready: it fades away and lets touches through"],
    ],
    differs: [
      "It comes after the splash screen of the phone. Hide that one when this one is drawn.",
      "Without `loadingDone()`, which is for a page a server drew. Here `done` takes it away.",
    ],
  },
  "loading-loop": {
    title: "Loading screen with a loop",
    about: "Balls roll through a pipe with a loop in it.",
    group: "message",
    props: [
      ["logo, name", "ReactNode, string", "", "Yours"],
      ["label", "string", "Loading", "What is being done"],
      ["value", "number", "", "0 to 100. Leave it out while nobody knows"],
      ["done", "boolean", "false", "The app is ready: it fades away and lets touches through"],
    ],
    differs: [
      "It comes after the splash screen of the phone. Hide that one when this one is drawn.",
      "Without `loadingDone()`, which is for a page a server drew. Here `done` takes it away.",
    ],
  },
  skeleton: {
    title: "Skeleton",
    about: "Holds the place of what is loading, in its size.",
    group: "message",
    differs: ["Its size comes in `style`."],
  },
  empty: {
    title: "Empty state",
    about: "Nothing here yet: why, and the one thing to do about it.",
    group: "message",
    props: [
      ["picture", "ReactNode", "<Drawing />", "An icon is drawn large and quiet. null for none"],
      ["Drawing: of", "crate | rack | joint | packed | wheel | line", "crate", ""],
      ["Drawing: size", "number", "120", "Its height"],
      ["title", "string", "", ""],
      ["action", "ReactNode", "", ""],
    ],
    differs: ["The height of a drawing is `size`."],
  },
  tabs: {
    title: "Tabs",
    about: "Parts of one thing. Each style has its own tabs.",
    group: "nav",
    props: [["value, defaultValue, onValueChange", "", "", ""]],
    differs: ["A long list scrolls sideways and brings the chosen one into sight."],
  },
  pagination: {
    title: "Pagination",
    about: "The pages of a long list, by number. Instead of endless scrolling.",
    group: "nav",
    props: [
      ["page, onPageChange", "number", "", "The first page is 1"],
      ["total", "number", "", "How many there are on all pages"],
      ["size", "number", "", "How many on one page"],
      ["noun", "string", "rows", "What is counted, as more than one"],
      ["onSizeChange, sizes", "function, number[]", "10, 25, 50", "A choice of how many on a page"],
    ],
    differs: [
      "Every number is 44 points to touch. A phone shows five places, a tablet seven, and a narrow column only the current page.",
      "The choice of how many on a page is left out on a narrow screen, as on the web.",
      "Go back to page 1 when the search or the filter changes, and scroll the list to its top when the page does.",
    ],
  },
  "top-bar": {
    title: "Top bar",
    about: "The bar over a page, and the title of a page with its buttons.",
    group: "nav",
    props: [
      ["safe", "boolean", "true", "Keeps clear of the clock and the camera"],
      ["title, note", "string, ReactNode", "", "On PageHeader"],
    ],
    differs: ["`TopBarTitle` is only here: the name of the page in the bar."],
  },
  "tab-bar": {
    title: "Tab bar",
    about: "The two to five places of an app, always in reach of the thumb.",
    group: "nav",
    props: [
      ["value, onValueChange", "string", "", ""],
      ["label", "string", "", "Read aloud"],
      ["icon", "ReactNode", "", "On TabBarItem"],
      ["count, countLabel", "number, string", "0, new", "A number on the icon"],
      ["safe", "boolean", "true", "Keeps clear of the foot of the phone"],
    ],
    differs: ["Only here. The web has a sidebar for this."],
  },
  dialog: {
    title: "Dialog",
    about: "A question or a short form over the page.",
    group: "overlay",
    props: [
      ["open, defaultOpen, onOpenChange", "", "", ""],
      ["size", "sm | default | lg | xl", "default", "On DialogContent"],
      ["showClose, closeLabel", "boolean, string", "true, Close", "On DialogContent"],
    ],
    differs: [
      "The back button of Android closes it.",
      "It makes room for the keyboard, and its body scrolls.",
    ],
  },
  drawer: {
    title: "Bottom sheet",
    about: "A sheet from below. It can be pulled down, and follows the finger.",
    group: "overlay",
    props: [
      ["open, defaultOpen, onOpenChange", "", "", ""],
      ["showClose, closeLabel", "boolean, string", "true, Close", "On DrawerContent"],
    ],
    differs: [
      "Only from below. The web also has left and right, and a phone has a page for that.",
      "What is long goes in `DrawerBody`. The sheet can only be pulled down when that is at its top.",
    ],
  },
  menu: {
    title: "Menu",
    about: "What can be done with one thing. It opens at its button, where there is room.",
    group: "overlay",
    props: [
      ["align", "start | end", "end", "On MenuContent"],
      ["side", "top | bottom", "bottom", "On MenuContent"],
      ["icon, danger", "ReactNode, boolean", "", "On MenuItem"],
      ["closeOnPress", "boolean", "true", "On MenuItem"],
    ],
    differs: [
      "`onPress` instead of `onClick`.",
      "A menu inside a menu opens under its line, not beside it.",
      "No keys at the end of a line.",
    ],
  },
  "push-button": {
    title: "Push button",
    about: "A button with a depth. It leans to where it is pressed and comes up on a spring.",
    group: "feel",
    props: [
      ["tone", "red | navy | teal | yellow | cream | ink", "red", "The paint"],
      ["size", "sm | md | lg", "md", ""],
      ["square", "boolean", "false", "Only an icon"],
      ["onPress", "() => void | Promise", "", "With a promise the wheel turns until it is done"],
    ],
    differs: [
      "The phone answers in the hand at the moments where the web makes a sound.",
      "`onPress` instead of `onClick`.",
    ],
  },
  "hold-button": {
    title: "Hold button",
    about: "For what cannot be undone. Hold it and it fills, let go and it runs empty.",
    group: "feel",
    props: [
      ["onConfirm", "() => void", "", ""],
      ["time", "number", "1100", "Milliseconds to hold"],
      ["done, again", "string", "", "What it says after, and what it asks someone who cannot hold"],
    ],
    differs: [
      "Five ticks in the hand while it fills.",
      "With a screen reader it is pressed twice instead of held.",
    ],
  },
  "slide-unlock": {
    title: "Slide to unlock",
    about: "A bolt on a rail, for one step that has to be meant.",
    group: "feel",
    props: [
      ["label, done", "string", "", ""],
      ["onUnlock", "() => void", "", ""],
      ["resetAfter", "number", "2200", "Milliseconds. 0 stays open"],
    ],
    differs: [
      "A tick in the hand for every tooth of the rail.",
      "From right to left it is pushed to the left.",
      "With a screen reader it is one press.",
    ],
  },
  "rocker-switch": {
    title: "Rocker switch",
    about: "The mains switch of a machine: two faces on one axle, in a frame.",
    group: "feel",
    props: [
      ["label, hint", "string", "", ""],
      ["checked, defaultChecked, onCheckedChange", "", "", ""],
      ["tone", "red | navy | teal | yellow | cream | ink", "ink", "The paint"],
    ],
    differs: ["The phone answers in the hand at the moments where the web makes a sound."],
  },
  "toggle-switch-3d": {
    title: "Slide switch",
    about: "A ribbed cap in a deep slot. Press it or push it over.",
    group: "feel",
    props: [
      ["label", "string", "", ""],
      ["checked, defaultChecked, onCheckedChange", "", "", ""],
      ["tone", "teal | red | navy | yellow", "teal", "The floor behind the cap"],
    ],
    differs: [
      "The phone answers in the hand at the moments where the web makes a sound.",
      "`label` has to be there, because a phone has nothing else to read aloud.",
    ],
  },
  "roll-stepper": {
    title: "Roll stepper",
    about: "A counter like the one on a water meter. Hold a button and it runs.",
    group: "feel",
    props: [
      ["label", "string", "", "What is counted"],
      ["value, defaultValue, onValueChange", "", "", ""],
      ["min, max", "number", "0, 999", ""],
    ],
    differs: ["A tick for each number, and a knock at both ends."],
  },
  "ratchet-dial": {
    title: "Ratchet dial",
    about: "A cast handwheel on a flange. It drops into each notch and knocks at both ends.",
    group: "feel",
    props: [
      ["label, unit", "string", "", ""],
      ["value, defaultValue, onValueChange", "", "", ""],
      ["min, max, step", "number", "0, 10, 1", ""],
      ["tone", "red | navy | yellow | teal", "red", ""],
    ],
    differs: [
      "A page does not scroll while a finger is on the wheel. Leave room beside it.",
      "The phone answers in the hand at the moments where the web makes a sound.",
    ],
  },
  "drum-picker": {
    title: "Drum picker",
    about: "Drums in a housing, for a time, a date or a size. Throw one and it runs out.",
    group: "feel",
    props: [
      ["columns", "{ id, label, options, wide? }[]", "", ""],
      ["value, defaultValue, onValueChange", "Record<id, string>", "", ""],
    ],
    differs: [
      "A page does not scroll while a finger is on a drum.",
      "The phone answers in the hand at the moments where the web makes a sound.",
    ],
  },
  "stamp-pad": {
    title: "Stamp pad",
    about: "Yes or no as it is done at a desk: the stamp comes down and leaves its mark.",
    group: "feel",
    props: [
      ["options", "{ value, label, mark, tone? }[]", "", ""],
      ["value, defaultValue, onValueChange", "", "", ""],
      ["by, on", "string", "", "Who and when, under the mark"],
    ],
    differs: [
      "The blow is felt in the hand.",
      "The ink has specks where the web draws noise over it.",
    ],
  },
  "input-group": {
    title: "Input group",
    about: "A field with an icon, a unit or a button inside its line.",
    group: "form",
    differs: [
      "Names are read from `accessibilityLabel`.",
      "`InputGroup` takes `invalid`, `disabled` and `readOnly` too, for a control of your own inside it. `InputGroupInput` tells it by itself.",
    ],
  },
  "number-field": {
    title: "Number field",
    about: "A number with steps. Hold one to go on.",
    group: "form",
    props: [["unit", "string", "", "Stands behind the number"]],
    differs: [
      "Arrow keys, Shift, Home and End work in a browser only. A screen reader swipes up and down.",
      "The number is written as it is, without the grouping of a language, and there is no `format`. A comma is read as a point.",
    ],
  },
  "otp-field": {
    title: "OTP field",
    about: "The code from a message. It can be pasted whole, and a phone offers it by itself.",
    group: "form",
    props: [
      ["length", "number", "6", ""],
      ["split", "number", "", "A dash after so many"],
      ["onValueComplete", "(value: string) => void", "", "When the last character is there"],
    ],
    differs: [
      "One field lies over the boxes, so a screen reader hears one code and not one box after the other.",
      "The caret stays at the end: a character is changed by taking away back to it.",
    ],
  },
  slider: {
    title: "Slider",
    about: "One thumb, or two when the value is a pair.",
    group: "form",
    props: [
      ["label", "string", "", "Above it, or only read aloud"],
      ["showValue", "boolean", "true", ""],
      ["thumbLabels", "[string, string]", "Least, Most", "Names of the two thumbs"],
    ],
    differs: [
      "Drag sideways or tap the track. A finger that goes up or down scrolls the page.",
      "Keys work in a browser only. A screen reader swipes up and down.",
      "Across only, not upright.",
    ],
  },
  toggle: {
    title: "Toggle",
    about: "On or off, such as bold in an editor.",
    group: "action",
    props: [["size", "sm | default", "default", ""]],
    differs: [
      "`onPress` instead of `onClick`.",
      "A phone screen reader says selected, not pressed.",
    ],
  },
  "toggle-group": {
    title: "Toggle group",
    about: "Toggles in a row. One mark slides to the one that is on.",
    group: "action",
    props: [["multiple", "boolean", "false", "More than one can be on"]],
    differs: ["Arrow keys go between the toggles in a browser only."],
  },
  "button-group": {
    title: "Button group",
    about: "Buttons that belong together, with one line between them.",
    group: "action",
    props: [["orientation", "horizontal | vertical", "horizontal", ""]],
    differs: [
      "Its children are `Button` or `IconButton` themselves, not wrapped in something else.",
    ],
  },
  toolbar: {
    title: "Toolbar",
    about:
      "Tools in a row. In a browser they are one stop for Tab, and the arrows go between them.",
    group: "action",
    props: [["pressed", "boolean", "", "On ToolbarButton: for a tool that stays on"]],
    differs: ["A phone has no Tab and no arrows. A screen reader swipes from tool to tool."],
  },
  combobox: {
    title: "Combobox",
    about: "A long list you can type in: one, several as chips, or from a server.",
    group: "choice",
    props: [
      ["multiple", "boolean", "false", "Several, shown by ComboboxChips"],
      ["filter", "function | null", "contains", "null when a server filters"],
    ],
    differs: [
      "The field is pressed and a sheet opens, with the search field above the choices.",
      "Arrows and Enter go through the choices in the search field, in a browser or with a keyboard. Arrow down on the closed field does not open it.",
      "The text in the search field cannot be set from outside (`inputValue`). `ComboboxContent` takes `title` for the sheet.",
    ],
  },
  autocomplete: {
    title: "Autocomplete",
    about: "Free text with help. What is typed counts, the list only suggests.",
    group: "choice",
    differs: [
      "The suggestions open in the page under the field and push down what follows, instead of lying over it.",
      'On a phone, the scroll view around it needs `keyboardShouldPersistTaps="handled"`, or the first press only closes the keyboard.',
    ],
  },
  "time-field": {
    title: "Time field",
    about: "Hours and minutes: typed in a browser, on two drums on a phone.",
    group: "time",
    props: [
      ["zone", "string", "", "Stands behind it"],
      ["step", "number", "60", "In seconds. 900 goes by quarters"],
    ],
    differs: [
      '`onValueChange` gets "HH:MM".',
      "Always 24 hours, whatever the language of the device.",
      "A time outside `min` and `max` is marked wrong. There is no seconds column.",
    ],
  },
  form: {
    title: "Form",
    about: "Checks its fields, goes to the first wrong one and takes errors from a server.",
    group: "form",
    props: [
      ["errors", "Record<string, string>", "", "Errors by name of the field, from your server"],
      ["onFormSubmit", "(values) => void", "", "When nothing is wrong"],
    ],
    differs: [
      "A phone has no form and no `ValidityState`. Each question is a `FormField` with `name`, its rules (`required`, `pattern`, `minLength`, `maxLength`, `validate`) and `messages`.",
      "`FormField` gives its child `value`, `set` and `input` to spread on an `Input`, and shows the error itself.",
      "`FormSubmit` instead of a button of type submit. The return key of the keyboard sends too.",
      "Only a text field gets the focus when it is wrong, and the page does not scroll to it by itself.",
    ],
  },
  tag: {
    title: "Tag",
    about: "Something a person put there and can take away.",
    group: "data",
    props: [
      ["onRemove", "() => void", "", "Shows the cross"],
      ["TagList", "", "", "Round tags that come and go. Give each a key"],
    ],
    differs: ["On Android the touch of the small cross does not reach past the edge of the tag."],
  },
  "alert-dialog": {
    title: "Alert dialog",
    about: "Asks before something that cannot be undone. A finger beside it does not close it.",
    group: "overlay",
    props: [
      ["title", "string", "", ""],
      ["action", "string", "", "Say what happens: Delete order"],
      ["onAction", "() => void", "", ""],
      ["danger", "boolean", "false", ""],
    ],
    differs: [
      "`onPress` instead of `onClick` on the trigger.",
      "A press beside it makes it give a little. The back button of Android and Escape close it, as on the web.",
    ],
  },
  popover: {
    title: "Popover",
    about: "A little more beside a button.",
    group: "overlay",
    props: [
      [
        "side",
        "top | right | bottom | left",
        "bottom",
        "Goes to the other side when there is no room",
      ],
      ["align", "start | center | end", "center", ""],
      ["sideOffset", "number", "8", ""],
    ],
    differs: [
      "It opens in a window of its own, also in a browser.",
      "Left and right need room beside the button. On a narrow screen it opens below.",
    ],
  },
  tooltip: {
    title: "Tooltip",
    about: "Names a control. Never the only place for something needed.",
    group: "overlay",
    props: [
      ["label", "ReactNode", "", ""],
      ["keys", "string", "", "The keys that do the same"],
      ["delay", "number", "350", "Milliseconds, in a browser"],
    ],
    differs: [
      "In a browser it opens on the mouse and the keyboard. On a phone it opens on a long press and goes after two seconds.",
      "On a phone a long press shows the name and does not press the control.",
      "The child has to take `onLongPress`, `onHoverIn` and `onFocus`, as a `Button` does. It is drawn in a `View` of its own.",
    ],
  },
  "preview-card": {
    title: "Preview card",
    about: "What is behind a link, for those who rest the mouse on it or press it long.",
    group: "overlay",
    differs: [
      "On a phone it opens on a long press at the finger, and a tap follows the link.",
      "`PreviewCardTrigger` is a piece of text, so it can stand in a sentence. It is as high as its letters, not 44 points.",
      "Put `PreviewCardContent` beside the sentence, not inside its `Text`.",
    ],
  },
  "context-menu": {
    title: "Context menu",
    about: "The menu of the right mouse button, or of a long press.",
    group: "overlay",
    differs: [
      "A screen reader opens it with the action Open menu. In a browser Enter or Shift F10 opens it from the keyboard.",
      "`keys` on a line shows in a browser only.",
    ],
  },
  menubar: {
    title: "Menubar",
    about: "File, Edit, View.",
    group: "overlay",
    differs: [
      "Each menu opens on a press and has to close before the next opens. The mouse or an arrow key does not move an open menu on.",
      "`keys` on a line shows in a browser only.",
      "Name it with `accessibilityLabel`, where the web takes `aria-label`.",
    ],
  },
  "navigation-menu": {
    title: "Navigation menu",
    about: "The first row of a site, with links under a word.",
    group: "nav",
    props: [
      ["value, onValueChange", "string | null", "", "The word whose panel is open"],
      ["current", "boolean", "false", "On NavigationMenuLink: this is the page"],
    ],
    differs: [
      "On a phone a panel opens on a press, in a window of its own: close it before pressing the next word. In a browser the mouse opens it and it slides along.",
      "A phone opens `href` outside the app. Give `onPress` to go to a screen of your own.",
      "Items have to stand straight inside `NavigationMenu`.",
    ],
  },
  command: {
    title: "Command palette",
    about: "Every page and action from one field.",
    group: "overlay",
    props: [
      ["groups", "{ label, items }[]", "", "items: label, icon, keys, words, run"],
      ["open, onOpenChange", "", "", ""],
      ["hotkey", "boolean", "true", "Ctrl K and Command K, in a browser"],
    ],
    differs: [
      "A phone has no Ctrl K: open it from a button. It has a cross where the web shows Esc.",
      "The search matches a part of the words, without regard to case. Marks on letters have to match.",
    ],
  },
  "user-menu": {
    title: "User menu",
    about: "A face that opens a menu with the name, what can be done and the way out.",
    group: "overlay",
    props: [
      ["name, email", "string", "", "Shown at the top of the menu"],
      ["src, status", "string, online | away", "", "Of the avatar"],
      ["UserMenuSignOut", "MenuItem", "", "The last line. Other lines are menu items"],
    ],
    differs: ["`style` instead of `className`, `onPress` instead of `onClick`."],
  },
  "theme-switcher": {
    title: "Theme switcher",
    about: "Light, dark, or as the phone has it. The app keeps and paints the choice.",
    group: "choice",
    props: [
      ["value, defaultValue", "light | dark | system", "system", ""],
      ["onValueChange", "(theme) => void", "", "What was chosen"],
      ["useResolvedTheme", "(theme) => light | dark", "", "Follows the phone on system"],
      ["iconOnly", "boolean", "false", "Only the pictures"],
    ],
    differs: [
      "No `name`: there are no HTML forms.",
      "Once the app has set light or dark with `setLook`, the phone reports that until the app goes back to system.",
    ],
  },
  kbd: {
    title: "Kbd",
    about: "A key.",
    group: "action",
    differs: ["A phone has no keys to press, so show it only where a keyboard is likely."],
  },
  "copy-button": {
    title: "Copy button",
    about: "Copies text, shows a tick and says so. Says so too when the clipboard will not.",
    group: "action",
    props: [
      ["text", "string | () => string", "", "What goes to the clipboard"],
      ["label", "string", "Copy", "The name when it is only a picture"],
      ["copiedLabel, failedLabel", "string", "Copied, Could not copy", "Read out after the press"],
      ["rest", "number", "1600", "How long the tick or the cross stays, ms"],
      ["onCopy, onCopyError", "(text) => void, (error) => void", "", ""],
    ],
    differs: ["Needs `expo-clipboard`."],
  },
  "code-block": {
    title: "Code block",
    about: "Code or a log with line numbers, long lines wrapped or not, and a key that copies it.",
    group: "data",
    props: [
      ["code, label", "string", "", "The text, and the name of the file or the log"],
      ["lineNumbers", "boolean", "true", ""],
      ["start", "number", "1", "The number of the first line"],
      ["lineTone", "(line, number) => tone", "", "error, warning or success behind a line"],
      ["wrap, defaultWrap, onWrapChange", "boolean", "false", "Whether long lines break"],
      ["actions", "ReactNode", "", "More keys in the head"],
    ],
    differs: [
      "`style={{ maxHeight }}` instead of a class.",
      "On a phone text is selected one line at a time. The copy key takes all of it.",
      "Every line is drawn at once, so it is not for a very long log.",
    ],
  },
  "diff-view": {
    title: "Diff view",
    about: "How one text became another, by line and by word, in one column or side by side.",
    group: "data",
    props: [
      ["before, after, label", "string", "", "The two texts and what they are"],
      ["view, defaultView, onViewChange", "unified | split", "unified", ""],
      ["context", "number", "3", "Unchanged lines kept round a change; the rest folds away"],
    ],
    differs: [
      "Side by side scrolls sideways on a phone.",
      "It is not a table: a screen reader on a phone reads line by line, with Added or Removed before it.",
      "On a phone text is selected one line at a time.",
    ],
  },
  calendar: {
    title: "Calendar",
    about: "Days as a grid. One day, several, or from and to.",
    group: "time",
    props: [
      ["mode", "single | multiple | range", "single", ""],
      ["selected, onSelect", "Date | Date[] | DateRange", "", ""],
      ["disabled", "Matcher | Matcher[]", "", "Days that cannot be chosen"],
      ["month, defaultMonth, onMonthChange", "Date", "", "The month shown"],
      ["weekStartsOn", "0 | 1", "1", ""],
    ],
    differs: [
      "Written for the phone, without react-day-picker: only the props listed here and `showOutsideDays`, `numberOfMonths`, `required`, `today` and `autoFocus`. `classNames`, `components` and other props of react-day-picker are not there; `style` is.",
      "Arrow keys, Home, End and Page Up and Down work in a browser. A screen reader on a phone walks the days one by one.",
    ],
  },
  "date-picker": {
    title: "Date picker",
    about: "One day, or from and to with the usual ranges above the days.",
    group: "time",
    props: [
      ["value, onValueChange", "Date | DateRange", "", ""],
      ["presets", "{ label, range }[]", "7, 30, 90 days", "On DateRangePicker"],
      ["disabledDays", "Matcher", "", "On DatePicker"],
      ["placeholder, disabled, invalid, locale", "", "", ""],
    ],
    differs: [
      "The days open in a sheet from below, not in a popover at the field. The ranges stand above the days.",
      "`accessibilityLabel` instead of `aria-label`, or put it in a `Field` with a `FieldLabel`. `style` instead of `className`.",
    ],
  },
  "month-calendar": {
    title: "Month calendar",
    about: "A month with its events, with more behind +n.",
    group: "time",
    props: [
      ["events", "CalendarEvent[]", "", "id, title, date, end and tone of each"],
      ["month, defaultMonth, onMonthChange", "Date", "", "The month shown"],
      ["weekStart", "monday | sunday", "monday", ""],
      ["max", "number", "3", "Lines of events in a day"],
      ["onDaySelect, onEventSelect", "function", "", ""],
    ],
    differs: [
      "Under 560 points wide a day shows the number of its events; they open in a sheet. Wider, the names stand in the days and +n opens the same sheet instead of a popover.",
      "The keys work in a browser. `style` instead of `className`.",
    ],
  },
  gantt: {
    title: "Gantt",
    about: "Tasks over days, moved by dragging a bar.",
    group: "time",
    props: [
      ["tasks, onTasksChange", "Task[]", "", "id, name, start, end and tone of each"],
      ["label", "string", "", ""],
      ["dayWidth", "number", "32", "Points of one day"],
      ["today", "Date", "", ""],
      ["disabled", "boolean", "false", ""],
    ],
    differs: [
      "A finger that moves sideways on a bar takes the bar; beside the bars the days scroll.",
      "A screen reader moves a bar with its actions, a day or a week. The arrow keys, Page Up and Down and Escape work in a browser.",
      "From right to left the days run from right to left. `style` instead of `className`.",
    ],
  },
  heatmap: {
    title: "Heatmap",
    about: "A year of days, each square larger and darker the more was done.",
    group: "time",
    props: [
      ["label", "string", "", ""],
      ["days", "Record<string, number>", "", "By dates like 2026-03-04"],
      ["end", "string", "", "The last day"],
      ["weeks", "number", "53", ""],
      ["steps, unit, weekStart, locale, onPick", "", "", ""],
    ],
    differs: [
      "There is no hover: a press picks a day and the line below says it. A square is smaller than 44 points, so the whole grid takes the press.",
      "A screen reader has the grid as one control that it moves a day or a week, not a cell for each day.",
      "The squares grow when they are drawn, not when they come into view. `style` instead of `className`.",
    ],
  },
  "file-item": {
    title: "File item",
    about: "A file with its kind, its size and how far it is.",
    group: "time",
    props: [
      ["name", "string", "", "The ending picks the icon"],
      ["size", "number", "", "Bytes"],
      ["progress", "number", "", "Below 100 shows a line"],
      ["note, error", "string", "", ""],
      ["onRemove", "() => void", "", ""],
      ["href", "string", "", "A press on the name opens it"],
      ["action", "ReactNode", "", ""],
    ],
    differs: [
      "`href` opens the address with whatever the phone has for it; it does not download.",
      "`style` instead of `className`.",
    ],
  },
  "file-upload": {
    title: "File upload",
    about: "Press it to choose files. It says which files it refused and why.",
    group: "time",
    props: [
      [
        "onFiles",
        "(files: PickedFile[]) => void",
        "",
        "name, size, type, uri and in a browser file",
      ],
      ["onRefused", "(refused) => void", "", ""],
      ["accept", "string", "", "As on an input: .pdf, image/*"],
      ["maxSize", "number", "", "Bytes"],
      ["multiple, disabled, title, note", "", "", ""],
    ],
    differs: [
      "A press opens the document picker of the phone (`expo-document-picker`). Files can be dropped on it only in a browser.",
      "`onFiles` gives `PickedFile` objects with a `uri`, not `File` objects.",
      "The picker of a phone filters by media type. With an ending it does not know it shows every file, and what does not fit is refused afterwards.",
    ],
  },
  "upload-dock": {
    title: "Upload dock",
    about: "Running uploads and jobs with how far they are, to stop, try again or fold away.",
    group: "message",
    props: [
      ["jobs", "Job[]", "", "id, name, status, progress, note and error of each"],
      ["onCancel, onRetry, onRemove", "(job) => void", "", "A key appears for each one you give"],
      ["open, defaultOpen, onOpenChange", "boolean", "true", "Folded or not"],
      ["title", "string", "Uploads", ""],
    ],
    differs: ["A job that is taken out goes at once. `style` instead of `className`."],
  },
  "file-preview": {
    title: "File preview",
    about: "A picture or text shown where it is, and a way to open or download the rest.",
    group: "data",
    props: [
      ["src, name", "string", "", "Where the file is, and what it is called"],
      ["type", "string", "", "Media type. Without it the ending of the name decides"],
      ["size", "number", "", "In bytes"],
      ["text", "string", "", "Words of a text file, else fetched from src"],
      ["onDownload", "() => void", "", "Takes the place of the download"],
      ["FilePreviewHeader, FilePreviewBody, FilePreviewDownload", "", "", "Put in only some"],
    ],
    differs: [
      "On iOS and Android there is no player for video or sound and no view for PDF: the part says so and offers to open the file. In a browser all three work as on the web.",
      "On a phone the button says Open and hands the address to the system. A `data:` address cannot be handed over, so the button is off unless you give `onDownload`.",
    ],
  },
  "color-picker": {
    title: "Colour picker",
    about: "One colour by swatch, hex digits or an area of hue and saturation.",
    group: "form",
    props: [
      ["value, defaultValue, onValueChange", "#rrggbb", "#3366cc", ""],
      ["swatches", "{ value, label }[]", "", "Ready colours"],
      ["ColorArea, ColorBrightness, ColorHex, ColorSwatches", "", "", "Put in only some"],
      ["disabled", "boolean", "false", ""],
    ],
    differs: [
      "A screen reader moves the area with its actions: hue in steps of ten, saturation too. The keys work in a browser.",
      "`style` instead of `className`.",
    ],
  },
  table: {
    title: "Table",
    about: "Rows and columns with a head that stays and a box that scrolls.",
    group: "data",
    props: [
      ["label", "string", "", "Read aloud"],
      ["inset", "number", "card padding", "Room before the first and after the last column"],
      ["stickFirst", "boolean", "false", "The first column stays while the rest scrolls sideways"],
    ],
    differs: [
      "`TableRow` instead of `<tr>`, also in the head and the footer.",
      "Columns take their width from the words in them. For a cell that holds something else, give `width`.",
      "A table wider than the screen scrolls sideways. Give the table `style={{ maxHeight }}` to keep the head while it scrolls down.",
      "On a phone a screen reader reads cell by cell, each text with the name of its column. It has no table commands.",
      "`stickFirst` does not hold the column from right to left. Rows do not light up under a mouse.",
    ],
  },
  "data-table": {
    title: "Data table",
    about: "Rows that sort, can be chosen, open and come in numbered pages.",
    group: "data",
    props: [
      ["size", "number", "10", "Rows on a page"],
      ["boxStyle", "ViewStyle", "", "Of the box that scrolls"],
    ],
    differs: [
      "A column takes `width` where the web takes `className`.",
      "The choice of rows on a page is left out on a narrow screen, as on the web.",
      "Rows do not glide to their new place when sorted.",
    ],
  },
  "description-list": {
    title: "Description list",
    about: "Facts with their names, in one to three columns.",
    group: "data",
    props: [["columns", "1 | 2 | 3", "1", "Beside each other where there is room"]],
    differs: ["Each fact in words is read with its name in one go."],
  },
  stat: {
    title: "Stat",
    about: "One number that matters, with its change and whether that is good.",
    group: "data",
    differs: ["A new figure slides in as a whole, not digit by digit."],
  },
  timeline: {
    title: "Timeline",
    about: "What happened, on one line.",
    group: "data",
    differs: ["`title` given as words is drawn for you; anything else is drawn as it is."],
  },
  tree: {
    title: "Tree",
    about: "Folders in folders, by touch, keys or screen reader.",
    group: "data",
    differs: [
      "A screen reader on a phone has actions to open and close a folder, and hears the level.",
      "The keys work in a browser only.",
    ],
  },
  chart: {
    title: "Chart",
    about: "Bars, lines, areas, a ring, ranked bars and a sparkline.",
    group: "data",
    differs: [
      "`color` is `chart-1` to `chart-5` or a colour of the theme, not a CSS variable.",
      "A finger on the chart, or a mouse over it, shows the numbers. They stay until another place is touched.",
      "A screen reader hears the numbers as one sentence, not as a table.",
      "The plot runs from left to right in every language.",
      "Drawn with react-native-svg.",
    ],
  },
  meter: {
    title: "Meter",
    about: "How full something is.",
    group: "data",
    differs: ["Without `valueText` it shows the share between `min` and `max` in percent."],
  },
  "filter-bar": {
    title: "Filter bar",
    about: "The filters that are on, a button to add one and one to clear them.",
    group: "data",
    differs: [
      "`onPress` instead of `onClick`.",
      "The menu opens at the button as a window over the app.",
    ],
  },
  "column-chooser": {
    title: "Column chooser",
    about: "Which columns are shown, and in what order.",
    group: "data",
    differs: [
      "A row is dragged by its grip only. A screen reader moves it with the actions Move up and Move down.",
    ],
  },
  "editable-table": {
    title: "Editable table",
    about: "Cells changed where they stand, rows put in order, rows in groups.",
    group: "data",
    differs: [
      "A phone has no escape key: leaving a cell keeps what is typed, unless it is not a number where one is needed.",
      "A finger carries a row within the page that is shown. To another page it goes with the keys or a screen reader.",
      "From right to left the first column does not stay while the rest scrolls sideways.",
      "Rows do not glide to their new place.",
    ],
  },
  carousel: {
    title: "Carousel",
    about: "Slides that snap into place, by swipe, drag, buttons, numbers or arrow keys.",
    group: "data",
    props: [
      ["label", "string", "", "Read out as the name of the carousel"],
      ["index, defaultIndex, onIndexChange", "number", "0", "The slide in view"],
      ["loop", "boolean", "false", "From the last on to the first"],
      ["autoplay", "number", "0", "Milliseconds on each slide"],
      ["CarouselSlide size", "number", "1", "Part of the box it fills"],
    ],
    differs: [
      "Slides are moved by a finger or the mouse, not scrolled, so the wheel and the trackpad do nothing. A slide takes `size` where the web takes a class. It waits under the mouse and with the focus inside only in a browser; with less movement asked for it does not move by itself. The highlight of the numbers does not glide.",
    ],
  },
  gallery: {
    title: "Gallery",
    about: "Pictures and videos in a grid that open large.",
    group: "data",
    props: [
      ["label, items", "string, MediaItem[]", "", "Its name, and src, alt, type, caption of each"],
      ["size", "number", "", "Numbered pages of this many items"],
      ["page, defaultPage, onPageChange", "number", "1", ""],
      ["noun", "string", "items", "What the pages count"],
    ],
    differs: ["On a phone a video without a `poster` or `thumb` has a plain tile."],
  },
  lightbox: {
    title: "Lightbox",
    about: "One picture or video over the page, with zoom, pan, download and caption.",
    group: "overlay",
    props: [
      ["items", "MediaItem[]", "", "src, alt, type, caption, poster, name"],
      ["index, defaultIndex, onIndexChange", "number", "0", "Which one is shown"],
      ["loop", "boolean", "false", "From the last on to the first"],
      ["open, defaultOpen, onOpenChange", "boolean", "false", ""],
    ],
    differs: [
      "A phone has no video player here: it shows the poster and opens the video in the player of the phone. Download opens the address on a phone, and is left out for a `data:` one. A double tap zooms where the web takes a double click. A screen reader goes on with the Previous and Next buttons.",
    ],
  },
  "image-compare": {
    title: "Image compare",
    about: "Two pictures over each other, with a line to pull between them.",
    group: "data",
    props: [
      ["before, after", "{ src, alt, label? }", "", "The two pictures"],
      ["value, defaultValue, onValueChange", "number", "50", "How much of the first one shows"],
      ["label", "string", "Compare the two pictures", ""],
      ["disabled", "boolean", "false", ""],
    ],
    differs: [
      "A screen reader moves the line in steps of 10. From right to left the first picture shows from the right.",
    ],
  },
  "chat-bubble": {
    title: "Chat bubble",
    about: "One message, yours or theirs, and someone who is writing.",
    group: "message",
    props: [
      ["mine", "boolean", "false", ""],
      ["first", "boolean", "true", "Starts a run of the same person"],
      ["state", "sent | read", "", ""],
    ],
    differs: [],
  },
  "chat-composer": {
    title: "Chat composer",
    about: "A box that grows, sends on Enter and holds attached files.",
    group: "message",
    props: [
      ["onSend", "({ text, files }) => unknown", "", "A promise is waited for"],
      ["value, defaultValue, onValueChange", "string", "", ""],
      ["files, defaultFiles, onFilesChange", "Attachment[]", "", "name, uri, size, mimeType"],
      ["accept", "string", "", "Kinds of files, by MIME type"],
      ["attach", "boolean", "true", ""],
      ["disabled", "boolean", "false", ""],
    ],
    differs: [
      "A file is `{ name, uri, size, mimeType }` from the file picker of the phone, not a `File`. On a phone Return starts a line and the button sends; Enter sends only in a browser.",
    ],
  },
  comment: {
    title: "Comment",
    about: "A remark under a piece of work, with replies inside it.",
    group: "message",
    props: [["replies", "ReactNode", "", ""]],
    differs: [],
  },
  reactions: {
    title: "Reactions",
    about: "A key for each reaction with its count, and a small picker to add one.",
    group: "message",
    props: [
      ["reactions, onReactionsChange", "Reaction[]", "", "emoji, count and mine of each"],
      ["choices", "ReactionChoice[]", "REACTIONS", "What the picker offers"],
      ["disabled", "boolean", "false", ""],
    ],
    differs: ["A count changes at once, without turning over."],
  },
  "notification-list": {
    title: "Notification list",
    about: "Notices by day, read or not, in numbered pages.",
    group: "message",
    props: [
      ["items, onItemsChange", "Notice[]", "", "id, title, text, at, read and icon of each"],
      ["onOpen", "(item) => void", "", "A line was pressed"],
      ["size", "number", "10", "Lines on a page"],
      ["now", "Date", "", "What counts as today"],
      ["empty", "ReactNode", "", "When there is nothing"],
    ],
    differs: ["The days are named in English."],
  },
  "sortable-list": {
    title: "Sortable list",
    about: "Lines put in order by dragging, or with space and the arrows.",
    group: "data",
    props: [
      ["items, onItemsChange", "Item[]", "", "The lines, and the lines in their new order"],
      ["itemId, itemName", "(item) => string", "", "Which one it is, and what is read out"],
      ["size", "number", "", "Numbered pages of this many lines"],
      ["disabled", "boolean", "false", ""],
    ],
    differs: [
      "A line is dragged by its grip only, also with a mouse. A line on the way shows where it will go, and the others move when it is let go. The page does not scroll along with it. A screen reader has Move up and Move down.",
    ],
  },
  kanban: {
    title: "Kanban board",
    about: "Cards in columns, moved within and between them by mouse, finger or keys.",
    group: "data",
    props: [
      ["columns, onColumnsChange", "KanbanColumn[]", "", "id, title, limit and cards of each"],
      ["cardName", "(card) => string", "", "What is read out"],
      ["empty", "ReactNode", "No cards", "In a column with nothing"],
      ["disabled", "boolean", "false", ""],
    ],
    differs: [
      "A card is dragged by its grip only. A line shows where it will go, and the board scrolls sideways along with it, but a column and the page do not scroll along. A screen reader has actions to move it up, down and to the next column.",
    ],
  },
  bento: {
    title: "Bento grid",
    about: "Tiles of different sizes that follow the room they get, and can be rearranged.",
    group: "layout",
    props: [
      ["items", "{ id, name, cols?, rows? }[]", "", "cols 1, 2 or 4; rows 1 or 2"],
      ["onItemsChange", "(items, move) => void", "", "With it the tiles can be moved"],
    ],
    differs: [
      "A tile is dragged by its grip only. A ring shows the place it will take, and the others move when it is let go. What is in a tile keeps its own height and does not stretch to fill it.",
    ],
  },
  collapsible: {
    title: "Collapsible",
    about: "A part that opens under its own button.",
    group: "layout",
    props: [
      ["open, defaultOpen, onOpenChange", "boolean, boolean, (open) => void", "closed", ""],
      ["disabled", "boolean", "false", ""],
    ],
    differs: [
      "The room opens at once and the words fade in, where the web grows the height.",
      "What is closed is not kept in the tree.",
    ],
  },
  breadcrumb: {
    title: "Breadcrumb",
    about: "Where this page is. On a phone only the page above stands before it.",
    group: "nav",
    props: [["items", "{ label, href?, onPress?, render? }[]", "", "The last one is this page"]],
    differs: [
      "Take `onPress` to go through a router. A phone hands `href` to the system.",
      "A screen reader hears the current page as selected on a phone.",
    ],
  },
  link: {
    title: "Link",
    about: "A link in text.",
    group: "action",
    props: [
      ["href, onPress", "string, (e) => void", "", "preventDefault() keeps it from following href"],
      ["external, quiet", "boolean", "false", ""],
    ],
    differs: [
      "Like `Text` it takes the letters of the words around it.",
      "A phone hands `href` to the system.",
      "There is no hover: the line shows under a finger.",
      "A link in a line of text is as high as the line, not 44 points.",
    ],
  },
  sidebar: {
    title: "Sidebar",
    about:
      "The pages of an app at the side. It folds to icons when wide, and is a drawer on a phone.",
    group: "nav",
    props: [
      ["defaultNarrow", "boolean", "false", "On SidebarProvider"],
      ["icon, active, badge", "ReactNode, boolean, ReactNode", "", "On a SidebarItem"],
      ["href, onPress, render", "string, (e) => void, ReactElement", "", "On a SidebarItem"],
    ],
    differs: [
      "The provider fills the room it is given. It is not as high as the screen by itself.",
      "The drawer of a phone has a close button, and a finger can push it back.",
      "Names of folded pages show under a mouse, or on a long press.",
    ],
  },
  "scroll-area": {
    title: "Scroll area",
    about: "The phone's own scrolling with a thin bar.",
    group: "layout",
    props: [
      ["label", "string", "", "Names the part"],
      ["horizontal", "boolean", "false", "Scrolls sideways"],
    ],
    differs: [
      "One direction at a time: say `horizontal` for sideways.",
      "The bar shows while it moves, and cannot be pulled.",
    ],
  },
  separator: {
    title: "Separator",
    about: "A line, with a word in it if you like.",
    group: "layout",
    props: [
      ["label", "string", "", ""],
      ["orientation", "horizontal | vertical", "horizontal", ""],
    ],
    differs: ["A vertical one needs a row with a height."],
  },
  "save-bar": {
    title: "Save bar",
    about: "Stands at the foot of the page while something is unsaved, and says how saving went.",
    group: "message",
    props: [
      ["state", "clean | unsaved | saving | saved | failed", "", "clean takes it away"],
      ["onSave, onDiscard", "() => void", "", "Without onDiscard there is no second button"],
      ["messages", "Partial<Record<SaveState, string>>", "", "Other words for a state"],
      ["saveLabel, retryLabel, discardLabel", "string", "", ""],
    ],
    differs: [
      "A phone has no sticky: put it under the part that scrolls. In a browser it sticks.",
      "When saved the button shows a check.",
    ],
  },
  "bottom-bar": {
    title: "Bottom bar",
    about:
      "The places of an app at the foot of a phone, clear of the home line, with numbers waiting.",
    group: "nav",
    props: [
      ["fixed", "boolean", "true", "false to place it yourself"],
      ["safe", "boolean", "as fixed", "Keeps clear of the home line"],
      ["icon, active", "ReactNode, boolean", "", "On a BottomBarItem"],
      ["badge, badgeLabel", "number, string", "new", "A number waiting there"],
      ["href, onPress, render", "string, (e) => void, ReactElement", "", "On a BottomBarItem"],
    ],
    differs: [
      "The mark glides when the items are its direct children.",
      "`safe` is new: the web always keeps clear of the home line.",
    ],
  },
  resizable: {
    title: "Resizable panels",
    about: "Panels whose border can be pulled, with a finger, the mouse or the arrows.",
    group: "layout",
    props: [
      ["defaultSize, minSize, maxSize", "string | number", "", "On ResizablePanel"],
      ["orientation", "horizontal | vertical", "horizontal", "On ResizableGroup"],
      ["onLayoutChange", "(sizes: number[]) => void", "", "Parts of a hundred"],
    ],
    differs: [
      "A handle moves only the two panels beside it.",
      "No collapsible panels, saved layouts or imperative handles.",
      "`onLayoutChange` gives a list in the order of the panels, not by their ids.",
      "A screen reader moves a handle in steps of 5 parts of a hundred.",
    ],
  },
  "loader-dots": {
    title: "Pipe ends loader",
    about: "Three pipe ends that hop in turn.",
    group: "message",
    props: [
      ["size", "sm | default | lg | xl | number", "default", "A number is its width"],
      ["tone", "text | theme", "text", "One colour, or those of the theme"],
      ["speed", "number", "1", "2 is twice as fast"],
    ],
    differs: [
      "`color` and a number for `size` instead of class names.",
      "With less movement it stands still and breathes.",
    ],
  },
  "loader-fitting": {
    title: "Fittings loader",
    about: "A straight pipe that becomes an elbow, a tee and a valve.",
    group: "message",
    props: [
      ["size", "sm | default | lg | xl | number", "default", "A number is its width"],
      ["tone", "text | theme", "text", "One colour, or those of the theme"],
      ["speed", "number", "1", "2 is twice as fast"],
    ],
    differs: [
      "`color` and a number for `size` instead of class names.",
      "With less movement it stands still and breathes.",
    ],
  },
  "loader-gauge": {
    title: "Gauge loader",
    about: "A needle coming up to its mark, or pointing at a value.",
    group: "message",
    props: [
      ["size", "sm | default | lg | xl | number", "default", "A number is its width"],
      ["tone", "text | theme", "text", "One colour, or those of the theme"],
      ["speed", "number", "1", "2 is twice as fast"],
      ["value", "number | null", "", "0 to 100. Leave it out while nobody knows"],
    ],
    differs: [
      "`color` and a number for `size` instead of class names.",
      "With less movement it stands still and breathes.",
    ],
  },
  "loader-kawung": {
    title: "Kawung loader",
    about: "The four petals of the kawung batik, turning and opening by twos.",
    group: "message",
    props: [
      ["size", "sm | default | lg | xl | number", "default", "A number is its width"],
      ["tone", "text | theme", "text", "One colour, or those of the theme"],
      ["speed", "number", "1", "2 is twice as fast"],
    ],
    differs: [
      "`color` and a number for `size` instead of class names.",
      "With less movement it stands still and breathes.",
    ],
  },
  "loader-loop": {
    title: "Pipe loop loader",
    about: "Flow going round a loop of pipe with four joints.",
    group: "message",
    props: [
      ["size", "sm | default | lg | xl | number", "default", "A number is its width"],
      ["tone", "text | theme", "text", "One colour, or those of the theme"],
      ["speed", "number", "1", "2 is twice as fast"],
    ],
    differs: [
      "`color` and a number for `size` instead of class names.",
      "With less movement it stands still and breathes.",
    ],
  },
  "loader-nut": {
    title: "Nut loader",
    about: "A nut running along a thread.",
    group: "message",
    props: [
      ["size", "sm | default | lg | xl | number", "default", "A number is its width"],
      ["tone", "text | theme", "text", "One colour, or those of the theme"],
      ["speed", "number", "1", "2 is twice as fast"],
    ],
    differs: [
      "`color` and a number for `size` instead of class names.",
      "With less movement it stands still and breathes.",
    ],
  },
  "loader-wheel": {
    title: "Handwheel loader",
    about: "A handwheel given two good turns.",
    group: "message",
    props: [
      ["size", "sm | default | lg | xl | number", "default", "A number is its width"],
      ["tone", "text | theme", "text", "One colour, or those of the theme"],
      ["speed", "number", "1", "2 is twice as fast"],
    ],
    differs: [
      "`color` and a number for `size` instead of class names.",
      "With less movement it stands still and breathes.",
    ],
  },
  "count-up": {
    title: "Count up",
    about: "A number on wheels, as on a meter. Every wheel rolls to its new digit.",
    group: "data",
    props: [
      ["value, from", "number", "from 0", ""],
      ["format, locale", "", "en", "As for Intl.NumberFormat"],
      ["seconds", "number", "1.4", "How long it rolls"],
      ["size, weight, ink", "", "30, 800, foreground", "The letters"],
      ["onEnd", "() => void", "", ""],
    ],
    differs: [
      "It starts when it is put on the screen, not when it is scrolled into sight.",
      "`size`, `weight` and `ink` instead of a class name.",
      "The top and bottom of a wheel do not fade out.",
      "A format that the engine of the phone does not know, such as a unit on some phones, is written as the phone writes it.",
    ],
  },
  glyph: {
    title: "Glyph",
    about: "Our own icons, outlined and filled.",
    group: "data",
    props: [
      ["icon", "GlyphPaths", "", "From lib/glyphs"],
      ["filled", "boolean", "false", ""],
      ["label", "string", "", "Read aloud"],
      ["size, color", "", "24, foreground", ""],
    ],
    differs: ["`size` and `color` instead of a class name."],
  },
  "drawn-tick": {
    title: "Drawn tick",
    about: "A tick that is drawn from left to right.",
    group: "feel",
    props: [
      ["on", "boolean", "", ""],
      ["size, color", "", "20, foreground", ""],
    ],
    differs: ["`size` and `color` instead of a class name."],
  },
  "press-checkbox": {
    title: "Press checkbox",
    about: "A key in a socket. It goes in when it is chosen and stays in.",
    group: "feel",
    props: [
      ["label", "string", "", ""],
      ["checked, defaultChecked, onCheckedChange", "", "", ""],
      ["tone", "Tone", "teal", ""],
    ],
    differs: [HAPTIC, "It is not a form field of a browser, so it has no `name`."],
  },
  stepper: {
    title: "Stepper",
    about: "Where someone is in a task with a fixed order.",
    group: "nav",
    props: [
      ["steps", "{ label, note? }[]", "", ""],
      ["current", "number", "", "Counted from 0"],
      ["onStep", "(at) => void", "", "Lets people go back"],
    ],
    differs: ["Under 640 points only the step that is on shows its words."],
  },
  "spring-tabs": {
    title: "Spring tabs",
    about: "Tabs in a tray with one painted cap that is pulled from tab to tab.",
    group: "feel",
    props: [
      ["label", "string", "", "Read aloud"],
      ["options", "{ value, label, icon?, badge? }[]", "", ""],
      ["value, defaultValue, onValueChange", "", "", ""],
      ["tone", "navy | red | teal | yellow", "navy", ""],
    ],
    differs: [HAPTIC, "An icon takes the colour and the size by itself."],
  },
  "sound-key": {
    title: "Haptics key",
    about: "One key turns the answer in the hand on and off, three bars set how strong.",
    group: "feel",
    props: [
      ["label", "string", "Haptic feedback", ""],
      ["words", "boolean", "true", "Say it beside the icon"],
    ],
    differs: [
      "It sets the haptics, because the phone parts make no sound.",
      "No provider. The choice is kept where `localStorage` is there, and `restoreFeel()` brings it back at the start.",
      "Light feels like a small tick for everything, strong like a hard knock. Success, warning and error stay as they are.",
    ],
  },
  "tactile-card": {
    title: "Tactile card",
    about: "A slab on springs, for a whole card that is one button.",
    group: "feel",
    props: [
      ["tone", "cream | navy | red | teal | yellow", "navy", "The strip at the edge"],
      ["onPress", "() => void", "", "Without it the card is only a card"],
    ],
    differs: [
      "`onPress` instead of `onClick`.",
      "No mouse, so it does not lean before a press.",
      HAPTIC,
    ],
  },
  "magnetic-pill": {
    title: "Magnetic pill",
    about: "A push-push pill for filters. The first press catches it half way in.",
    group: "feel",
    props: [
      ["selected", "boolean", "false", ""],
      ["tone", "Tone", "navy", ""],
      ["size", "sm | md", "md", ""],
      ["onPress", "() => void", "", ""],
    ],
    differs: [
      "No mouse, so it does not lean toward a pointer.",
      "`onPress` instead of `onClick`.",
      HAPTIC,
    ],
  },
  "bolt-ring": {
    title: "Bolt ring",
    about: "Progress in whole steps, as the bolts of a flange.",
    group: "feel",
    props: [
      ["label", "string", "", ""],
      ["value, max", "number", "max 8", "3 to 16"],
      ["tone", "Tone", "teal", ""],
      ["done", "string", "Done", ""],
    ],
    differs: [HAPTIC, "The number in the middle changes without a turn."],
  },
  "ball-valve": {
    title: "Ball valve",
    about: "A quarter-turn valve in a pipe, with a glass that shows whether something flows.",
    group: "feel",
    props: [
      ["label", "string", "", ""],
      ["hint", "[string, string]", "Shut, Open", "Under the name, and read aloud as the value"],
      ["checked, defaultChecked, onCheckedChange", "", "", ""],
      ["tone", "red | navy | teal | yellow | cream | ink", "yellow", ""],
    ],
    differs: [FELT, "A page does not scroll while a finger turns the lever."],
  },
  "breaker-panel": {
    title: "Breaker panel",
    about: "Settings that are on or off, as breakers, with a main one over them.",
    group: "feel",
    props: [
      ["label", "string", "", "Read aloud"],
      ["breakers, onChange", "", "", ""],
      ["main, onMainChange, mainLabel, mainNote", "", "", ""],
    ],
    differs: [
      FELT,
      "A breaker that trips is also said aloud.",
      "From right to left the handles are thrown to the left.",
    ],
  },
  "code-lock": {
    title: "Code lock",
    about: "A combination lock for a short code. Type it, paste it or turn the wheels.",
    group: "feel",
    props: [
      ["label, right, wrong", "string", "", ""],
      ["length", "number", "4", ""],
      ["check", "(code) => boolean | Promise<boolean>", "", "A check that fails opens nothing"],
      ["onOpen", "(code) => void", "", ""],
    ],
    differs: [
      FELT,
      "Typing uses the number keys of the phone. A finger up or down on a wheel turns it.",
    ],
  },
  "guard-button": {
    title: "Guard button",
    about: "A button under a hinged cover, for what cannot be taken back.",
    group: "feel",
    props: [
      ["children, cover, done", "string", "", ""],
      ["onConfirm", "() => void | Promise", "", ""],
      ["wait", "number", "5000", "Milliseconds the cover stays up"],
    ],
    differs: [
      FELT,
      "With a screen reader on, the cover does not fall shut by itself. The escape gesture shuts it.",
      "Open, the cover is shut again by a tap on its upper strip.",
    ],
  },
  "key-bank": {
    title: "Key bank",
    about: "Keys side by side in one slot, locked to each other or caught one by one.",
    group: "feel",
    props: [
      ["label, options", "", "", ""],
      VALUE,
      ["multiple", "boolean", "false", ""],
      ["tone", "red | navy | teal | yellow | cream | ink", "red", "Of the lamps"],
    ],
    differs: [
      FELT,
      "A choice of one is a group of radio buttons to a screen reader.",
      "No arrow keys.",
    ],
  },
  "pipe-frame": {
    title: "Pipe frame",
    about: "A panel in a frame of welded pipe, with an enamel sign.",
    group: "layout",
    props: [
      ["title", "string", "", ""],
      ["tone", "steel | yellow | red | blue", "steel", ""],
      ["sign", "navy | red | teal", "navy", ""],
      ["perch", "ReactNode", "", "Sits on the top pipe"],
    ],
    differs: ["Words that are not one string bring their own Text."],
  },
  "pipe-progress": {
    title: "Pipe progress",
    about: "A steel pipe with a sight glass that fills as work goes on.",
    group: "message",
    props: [
      ["label, unit", "string", "", ""],
      ["value, max", "number | null", "max 100", "null while nobody knows"],
      ["tone", "teal | red | yellow | navy", "teal", ""],
      ["showValue", "boolean", "true", ""],
    ],
    differs: ["From right to left it fills from the right."],
  },
  "pressure-gauge": {
    title: "Pressure gauge",
    about: "A round gauge with a needle on a spring.",
    group: "feel",
    props: [
      ["label, unit", "string", "", ""],
      VALUE,
      ["min, max, step", "number", "0, 12, 0.5", ""],
      ["interactive", "boolean", "true", "false: it only shows"],
    ],
    differs: [
      FELT,
      "A page does not scroll while a finger is on it. A screen reader swipes up and down.",
    ],
  },
  "pull-cord": {
    title: "Pull cord",
    about: "A cord to pull for something fresh.",
    group: "feel",
    props: [
      ["children, note", "string", "", ""],
      ["onPull", "() => void | Promise", "", ""],
      ["words", "beside | under", "beside", ""],
    ],
    differs: [FELT, "A tap or a screen reader press pulls it too."],
  },
  "range-faders": {
    title: "Range faders",
    about: "From and to, as two faders in one slot.",
    group: "feel",
    props: [
      ["label, names", "string", "", ""],
      VALUE,
      ["min, max, step", "number", "0, 100, 1", ""],
      ["counts", "number[]", "", "Bars above the slot"],
      ["format", "(value) => string", "String", ""],
    ],
    differs: [
      FELT,
      "A finger that goes up or down scrolls the page.",
      "Keys work in a browser only.",
    ],
  },
  "rotary-knob": {
    title: "Rotary knob",
    about: "A knob for a value on a scale. It coasts when spun.",
    group: "feel",
    props: [
      ["label", "string", "", ""],
      VALUE,
      ["min, max, step, marks", "number", "0, 100, 1, 5", ""],
      ["format", "(value) => string", "String", ""],
    ],
    differs: [FELT, "A page does not scroll while a finger is on the knob."],
  },
  "throttle-lever": {
    title: "Throttle lever",
    about: "A lever in a gate, for a few steps that go up.",
    group: "feel",
    props: [
      ["label, options", "", "", "From the lowest to the highest"],
      VALUE,
      ["tone", "red | navy | teal | yellow | cream | ink", "red", ""],
    ],
    differs: [FELT, "A page does not scroll while a finger is on the plate."],
  },
  "card-fan": {
    title: "Card fan",
    about: "A hand of cards. The one under your finger rises and the others make room.",
    group: "data",
    props: [
      ["label", "string", "", "Read out as the name of the hand"],
      ["cards", "{ id, name, face, disabled? }[]", "", ""],
      ["value, defaultValue, onValueChange", "string | null", "null", "The chosen card"],
      ["open", "boolean", "true", "Spread out, or gathered in a pile"],
      ["ratio", "number", "5 / 7", "Width for a height of 1"],
      ["size", "number", "168", "Widest card in points"],
      ["onMoment", "(moment) => void", "", "deal, gather, lift, choose"],
    ],
    differs: [
      "Slide a finger along to look, tap to choose. There is no hover.",
      "It is dealt when it appears, not when it scrolls into view.",
      "A screen reader finds each card as a button, with no ring round the one the keys are at.",
      "From right to left the first card lies at the right.",
    ],
  },
  "card-inspector": {
    title: "Card inspector",
    about: "A card one can pick up, turn in the hand and put back where it was.",
    group: "overlay",
    props: [
      ["name, front, back", "string, node, node", "", ""],
      ["width", "number", "160", "Of the card in the page, where the web takes a class"],
      ["size", "number", "400", "Widest in the hand"],
      ["foil", "boolean", "false", "A film of colour that shows as it turns"],
      ["note, actions", "node", "", ""],
      ["turnLabel, putLabel", "string", "", ""],
      ["onOpenChange, onMoment", "function", "", "pick, turn, put"],
    ],
    differs: [
      "Opens in a window of the phone. Back, the escape gesture and a press beside it put it back.",
      "The card is two flat faces with a thin edge, not a block of board: the side shows only when it stands on edge.",
      "No arrow keys.",
    ],
  },
  "card-stack": {
    title: "Card stack",
    about: "A pile of cards to leaf through: the top one goes round and under.",
    group: "data",
    props: [
      ["label, cards", "string, { id, name, face }[]", "", ""],
      ["index, defaultIndex, onIndexChange", "number", "0", "The card on top"],
      ["ratio, size", "number", "5 / 7, 248", ""],
      ["onMoment", "(moment) => void", "", "lift, under, land"],
    ],
    differs: [
      "A screen reader goes through the pile with its adjust gesture.",
      "A tick in the hand for each card.",
    ],
  },
  "swipe-deck": {
    title: "Swipe deck",
    about: "A deck one decides on card by card, and every choice can be taken back.",
    group: "choice",
    props: [
      ["label, cards", "string, { id, name, face }[]", "", ""],
      ["left, right", "string", "Pass, Keep", "What each side means"],
      ["onDecide, onUndo", "(choice) => void", "", ""],
      ["done", "node | (choices) => node", "All decided", "Words go in a Text"],
      ["ratio, size", "number", "5 / 7, 248", ""],
    ],
    differs: [
      "From right to left the sides change places: `right` is the side reading goes to, as the buttons are.",
      "A screen reader decides with the two actions on the top card.",
      "Backspace undoes only with a keyboard in a browser.",
    ],
  },
  "tilt-card": {
    title: "Tilt card",
    about: "A card with weight that gives way under a finger, with layers at their own depth.",
    group: "feel",
    props: [
      ["max, scale", "number", "11, 1.03", ""],
      ["foil", "boolean", "false", ""],
      ["radius", "number", "18", ""],
      ["onTilt", "(x, y, lift) => void", "", "Told where it is going, not every frame"],
      ["TiltLayer depth", "number", "40", "Below 0 stands behind"],
    ],
    differs: [
      "No `lean`: it does not follow how the phone is held, which needs a sensor package.",
      "A drag starts sideways, so that a pull up or down still scrolls the page.",
      "No picture as a mask for the foil; the whole card is printed.",
      "Layers move but are not at a true depth.",
    ],
  },
  "medal-reveal": {
    title: "Medal reveal",
    about: "A medal that drops on its ribbon, swings to rest, and then shows its name.",
    group: "message",
    props: [
      ["name, note", "string", "", ""],
      ["metal", "gold | silver | bronze", "gold", ""],
      ["ribbon", "[string, string]", "the accent", ""],
      ["size", "number", "148", ""],
      ["children", "node | (ink) => node", "", "What is struck on it"],
      ["onLand, onRest", "() => void", "", ""],
    ],
    differs: [
      "It drops when it appears, not when it scrolls into view.",
      "A blow in the hand as the ribbon goes tight.",
      "The example throws paper, not pipe fittings.",
    ],
  },
  "pack-opening": {
    title: "Pack opening",
    about: "Packs that are torn open, their cards turned over one by one and then laid out.",
    group: "feel",
    props: [
      ["packs", "{ id, label, front, cards }[]", "", "A card has id, name, rarity?, face, mark?"],
      ["back", "node", "", "Of every card"],
      ["rarities, cardRatio, height", "", "RARITIES, 5 / 7, 580", ""],
      ["onOpen, onReveal, onEnd, onCard, onFinish", "function", "", ""],
      ["finishLabel", "string", "Done", ""],
      ["onMoment", "(moment) => void", "", "For sounds of your own"],
    ],
    differs: [
      "The strip is 8 flat pieces that curl in the plane of the screen, not paper bent in depth, and it tears along a straight line.",
      "The pack does not tilt under the finger.",
      "`front` fills the wrapper, so give it `flex: 1`.",
      "Ticks in the hand as it tears.",
      "At the end a screen reader reads the name, rarity and mark of each card.",
    ],
  },
  "flip-book": {
    title: "Flip book",
    about: "A book with a cover and pages that bend, one or two pages in sight.",
    group: "data",
    props: [
      ["label, children", "string, node", "", "Each child is a page"],
      ["cover, backCover, coverColor, coverInk", "node, node, string, string", "", ""],
      ["sections", "{ label, page, color? }[]", "", "Tabs, or a list where there is one page"],
      ["page, defaultPage, onPageChange", "number", "", ""],
      ["ratio, maxPage", "number", "0.74, 400", ""],
      ["view", "auto | one | two", "auto", ""],
      ["BookCover, BookPage, BookSlots", "", "", "BookPage takes `style`"],
    ],
    differs: [
      "A page in the air is 4 flat pieces (a cover 1), each a copy of the page, and they bend evenly rather than from the corner that is pulled.",
      "No corner that lifts under a hovering mouse, and no printed-ahead leaves: a turn starts a moment after the press.",
      "At most 3 leaves in the air.",
      "Read from right to left the book is bound on the right.",
      "A tick in the hand as a page lands.",
    ],
  },
  "bubble-slider": {
    title: "Bubble slider",
    about: "A slider with a loose cap that leans, and its number in a sign that swings behind.",
    group: "feel",
    props: [
      ["label", "string", "", "Read aloud"],
      ["value, defaultValue, onValueChange", "number", "40", ""],
      ["min, max, step", "number", "0, 100, 1", ""],
      ["format", "(value) => string", "String", "In the sign and read aloud"],
      ["tone", "red | navy | teal | yellow | cream | ink", "red", ""],
    ],
    differs: [
      "A tick in the hand for every step, and a firmer one at the ends.",
      "Tap the slot or drag sideways. Up and down scrolls the page.",
      "For a screen reader it is an adjustable control: swipe up and down.",
      "`style` instead of `className`.",
    ],
  },
  dock: {
    title: "Dock",
    about: "A bar of places, each an icon with its word under it.",
    group: "nav",
    props: [
      ["label", "string", "", "Read aloud"],
      ["items", "DockItem[]", "", "id, label, icon, href, onPress and current of each"],
      ["size", "number", "46", "Of an icon at rest"],
    ],
    differs: [
      "Nothing grows: there is no pointer to hover with, and the web part is this plain bar on a touch screen too. No `most`, `grow` or `aside`.",
      "`onPress` instead of `onClick`. An `href` is opened by the phone.",
      "In a browser each key is reached with Tab; the arrow keys do not go along the bar.",
    ],
  },
  "download-morph-button": {
    title: "Download button",
    about:
      "A button that stays down while it works and shows how far it is in a window in its cap.",
    group: "action",
    props: [
      ["children, done", "string", "Download spec PDF, Saved", ""],
      ["onDownload", "(report) => Promise<void>", "", "report(0..100)"],
      ["duration, resetAfter", "number", "1600, 1800", "Milliseconds"],
      ["tone", "Tone", "navy", ""],
    ],
    differs: [
      "A report lower than one before is ignored.",
      "Start, end and failure are announced, and the hand feels the end or the failure.",
    ],
  },
  "drag-to-bin": {
    title: "Drag to bin",
    about: "Things one throws away by hand, into a bin whose lid opens as they come near.",
    group: "feel",
    props: [
      ["label", "string", "", "Read aloud"],
      ["items", "BinItem[]", "", "id, name and node of each"],
      ["cell", "[width, height]", "[92, 92]", ""],
      ["onRemove, onRestore, onMoment", "function", "", ""],
    ],
    differs: [
      "The button with the cross is always shown, and is the way without dragging.",
      "Delete and Ctrl+Z work only in a browser. Take it back is a button.",
      "The screen reader is not moved to the next thing by itself; what happened is announced.",
      "`empty` is words, not any node.",
    ],
  },
  "drawer-stack": {
    title: "Drawer stack",
    about: "Drawers on rails: pull one out or press it, and the one that was open goes back.",
    group: "layout",
    props: [
      ["label", "string", "", "Read aloud"],
      ["items", "DrawerItem[]", "", "id, label, note and children of each"],
      ["value, defaultValue, onValueChange", "string | null", "null", ""],
      ["room", "number", "168", "How deep a tray is"],
    ],
    differs: [
      "Pulling a front up or down does not scroll the page under it.",
      "A screen reader and a keyboard press the front; that does all a pull does.",
    ],
  },
  "paper-tray": {
    title: "Paper tray",
    about: "An in-tray for files: the sheets fall in, one on the other, with their names under it.",
    group: "time",
    props: [
      ["label, hint", "string", "Press to choose files", ""],
      ["value, defaultValue, onValueChange", "PickedFile[]", "[]", "As FileUpload gives them"],
      ["accept, max", "string, number", "max 10", ""],
    ],
    differs: [
      "A phone opens its file picker. Files from other apps cannot be dragged onto it; in a browser they can.",
      "The values are `PickedFile`, not `File`.",
    ],
  },
  "shutter-dialog": {
    title: "Shutter dialog",
    about: "A dialog as the rolling door of a warehouse.",
    group: "overlay",
    props: [
      ["bay", "string", "BAY 04", "On the hood"],
      ["tone", "navy | red | yellow | steel", "navy", ""],
      ["closeLabel, showClose", "string, boolean", "Close shutter, true", ""],
    ],
    differs: [
      "`render` on the trigger and the close takes a Paradise button.",
      "The back key of Android closes it.",
      "The caution stripe shows from 640 points wide.",
    ],
  },
  "story-player": {
    title: "Story player",
    about: "Full pages that follow each other by themselves, each with a bar that fills.",
    group: "overlay",
    props: [
      ["label", "string", "", "Read aloud"],
      ["stories", "Story[]", "", "id, title, node and seconds of each"],
      ["open, onOpenChange", "boolean", "", ""],
      ["index, defaultIndex, onIndexChange", "number", "0", ""],
      ["onEnd, onMoment", "function", "", ""],
    ],
    differs: [
      "Swipe sideways for another page, pull down to close.",
      "On a narrow screen the keys for the page before and after appear when a screen reader is on.",
      "It waits while the app is in the background.",
      "Space and Escape: only Escape and the arrow keys, in a browser.",
    ],
  },
  "tear-ticket": {
    title: "Tear ticket",
    about: "A slip with a stub to tear off when what is on it is to be sent.",
    group: "feel",
    props: [
      ["action, hint, done", "string", "Pull down, or press; Sent", ""],
      ["onTear", "() => void", "", ""],
      ["resetAfter", "number", "0", "Milliseconds until a new stub, 0 never"],
      ["defaultTorn, disabled", "boolean", "false", ""],
    ],
    differs: [
      "The holes are half holes cut out of the top of the stub.",
      "A press, with a finger or a screen reader, tears it too. Ticks in the hand while it gives way.",
    ],
  },
  dashboard: {
    title: "Dashboard",
    about: "The first screen of a trading office: orders, stock, late deliveries.",
    group: "screens",
    full: true,
    props: [["onNavigate", "(page: string) => void", "", "Give it your router"]],
    differs: [
      "`onNavigate` takes the place of the links.",
      "One column on a phone; two and four where there is room.",
    ],
  },
  orders: {
    title: "Orders",
    about: "A table with filters, choices and the order beside it.",
    group: "screens",
    full: true,
    props: [["onNavigate", "(page: string) => void", "", "Give it your router"]],
    differs: [
      "The order opens in a drawer on a phone and beside the table on a wide tablet.",
      "A narrow screen leaves out goods, day and weight.",
      "`onNavigate` takes the place of the links.",
    ],
  },
  inbox: {
    title: "Inbox",
    about: "Conversations and the one that is open.",
    group: "screens",
    full: true,
    props: [["onNavigate", "(page: string) => void", "", "Give it your router"]],
    differs: [
      "A phone shows the list or one conversation, a tablet both.",
      "Faces are only there where both show.",
      "In a browser Enter sends. On a phone Return starts a line.",
    ],
  },
  settings: {
    title: "Settings",
    about: "Profile, notices, looks and who may do what.",
    group: "screens",
    full: true,
    props: [
      ["onNavigate", "(page: string) => void", "", "Give it your router"],
      ["onMode", "(mode) => void", "", "Hears the choice of light or dark"],
    ],
    differs: [
      "Light or dark changes the look of the app by itself.",
      "Change picture is a button only: hand it your picture picker.",
    ],
  },
  product: {
    title: "Product",
    about: "A flange with its measures, stock and papers.",
    group: "screens",
    full: true,
    props: [["onNavigate", "(page: string) => void", "", "Give it your router"]],
    differs: [
      "The gasket card opens at a long press on a phone.",
      "The table of sizes scrolls sideways and keeps the size in sight.",
    ],
  },
  quotation: {
    title: "Quotation",
    about: "A long form in steps, with a server that answers.",
    group: "screens",
    full: true,
    props: [["onNavigate", "(page: string) => void", "", "Give it your router"]],
    differs: [
      "The menu bar is only there from tablet width.",
      "Files come from the picker of the phone, through expo-document-picker.",
      "The price stands under the form on a phone and beside it where there is room.",
    ],
  },
  library: {
    title: "Library",
    about: "Pictures and files, with uploads, filters and a colour.",
    group: "screens",
    full: true,
    props: [["onNavigate", "(page: string) => void", "", "Give it your router"]],
    differs: [
      "The carousel, the comparison and the gallery are swiped and pinched.",
      "The two columns stand under each other until there is room.",
    ],
  },
  workspace: {
    title: "Workspace",
    about: "A schedule, notices, a chat and a review, with a bar at the foot of a phone.",
    group: "screens",
    full: true,
    props: [
      ["onNavigate", "(page: string) => void", "", "Give it your router"],
      ["onMode", '(mode: "light" | "dark") => void', "", "Where your app changes its look"],
    ],
    differs: [
      "The sections are in a bar at the foot of a phone and in a segmented control from tablet width.",
    ],
  },
  "sign-in": {
    title: "Sign in",
    about: "Mail and password, then a code of six numbers.",
    group: "screens",
    full: true,
    props: [
      [
        "onSignIn",
        "(step, values) => Promise<string | undefined>",
        "",
        "Your server; give back a text when something is wrong",
      ],
      ["onNavigate", "(page: string) => void", "", "Give it your router"],
      ["logo", "ReactNode", "", "28 points high"],
      ["name", "string", '"Pipe trade"', "The name beside the logo"],
    ],
    differs: [
      "The picture beside the form is only there from 1024 points wide.",
      "Give `onNavigate` your router; the web one changes the address.",
    ],
  },
  "pipe-spec-card": {
    title: "Pipe spec card",
    about: "A pipe with its section, sizes, weight and stock.",
    group: "screens",
    props: [],
    differs: ["The section is drawn with react-native-svg."],
  },
  "wallpaper-card": {
    title: "Wallpaper card",
    about: "A wallpaper picker with colour pairs and a preview.",
    group: "screens",
    props: [],
    differs: ["The recipe is copied with expo-clipboard."],
  },
  "work-item-row": {
    title: "Work item list",
    about: "Work items with filters, selection and a state that moves on with a press.",
    group: "screens",
    props: [["items", "WorkItem[]", "sample items", "What the list starts with"]],
    differs: ["`WorkItemRow` is exported too, for your own list."],
  },
};
