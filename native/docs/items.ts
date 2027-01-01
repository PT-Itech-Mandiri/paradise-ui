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
    | "feel";
  props?: readonly Prop[];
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
};
const LABEL =
  "A label gives its words to the control by itself. Outside a field the control needs `accessibilityLabel`, where the web takes `aria-label`.";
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
};
