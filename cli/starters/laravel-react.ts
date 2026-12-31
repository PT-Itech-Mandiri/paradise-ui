import { LOOK_SCRIPT } from "../look.ts";
import { copyReact, exampleReact, words } from "../react.ts";
import type { Context, Starter } from "../starter.ts";

const HOOK = "resources/js/hooks/use-appearance.tsx";
const PAGE = "resources/views/app.blade.php";
const laravel: Starter = {
  example(c: Context) {
    // The kit has shadcn parts of the same names. They move to ui/old/ and its own pages go on using them there.
    exampleReact(c, { aside: true });
    copyReact(c, "laravel-react/files", "resources/js/");
    c.copy("react/brand", "public/");
    c.remove("resources/js/pages/welcome.tsx");
    c.edit("routes/web.php", (t) =>
      t.replace(
        /Route::inertia\('\/', 'welcome'\)->name\('home'\);/,
        "Route::inertia('/', 'orders')->name('home');\nRoute::inertia('/look', 'look')->name('look');",
      ),
    );
    c.edit("resources/js/app.tsx", (t) =>
      t
        .replace(
          /case name === 'welcome':\s*return null;/,
          "case name === 'orders' || name === 'look':\n                return AppFrame;",
        )
        .replace(/(import AppLayout from)/, "import AppFrame from '@/components/app-frame';\n$1"),
    );
    // The look on every page, and one memory for light and dark.
    c.edit(PAGE, (t) =>
      t
        .replace(
          /<html lang=/,
          `<html data-style="${c.look.style}" data-accent="${c.look.accent}"${c.look.density ? ` data-density="${c.look.density}"` : ""} lang=`,
        )
        .replace(/\n\s*\{\{-- Inline style to set the HTML[\s\S]*?<\/style>/, "")
        .replace(/\n\s*@fonts\n/, "\n")
        .replace(/(\n\s*)(<link rel="icon")/, `$1<script>${LOOK_SCRIPT}</script>\n$1$2`),
    );
    c.edit(HOOK, (t) =>
      t
        .replaceAll(/((?:setItem|setCookie)\('appearance', )'system'/g, `$1'${c.look.mode}'`)
        .replace(
          /(const applyTheme = [\s\S]*?colorScheme = [^\n]*\n)/,
          `$1
    // The look of Paradise UI remembers light or dark as well.
    const look = localStorage.getItem('paradise-look');

    if (look) {
        localStorage.setItem(
            'paradise-look',
            JSON.stringify({
                ...JSON.parse(look),
                mode: isDark ? 'dark' : 'light',
            }),
        );
    }
`,
        ),
    );
    c.edit("app/Http/Middleware/HandleAppearance.php", (t) =>
      t.replace(/\?\? 'system'/, `?? '${c.look.mode}'`),
    );
    c.edit("vite.config.ts", (t) =>
      t
        .replace(/\n\s*fonts: \[[\s\S]*?\n {12}\],/, "")
        .replace(/import \{ bunny \} from 'laravel-vite-plugin\/fonts';\n/, ""),
    );
    // The name stands in the title of every page.
    for (const f of [".env", ".env.example"])
      if (c.has(f)) c.put(f, c.read(f).replace(/^APP_NAME=.*$/m, `APP_NAME="${c.title}"`));
    words(c, {
      pages: "`resources/js/pages/`, listed in `routes/web.php`",
      components: "resources/js/components",
      lib: "resources/js/lib",
      css: "resources/css/paradise.css",
      dev: "composer run dev",
    });
    c.say("Sign-in, registration and settings are those of Laravel's own kit, in your colours.");
  },
};
export default laravel;
