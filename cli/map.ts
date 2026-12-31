/**
 * What other people's parts are called here. `audit` names the part that takes the place of each, `migrate` swaps those that
 * fit by themselves, and the prompts carry the notes.
 */
export type Old = {
  /** Our part. Null when there is none, and `note` says what to do. */
  to: string | null;
  /** Names that are called otherwise here. */
  names?: Record<string, string>;
  note?: string;
};
/** The copies shadcn puts into a project, by file name. */
export const SHADCN: Record<string, Old> = {
  accordion: {
    to: "accordion",
    note: 'Drop type="single" collapsible. Several open at once is multiple. The value is a list.',
  },
  alert: {
    to: "alert",
    names: { AlertTitle: "title", AlertDescription: "children" },
    note: "One part: the title is a prop, the text is what is in it, the kind is tone.",
  },
  "alert-dialog": {
    to: "alert-dialog",
    note: "AlertDialogContent takes title, action, onAction, cancel and danger. The text is what is in it.",
  },
  avatar: { to: "avatar", note: "One part: name and src. It makes the letters itself." },
  badge: {
    to: "badge",
    note: "Without a variant ours is neutral and not the lead colour. secondary is neutral here. success, warning and info exist.",
  },
  breadcrumb: { to: "breadcrumb", note: "One part: items is a list of label and href." },
  button: {
    to: "button",
    note: 'asChild is render here. For a link use <a className={buttonVariants({ variant })}>. A button without a type never sends a form: write type="submit" on the one that does.',
  },
  "button-group": { to: "button-group" },
  calendar: { to: "calendar" },
  card: {
    to: "card",
    names: { CardContent: "CardBody", CardDescription: "CardText" },
    note: "Ours has no room of its own round loose content: put it in CardBody.",
  },
  chart: {
    to: "chart",
    note: "BarChartView, LineChartView, AreaChartView and DonutChart take data, x and series.",
  },
  checkbox: {
    to: "checkbox",
    note: 'Half chosen is the prop indeterminate, not checked="indeterminate".',
  },
  collapsible: { to: "collapsible" },
  combobox: { to: "combobox" },
  command: { to: "command", note: "CommandPalette takes groups with items and a run for each." },
  "context-menu": { to: "context-menu", note: "The lines inside are those of menu." },
  dialog: {
    to: "dialog",
    names: { showCloseButton: "showClose" },
    note: "Ours has no room round loose content: the middle goes in DialogBody. Width is size sm, default, lg or xl. It gives the focus back by itself.",
  },
  drawer: { to: "drawer" },
  "dropdown-menu": {
    to: "menu",
    names: {
      DropdownMenu: "Menu",
      DropdownMenuTrigger: "MenuTrigger",
      DropdownMenuContent: "MenuContent",
      DropdownMenuItem: "MenuItem",
      DropdownMenuLabel: "MenuLabel",
      DropdownMenuGroup: "MenuGroup",
      DropdownMenuSeparator: "MenuSeparator",
      DropdownMenuCheckboxItem: "MenuCheckboxItem",
      DropdownMenuRadioGroup: "MenuRadioGroup",
      DropdownMenuRadioItem: "MenuRadioItem",
      DropdownMenuSub: "MenuSub",
      DropdownMenuSubTrigger: "MenuSubTrigger",
      DropdownMenuSubContent: "MenuSubContent",
    },
    note: "onSelect is onClick here. A line that leads somewhere is MenuLink. A MenuLabel stands in a MenuGroup.",
  },
  empty: { to: "empty", note: "One part: picture, title and action are props." },
  field: {
    to: "field",
    names: { FieldDescription: "FieldHelp" },
    note: "Field ties label, help and error to the control. No ids by hand.",
  },
  form: {
    to: "form",
    note: "Field, FieldLabel and FieldError inside Form. react-hook-form can stay: pass its errors to Field invalid and FieldError.",
  },
  "hover-card": { to: "preview-card" },
  input: { to: "input" },
  "input-group": { to: "input-group" },
  "input-otp": { to: "otp-field", note: "One part: length, value and onValueChange." },
  kbd: { to: "kbd" },
  label: {
    to: "field",
    names: { Label: "FieldLabel" },
    note: "Put the label and its control in one Field. htmlFor and id are not needed then.",
  },
  menubar: { to: "menubar" },
  "native-select": {
    to: "select",
    note: "SelectField takes options with value and label, and onValueChange.",
  },
  "navigation-menu": { to: "navigation-menu" },
  pagination: { to: "pagination", note: "One part: page, total, size and onPageChange." },
  popover: { to: "popover" },
  progress: { to: "progress", note: "It needs a label. showValue={false} hides the words." },
  "radio-group": { to: "radio-group", names: { RadioGroupItem: "RadioItem" } },
  resizable: { to: "resizable", names: { ResizablePanelGroup: "ResizableGroup" } },
  "scroll-area": { to: "scroll-area" },
  select: {
    to: "select",
    note: "Mostly SelectField with options is enough. Otherwise SelectTrigger draws the chosen word itself: there is no SelectValue, and Select needs items.",
  },
  separator: { to: "separator" },
  sheet: {
    to: "drawer",
    names: {
      Sheet: "Drawer",
      SheetTrigger: "DrawerTrigger",
      SheetClose: "DrawerClose",
      SheetContent: "DrawerContent",
      SheetHeader: "DrawerHeader",
      SheetTitle: "DrawerTitle",
      SheetDescription: "DrawerDescription",
      SheetFooter: "DrawerFooter",
    },
    note: "side stands on Drawer, not on the content. The middle goes in DrawerBody.",
  },
  sidebar: {
    to: "sidebar",
    note: "SidebarItem takes href, icon, active and badge, and render for the link of a router.",
  },
  skeleton: { to: "skeleton" },
  slider: { to: "slider", note: "It needs a label. One thumb takes a number, not a list." },
  sonner: {
    to: "toast",
    note: 'toast.success("Saved") is toast.add({ title: "Saved", type: "success" }). Toaster stands once near the root.',
  },
  spinner: { to: "spinner" },
  switch: { to: "switch" },
  table: {
    to: "table",
    names: { TableHead: "TableHeader", TableHeader: "TableHead" },
    note: "Careful: TableHead is the thead here and TableHeader the th, the other way round. Table needs a label. For rows that sort or come in pages take DataTable.",
  },
  tabs: { to: "tabs", names: { TabsTrigger: "Tab", TabsContent: "TabPanel" } },
  textarea: { to: "textarea" },
  toast: {
    to: "toast",
    note: "toast.add({ title, description, type }) from anywhere, Toaster once near the root.",
  },
  toggle: { to: "toggle" },
  "toggle-group": {
    to: "toggle-group",
    names: { ToggleGroupItem: "Toggle" },
    note: "For one of a few that is always chosen take SegmentedControl. The value of a ToggleGroup is a list.",
  },
  tooltip: {
    to: "tooltip",
    note: 'One part: <Tooltip label="...">the control</Tooltip>. TooltipProvider once near the root.',
  },
};
/** Parts `migrate` may put in place by itself, when the uses fit. The rest look different inside, so a person or an agent does them. */
export const BY_ITSELF = [
  "spinner",
  "button",
  "badge",
  "textarea",
  "input",
  "checkbox",
  "switch",
  "skeleton",
  "separator",
  "kbd",
];

type Known = { exports: string[]; choices?: Record<string, string[]>; props?: string[] };
/** What shadcn's own copies have, in its newer styles together. Anything more was put there by somebody of the project. */
export const STOCK: Record<string, Known> = {
  button: {
    exports: ["Button", "buttonVariants", "ButtonProps"],
    choices: {
      variant: ["default", "destructive", "outline", "secondary", "ghost", "link"],
      size: ["default", "xs", "sm", "lg", "icon", "icon-xs", "icon-sm", "icon-lg"],
    },
    props: ["variant", "size", "asChild"],
  },
  badge: {
    exports: ["Badge", "badgeVariants", "BadgeProps"],
    choices: { variant: ["default", "secondary", "destructive", "outline", "ghost", "link"] },
    props: ["variant", "asChild", "render"],
  },
  input: { exports: ["Input", "InputProps"], props: ["type"] },
  textarea: { exports: ["Textarea", "TextareaProps"] },
  checkbox: { exports: ["Checkbox"] },
  switch: { exports: ["Switch"], props: ["size"] },
  skeleton: { exports: ["Skeleton"] },
  separator: { exports: ["Separator"], props: ["orientation", "decorative"] },
  spinner: { exports: ["Spinner"] },
  kbd: { exports: ["Kbd", "KbdGroup"] },
};
/** Words of a choice that are called otherwise here, and what a part is without the choice. */
export const WORDS: Record<
  string,
  { prop: string; map: Record<string, string>; without?: string }
> = {
  badge: {
    prop: "variant",
    map: { secondary: "neutral", danger: "destructive", error: "destructive" },
    without: "neutral",
  },
};

/** Libraries whose parts have a counterpart here. */
export const LIBRARIES: [test: RegExp, name: string][] = [
  [/^@mui\/|^@material-ui\//, "MUI"],
  [/^antd(\/|$)|^@ant-design\//, "Ant Design"],
  [/^react-bootstrap(\/|$)|^bootstrap(\/|$)|^reactstrap/, "Bootstrap"],
  [/^@chakra-ui\//, "Chakra UI"],
  [/^@mantine\//, "Mantine"],
  [/^@headlessui\//, "Headless UI"],
  [/^@radix-ui\/react-|^radix-ui(\/|$)/, "Radix UI"],
  [/^@base-ui\/react|^@base-ui-components\//, "Base UI"],
  [/^@heroui\/|^@nextui-org\//, "HeroUI"],
  [/^react-aria-components/, "React Aria"],
  [/^primereact(\/|$)/, "PrimeReact"],
  [/^semantic-ui-react/, "Semantic UI"],
  [/^flowbite-react/, "Flowbite"],
  [/^(sonner|react-hot-toast|react-toastify|notistack)$/, "a toast package"],
  [/^(react-select|downshift)(\/|$)/, "a select package"],
  [
    /^(vaul|cmdk|input-otp|react-datepicker|react-modal|sweetalert2)(\/|$)/,
    "a package for one part",
  ],
];
/** From the name of a part elsewhere, or the end of its import, to ours. */
const NAMES: [RegExp, string][] = [
  [/^(icon|close)-?button$|^actionicon$/, "icon-button"],
  [/^button(-?group)$/, "button-group"],
  [/^(button|loadingbutton|fab)$/, "button"],
  [/^(alert-?dialog|popconfirm|swal|sweetalert2)$/, "alert-dialog"],
  [/^(dialog.*|modal.*|react-modal|transition(child)?)$/, "dialog"],
  [/^(drawer|swipeabledrawer|offcanvas|sheet|vaul)$/, "drawer"],
  [/^(textfield|input|textinput|outlinedinput|formcontrol|inputbase|passwordinput)$/, "input"],
  [/^(textarea.*)$/, "textarea"],
  [/^(numberinput|inputnumber|number-?field)$/, "number-field"],
  [/^(autocomplete|combobox.*|downshift|multiselect|creatable|async)$/, "combobox"],
  [/^(select|nativeselect|react-?select|listbox.*|formselect)$/, "select"],
  [/^(datagrid(pro|premium)?|protable|data-?table)$/, "data-table"],
  [/^table.*$/, "table"],
  [/^(tabs?.*|nav)$/, "tabs"],
  [
    /^(snackbar.*|toast.*|notification|notifications|message|sonner|react-hot-toast|react-toastify|notistack)$/,
    "toast",
  ],
  [/^(alert.*)$/, "alert"],
  [/^(chip|tag)$/, "tag"],
  [/^badge$/, "badge"],
  [/^avatar.*$/, "avatar"],
  [/^(tooltip.*)$/, "tooltip"],
  [/^(hover-?card|preview-?card)$/, "preview-card"],
  [/^(popover.*|popper)$/, "popover"],
  [/^(context-?menu)$/, "context-menu"],
  [/^(menubar)$/, "menubar"],
  [/^(menu.*|dropdown.*)$/, "menu"],
  [/^(switch.*)$/, "switch"],
  [/^checkbox.*$/, "checkbox"],
  [/^radio.*$/, "radio-group"],
  [/^(slider|rangeslider)$/, "slider"],
  [/^pagination$/, "pagination"],
  [/^breadcrumbs?.*$/, "breadcrumb"],
  [/^(accordion.*|collapse|disclosure.*)$/, "accordion"],
  [/^collapsible$/, "collapsible"],
  [/^(circularprogress|spin|spinner|loader|backdrop)$/, "spinner"],
  [/^(linearprogress|progress(bar)?)$/, "progress"],
  [/^skeleton$/, "skeleton"],
  [/^(card.*|paper)$/, "card"],
  [/^(divider|separator)$/, "separator"],
  [/^(stepper|steps?|steplabel)$/, "stepper"],
  [/^(appbar|toolbar|navbar)$/, "top-bar"],
  [/^(react-datepicker|datepicker|daterangepicker|dateinput|calendar)$/, "date-picker"],
  [/^(timepicker|timeinput)$/, "time-field"],
  [/^(upload|dropzone|fileinput)$/, "file-upload"],
  [/^(tree|treeview|simpletreeview)$/, "tree"],
  [/^(empty|result)$/, "empty"],
  [/^(cmdk|command|spotlight)$/, "command"],
  [/^(input-otp|otp-?input|pininput|one-time-password-field)$/, "otp-field"],
  [/^(togglebuttongroup|toggle-?group|segmented(control)?)$/, "segmented-control"],
  [/^(toggle(button)?)$/, "toggle"],
  [/^(label|formlabel|inputlabel|formitem|form-?field|field)$/, "field"],
  [/^form$/, "form"],
  [/^(scroll-?area|scrollshadow)$/, "scroll-area"],
  [/^(navigation-?menu)$/, "navigation-menu"],
  [/^(kbd)$/, "kbd"],
  [/^link$/, "link"],
];
export const ours = (name: string) => {
  const n = name.toLowerCase();
  return NAMES.find(([r]) => r.test(n))?.[1] ?? null;
};
