/** The screens of the GPUI crate: one example file each, which you copy. The page shows the picture and the file. */
import dashboard from "../gpui/examples/screens/dashboard.rs?raw";
import inbox from "../gpui/examples/screens/inbox.rs?raw";
import library from "../gpui/examples/screens/library.rs?raw";
import loading from "../gpui/examples/screens/loading.rs?raw";
import orders from "../gpui/examples/screens/orders.rs?raw";
import pipeSpecCard from "../gpui/examples/screens/pipe_spec_card.rs?raw";
import product from "../gpui/examples/screens/product.rs?raw";
import quotation from "../gpui/examples/screens/quotation.rs?raw";
import settings from "../gpui/examples/screens/settings.rs?raw";
import appShell from "../gpui/examples/screens/app_shell.rs?raw";
import signIn from "../gpui/examples/screens/sign_in.rs?raw";
import wallpaperCard from "../gpui/examples/screens/wallpaper_card.rs?raw";
import workItemRow from "../gpui/examples/screens/work_item_row.rs?raw";
import workspace from "../gpui/examples/screens/workspace.rs?raw";

export type GpuiScreen = {
  id: string;
  title: string;
  about: string;
  /** The size of its picture. */
  size: readonly [number, number];
  /** The name and the text of its file. */
  file: string;
  code: string;
  differs: readonly string[];
};
const screen = (
  id: string,
  title: string,
  size: readonly [number, number],
  code: string,
  about: string,
  differs: readonly string[] = [],
): GpuiScreen => ({
  id,
  title,
  size,
  code,
  about,
  differs,
  file: `gpui/examples/screens/${id.replaceAll("-", "_")}.rs`,
});

export const GPUI_SHELL = appShell;
export const GPUI_SCREENS: readonly GpuiScreen[] = [
  screen(
    "dashboard",
    "Dashboard",
    [1280, 2150],
    dashboard,
    "The numbers of the day, what is due and the work of the week.",
  ),
  screen(
    "orders",
    "Orders",
    [1280, 800],
    orders,
    "A long list with search, filters and one order beside it.",
  ),
  screen(
    "product",
    "Product",
    [1280, 1300],
    product,
    "One product with its drawing, what can be chosen and its measures.",
    ["The drawing and its panel do not stay in place while the page scrolls."],
  ),
  screen(
    "quotation",
    "Quotation",
    [1280, 1900],
    quotation,
    "A new quotation: for whom, the goods, delivery and the price.",
    [
      "The price does not stay in place while the page scrolls.",
      "The customer search looks at name and city in one line.",
    ],
  ),
  screen(
    "inbox",
    "Inbox",
    [1280, 800],
    inbox,
    "Conversations with customers, and one of them open.",
  ),
  screen(
    "library",
    "Library",
    [1280, 1900],
    library,
    "Pictures, drawings and reports, with uploads and a file preview.",
  ),
  screen(
    "workspace",
    "Workspace",
    [1280, 1500],
    workspace,
    "The week of a team: schedule, calendar, notices, chat and review.",
  ),
  screen(
    "settings",
    "Settings",
    [1280, 900],
    settings,
    "Profile, notices, look, places and team. Light or dark changes the app.",
  ),
  screen("sign-in", "Sign in", [1280, 800], signIn, "Password, then a code of six numbers."),
  screen(
    "pipe-spec-card",
    "Pipe spec card",
    [512, 900],
    pipeSpecCard,
    "A steel pipe with its section, sizes and weight.",
  ),
  screen(
    "wallpaper-card",
    "Wallpaper card",
    [512, 700],
    wallpaperCard,
    "A colour pair and a screen shape to choose, shown on the screen.",
    ["Download only says so: your app writes the file."],
  ),
  screen(
    "work-item-row",
    "Work item row",
    [1280, 420],
    workItemRow,
    "Work items as rows, with a filter and a state to move on.",
  ),
];

const kind = (id: string, title: string): { id: string; title: string } => ({
  id: `loading-${id}`,
  title,
});
export const GPUI_LOADING = {
  size: [960, 640] as const,
  code: loading,
  kinds: [
    kind("bar", "Bar"),
    kind("app", "App"),
    kind("logo", "Logo"),
    kind("circle", "Circle"),
    kind("count", "Count"),
    kind("outline", "Outline"),
    kind("steps", "Steps"),
    kind("welcome", "Welcome"),
    kind("gauge", "Gauge"),
    kind("bolts", "Bolts"),
    kind("fill", "Fill"),
    kind("loop", "Loop"),
  ],
};
/** Drawn by `cargo run --example screens -- <folder> all`, put there by `gpui/tools/pictures.sh <folder> screens`. */
export const gpuiScreenPicture = (id: string, style: string, mode: string) =>
  `gpui/screens/${id}-${style}-${mode}.webp`;
