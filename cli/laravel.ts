import {
  dressPages,
  isScreen,
  loadHtml,
  news,
  pagesIn,
  putBlade,
  putBladeScreens,
  putParadise,
  wordsHtml,
} from "./html.ts";
import type { Context } from "./starter.ts";

/** The theme, and the parts somebody named. A new app gets all of them, one that is there only what it asks for. */
export function setupLaravel(c: Context, names: string[]) {
  putParadise(c, "public/paradise/", "resources/paradise/");
  const screens = names.filter(isScreen);
  const parts = names.filter((n) => !isScreen(n));
  const wrote = putBlade(
    c,
    news.has(c) ? undefined : parts,
    screens.flatMap((n) => loadHtml().screens[n]?.blade ?? []),
  );
  if (screens.length) putBladeScreens(c, screens);
  if (names.length && wrote.length) c.say(`put in: ${wrote.join(", ")}`);
  // Mails and documents for a printer have a <head> as well, and are not pages.
  const layouts = pagesIn(c, "resources/views", /\.blade\.php$/).filter(
    (f) =>
      !/\/(mail|emails|pdf|vendor)\//.test(f) &&
      c.read(f).includes("</head>") &&
      (/(?:^resources\/views\/app|\/layouts?(?:\/.+)?)\.blade\.php$/.test(f) ||
        c.read(f).includes("<x-pd.head")),
  );
  dressPages(c, layouts, ["<x-pd.head />"]);
}
export function exampleLaravel(c: Context, from: string, w: { pages: string; more?: string }) {
  c.copy(from);
  if (c.has("resources/views/welcome.blade.php")) c.remove("resources/views/welcome.blade.php");
  for (const f of [".env", ".env.example"])
    if (c.has(f)) c.put(f, c.read(f).replace(/^APP_NAME=.*$/m, `APP_NAME="${c.title}"`));
  wordsHtml(c, {
    needs: "PHP 8.3 or newer and Composer. Node is not needed: no page asks for a build.",
    start: "```bash\nphp artisan serve\n```\n\nThen open http://localhost:8000.",
    pages: w.pages,
    parts:
      "`resources/views/components/pd/`, one Blade file for each. The stylesheet and the script lie in `public/paradise/`: they are ours and a newer copy takes their place, so write your rules in `public/style.css`.",
    code: '```blade\n<x-pd.button variant="outline" icon="printer">Print</x-pd.button>\n<x-pd.input name="mail" type="email" label="Mail" help="Invoices go here" />\n{{ $orders->links() }}\n```\n\nA field takes its old value and its error by its name.',
    more: w.more,
  });
}
