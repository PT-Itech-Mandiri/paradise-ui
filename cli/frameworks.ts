import { RUNS, type Tool } from "./tools.ts";

/**
 * Every framework Paradise UI starts from, one entry each, for the command, the docs and the prompts. No Node in here: the
 * site reads it too. What an entry does beyond its official command is in `starters/<id>.ts`, its files in `starters/<id>/files/`.
 */
export type Group = "react" | "html" | "native" | "desktop";
export const FRAMEWORK_GROUPS: Record<Group, string> = {
  react: "React",
  html: "HTML and CSS",
  native: "Phone apps",
  desktop: "Desktop apps",
};
export type Framework = {
  /** As in `paradise-ui new my-app --framework <id>`. */
  id: string;
  name: string;
  group: Group;
  /** One line: what you get. */
  about: string;
  language: string;
  /** False while its starter does not pass every check. Then the command and the site leave it out. */
  ready: boolean;
  /** Programs a person needs, other than Node. */
  needs: string[];
  /**
   * How it is made: the framework's own command, so it never goes stale. `npm` runs with vp dlx, pnpm dlx, npx or bunx. `own` means
   * that there is no such command and all files come from `starters/<id>/files/`. {name} is the folder, {pm} the package manager.
   */
  made: {
    by: "npm" | "composer" | "cargo" | "own";
    args: string[];
    env?: Record<string, string>;
    /** Commands that run in the new folder after it. */
    after?: string[][];
  };
  /** What `init` does in a project that is there, and `add` after it, in one or two sentences. */
  added: string;
  /** Starts it. {run} is `vp run`, `pnpm`, `npm run`, `yarn` or `bun run`. */
  run: string;
  /** Where it answers then, or null when it is not in a browser. */
  opens: string | null;
  /** False when no page needs what stands in its package.json. Then nothing is installed from npm. */
  npm?: false;
  /** Which parts `add` puts in: the React ones, plain CSS classes, or the ones for React Native. Those of GPUI are one crate. */
  parts: "react" | "css" | "native" | "gpui";
  /**
   * How `init`, `add` and `audit` know it: the first entry with one of these packages or files, with every package of `also`, and
   * with no file of `without`.
   */
  find: { deps?: string[]; files?: string[]; also?: string[]; without?: string[] };
  /** Plain sentences for the docs. `not` says honestly what is missing. */
  works: string[];
  not: string[];
  docs: string;
};

const REACT_ADDED =
  "Adds the theme, our fonts and the address of the parts. The parts come in as source files you own.";
/* React: branch wip/ui-start. The first is the default. `find` has an order of its own below. */
const REACT: Framework[] = [
  {
    id: "viteplus",
    name: "Vite+",
    group: "react",
    about: "A React app with one tool for checking, testing and building.",
    language: "TypeScript",
    ready: true,
    needs: [],
    made: {
      by: "npm",
      args: [
        "create-vite-plus@latest",
        "vite:application",
        "--directory",
        "{name}",
        "--package-manager",
        "{pm}",
        "--no-interactive",
        "--no-agent",
        "--no-editor",
        "--no-git",
        "--no-hooks",
        "--",
        "--template",
        "react-ts",
      ],
    },
    added: REACT_ADDED,
    run: "{run} dev",
    opens: "http://localhost:5173",
    parts: "react",
    find: { deps: ["vite-plus"] },
    works: ["Every part", "Changing the look while the app runs"],
    not: ["Pages made on a server."],
    docs: "https://viteplus.dev/guide/",
  },
  {
    id: "vite",
    name: "Vite",
    group: "react",
    about: "A React app that runs in the browser, on plain Vite.",
    language: "TypeScript",
    ready: true,
    needs: [],
    made: {
      by: "npm",
      args: ["create-vite@latest", "{name}", "--template", "react-ts", "--no-interactive"],
    },
    added: REACT_ADDED,
    run: "{run} dev",
    opens: "http://localhost:5173",
    parts: "react",
    find: { deps: ["vite"] },
    works: ["Every part", "Changing the look while the app runs"],
    not: ["Pages made on a server. Take Next.js, TanStack Start or React Router for those."],
    docs: "https://vite.dev/guide/",
  },
  {
    id: "next",
    name: "Next.js",
    group: "react",
    about: "React with pages made on the server.",
    language: "TypeScript",
    ready: true,
    needs: [],
    made: {
      by: "npm",
      args: [
        "create-next-app@latest",
        "{name}",
        "--ts",
        "--tailwind",
        "--app",
        "--src-dir",
        "--import-alias",
        "@/*",
        "--use-{pm}",
        "--skip-install",
        "--disable-git",
        "--yes",
      ],
    },
    added: REACT_ADDED,
    run: "{run} dev",
    opens: "http://localhost:3000",
    parts: "react",
    find: { deps: ["next"] },
    works: ["Every part", "Server components round our parts"],
    not: ["The older pages folder. Ours is made for the app folder."],
    docs: "https://nextjs.org/docs",
  },
  {
    id: "tanstack",
    name: "TanStack Start",
    group: "react",
    about: "React with typed routes and server functions.",
    language: "TypeScript",
    ready: true,
    needs: [],
    made: {
      by: "npm",
      args: [
        "@tanstack/cli@latest",
        "create",
        "{name}",
        "--framework",
        "React",
        "--package-manager",
        "{pm}",
        "--no-examples",
        "--no-toolchain",
        "--no-install",
        "--no-git",
        "--non-interactive",
        "--yes",
      ],
    },
    added: REACT_ADDED,
    run: "{run} dev",
    opens: "http://localhost:3000",
    parts: "react",
    find: { deps: ["@tanstack/react-start"] },
    works: ["Every part"],
    not: [],
    docs: "https://tanstack.com/start/latest",
  },
  {
    id: "react-router",
    name: "React Router",
    group: "react",
    about: "React with routes, loaders and forms, made on the server.",
    language: "TypeScript",
    ready: true,
    needs: [],
    made: {
      by: "npm",
      args: [
        "create-react-router@latest",
        "{name}",
        "--yes",
        "--no-install",
        "--no-git-init",
        "--no-agent-skills",
      ],
    },
    added: REACT_ADDED,
    run: "{run} dev",
    opens: "http://localhost:5173",
    parts: "react",
    find: { deps: ["@react-router/dev"] },
    works: ["Every part"],
    not: ["The mode without a server build. Take Vite for that."],
    docs: "https://reactrouter.com/start/framework/installation",
  },
  {
    id: "astro",
    name: "Astro",
    group: "react",
    about: "Mostly still pages, with our React parts where something moves.",
    language: "TypeScript",
    ready: true,
    needs: [],
    made: {
      by: "npm",
      args: [
        "create-astro@latest",
        "{name}",
        "--template",
        "minimal",
        "--no-install",
        "--no-git",
        "--no-ai",
        "--yes",
      ],
    },
    added: REACT_ADDED,
    run: "{run} dev",
    opens: "http://localhost:4321",
    parts: "react",
    find: { deps: ["astro"] },
    works: ["Every part, inside a React island"],
    not: ["Parts of one island do not know those of another: put what belongs together in one."],
    docs: "https://docs.astro.build",
  },
  {
    id: "laravel-react",
    name: "Laravel with Inertia and React",
    group: "react",
    about: "Laravel behind, React in front, with sign-in ready.",
    language: "PHP and TypeScript",
    ready: true,
    needs: ["PHP 8.4", "Composer"],
    made: {
      by: "composer",
      args: [
        "create-project",
        "laravel/react-starter-kit",
        "{name}",
        "--stability=dev",
        "--no-interaction",
      ],
      // We install after our own files are in, with the package manager that was asked for.
      env: { LARAVEL_INSTALLER_NO_NODE: "1" },
    },
    added: REACT_ADDED,
    run: "composer run dev",
    opens: "http://localhost:8000",
    parts: "react",
    find: { deps: ["@inertiajs/react"] },
    works: ["Every part"],
    not: [
      "Sign-in, registration and settings are pages of Laravel's own kit. They wear our colours and keep their own parts.",
    ],
    docs: "https://laravel.com/docs/starter-kits",
  },
];
/* HTML and CSS: branch wip/ui-html. */
const PARTS_NOT = [
  "The parts for dates, charts, large tables and the ones you feel. They are made for React.",
];
const LARAVEL_ADDED =
  "Adds the stylesheet, the script and the letters to public/paradise, and two lines to your layout. Every part comes in as a Blade component you own.";
const LARAVEL_MADE = ["create-project", "laravel/laravel", "{name}", "--no-interaction"];
const HTML: Framework[] = [
  {
    id: "html",
    name: "HTML, CSS and JavaScript",
    group: "html",
    about: "Three files that open with a double click. Nothing to install and nothing to build.",
    language: "HTML, CSS and JavaScript",
    ready: true,
    needs: [],
    made: { by: "own", args: [] },
    added:
      "Adds the folder paradise and two lines to the head of your pages. After that every part is a class to write.",
    run: "open index.html",
    opens: null,
    parts: "css",
    find: { files: ["index.html"] },
    works: ["32 parts", "Every style, light and dark", "Without internet and without a server"],
    not: PARTS_NOT,
    docs: "https://developer.mozilla.org/en-US/docs/Learn_web_development",
  },
  {
    id: "php",
    name: "PHP",
    group: "html",
    about: "Plain PHP with one function for every part. No framework and no Composer.",
    language: "PHP",
    ready: true,
    needs: ["PHP 8.2"],
    made: { by: "own", args: [] },
    added:
      "Adds the folder paradise, the file paradise.php and two lines to the head of your page. After that every part is a function such as pd\\button().",
    run: "php -S localhost:8000",
    opens: "http://localhost:8000",
    parts: "css",
    find: { files: ["index.php", "composer.json"] },
    works: [
      "32 parts",
      "Words from a person are shown as words, never as HTML",
      "Forms that work without a script as well",
    ],
    not: PARTS_NOT,
    docs: "https://www.php.net/manual/en/",
  },
  {
    id: "livewire",
    name: "Laravel with Livewire",
    group: "html",
    about: "Laravel pages that change without loading anew, written in PHP.",
    language: "PHP",
    ready: true,
    needs: ["PHP 8.3", "Composer"],
    made: {
      by: "composer",
      args: LARAVEL_MADE,
      after: [["composer", "require", "livewire/livewire", "--no-interaction"]],
    },
    added: LARAVEL_ADDED,
    run: "php artisan serve",
    opens: "http://localhost:8000",
    npm: false,
    parts: "css",
    find: { deps: ["livewire/livewire"] },
    works: [
      "32 parts, with wire:model and wire:click",
      "Errors under the fields, and pages with WithPagination",
      "Moving from page to page with wire:navigate",
    ],
    not: PARTS_NOT,
    docs: "https://livewire.laravel.com/docs/quickstart",
  },
  {
    id: "laravel-blade",
    name: "Laravel with Blade",
    group: "html",
    about: "Laravel pages from the server, with a component for every part.",
    language: "PHP",
    ready: true,
    needs: ["PHP 8.3", "Composer"],
    made: { by: "composer", args: LARAVEL_MADE },
    added: LARAVEL_ADDED,
    run: "php artisan serve",
    opens: "http://localhost:8000",
    npm: false,
    parts: "css",
    find: { deps: ["laravel/framework"] },
    works: [
      "32 parts",
      "Old values and errors on the fields by themselves",
      "The pages of paginate() with links()",
    ],
    not: PARTS_NOT,
    docs: "https://laravel.com/docs/blade",
  },
  {
    id: "vue",
    name: "Vue",
    group: "html",
    about: "A Vue app with Vite. The parts are classes in your templates.",
    language: "TypeScript",
    ready: true,
    needs: [],
    made: {
      by: "npm",
      args: ["create-vite@latest", "{name}", "--template", "vue-ts", "--no-interactive"],
    },
    added:
      "Adds public/paradise and two lines to index.html. After that every part is a class in a template.",
    run: "{run} dev",
    opens: "http://localhost:5173",
    parts: "css",
    find: { deps: ["vue"] },
    works: ["32 parts, with v-model and v-for", "Every style, light and dark"],
    not: [
      "Components made for Vue. You write the classes yourself and make components of what you use often.",
      ...PARTS_NOT,
    ],
    docs: "https://vuejs.org/guide/introduction.html",
  },
  {
    id: "svelte",
    name: "Svelte",
    group: "html",
    about: "A Svelte app with Vite. The parts are classes in your markup.",
    language: "TypeScript",
    ready: true,
    needs: [],
    made: {
      by: "npm",
      args: ["create-vite@latest", "{name}", "--template", "svelte-ts", "--no-interactive"],
    },
    added:
      "Adds public/paradise and two lines to index.html. After that every part is a class in your markup.",
    run: "{run} dev",
    opens: "http://localhost:5173",
    parts: "css",
    find: { deps: ["svelte"] },
    works: ["32 parts, with bind:value and each", "Every style, light and dark"],
    not: [
      "Components made for Svelte. You write the classes yourself and make components of what you use often.",
      ...PARTS_NOT,
    ],
    docs: "https://svelte.dev/docs/svelte/overview",
  },
];
/* Phone apps: branch wip/ui-native. */
const NATIVE_ADDED =
  "Adds the theme, our fonts, the path @/ and the packages they need. The parts come in as source files you own, made for React Native.";
const UNTRIED =
  "Our tests run without a phone: types, bundles for both systems and a browser at phone size. Try it on yours before you count on it.";
const NATIVE: Framework[] = [
  {
    id: "expo",
    name: "Expo",
    group: "native",
    about: "An app for Android, iOS and the browser, without Android Studio or Xcode to begin.",
    language: "TypeScript",
    ready: true,
    needs: [],
    made: {
      by: "npm",
      args: [
        "create-expo-app@latest",
        "{name}",
        "--template",
        "default@sdk-58",
        "--no-install",
        "--yes",
      ],
    },
    added: NATIVE_ADDED,
    run: "{run} start",
    opens: null,
    parts: "native",
    find: { deps: ["expo"] },
    works: [
      "Every part for React Native, with haptics",
      "Changing the look while the app runs",
      "The same app in a browser",
    ],
    not: [
      UNTRIED,
      "The parts of the web do not run here. These have the same names and are made anew.",
    ],
    docs: "https://docs.expo.dev",
  },
  {
    id: "react-native",
    name: "React Native",
    group: "native",
    about: "An app with its own android and ios folders, for code of your own in Kotlin or Swift.",
    language: "TypeScript, Kotlin and Swift",
    ready: true,
    needs: ["Android Studio, or Xcode on a Mac"],
    made: {
      by: "npm",
      args: [
        "create-expo-app@latest",
        "{name}",
        "--template",
        "bare-minimum@sdk-58",
        "--no-install",
        "--yes",
      ],
    },
    added: `${NATIVE_ADDED} An app of the React Native command line needs "{dlx} install-expo-modules@latest" first.`,
    run: "{run} android",
    opens: null,
    parts: "native",
    find: { deps: ["react-native"] },
    works: ["Every part for React Native, with haptics", "Changing the look while the app runs"],
    not: [
      UNTRIED,
      "It is not free of Expo: fonts and haptics come from two of its modules, and so do the commands.",
    ],
    docs: "https://reactnative.dev/docs/getting-started",
  },
];

/* Desktop apps: branch wip/ui-desktop. */
const WINDOW = ["A title bar of its own on each system", "Light and dark together with the system"];
const NO_WINDOW = [
  "Tried on Linux only, as the built program. Nobody has looked at its window on Windows or a Mac yet.",
  "The tray and the window that opens where it was closed are in the code as options, and were never tried. Neither was `tauri dev`.",
  "The snap menu of Windows 11 over our maximise button. Dragging to an edge and the keys work.",
  "Installers for another system than the one you build on.",
];
const DESKTOP: Framework[] = [
  {
    id: "tauri",
    name: "Tauri",
    group: "desktop",
    about: "A small desktop app for Windows, macOS and Linux, with React inside.",
    language: "TypeScript and Rust",
    ready: true,
    needs: ["Rust", "the system packages of tauri.app/start/prerequisites"],
    made: {
      by: "npm",
      args: [
        "create-tauri-app@latest",
        "{name}",
        "--manager",
        "{pm}",
        "--template",
        "react-ts",
        "--identifier",
        "com.example.app",
        "--tauri-version",
        "2",
        "--yes",
      ],
    },
    added: REACT_ADDED,
    run: "{run} tauri dev",
    opens: null,
    parts: "react",
    find: { files: ["src-tauri/tauri.conf.json"], also: ["react"] },
    works: ["Every part", ...WINDOW],
    not: NO_WINDOW,
    docs: "https://tauri.app/start/",
  },
  {
    id: "tauri-html",
    name: "Tauri with plain HTML",
    group: "desktop",
    about:
      "The same small desktop app with HTML, CSS and a little JavaScript, and nothing to build in front.",
    language: "HTML, JavaScript and Rust",
    ready: true,
    needs: ["Rust", "the system packages of tauri.app/start/prerequisites"],
    made: {
      by: "npm",
      args: [
        "create-tauri-app@latest",
        "{name}",
        "--manager",
        "{pm}",
        "--template",
        "vanilla",
        "--identifier",
        "com.example.app",
        "--tauri-version",
        "2",
        "--yes",
      ],
    },
    added:
      "Puts paradise.css, paradise.js and the fonts into the folder with your page. Every part is in them: take its HTML from the site.",
    run: "{run} tauri dev",
    opens: null,
    parts: "css",
    find: { files: ["src-tauri/tauri.conf.json"] },
    works: ["Every part there is for plain HTML", ...WINDOW],
    not: NO_WINDOW,
    docs: "https://tauri.app/start/",
  },
  {
    id: "gpui",
    name: "GPUI",
    group: "desktop",
    about: "A desktop app all in Rust, drawn by the graphics card, without a browser inside.",
    language: "Rust",
    ready: true,
    needs: ["Rust 1.100 or newer", "on Linux a C compiler and a few development packages"],
    made: { by: "cargo", args: ["new", "{name}"] },
    added:
      "Adds GPUI, the crate paradise-gpui and its address to the Cargo project. All parts are in the crate, so there is nothing to add after that.",
    run: "cargo run",
    opens: null,
    parts: "gpui",
    // A page with a Cargo.toml beside it is something else with Rust in it.
    find: { files: ["Cargo.toml"], without: ["package.json", "composer.json"] },
    works: [
      "23 parts in all styles, light and dark, changed while the app runs",
      "Lists in numbered pages, and a table that draws only the rows on the screen",
      "A title bar of its own on each system",
      "Everything from the keyboard",
    ],
    not: [
      "Charts, calendars, sliders and the other parts of the web that are not among the 23.",
      "GPUI is before its version 1.0: names in it still change.",
      "Tried on Linux only. It is made for Windows and macOS too, and nobody has looked at it there yet.",
    ],
    docs: "https://gpui.rs",
  },
];

export const ALL_FRAMEWORKS: Framework[] = [...REACT, ...HTML, ...NATIVE, ...DESKTOP];
export const FRAMEWORKS: Framework[] = ALL_FRAMEWORKS.filter((f) => f.ready);
/** How an app is started, in the words of the package manager. */
export const startWords = (f: Framework, pm: Tool) =>
  // A Vite+ app has `vp dev` itself. Everywhere else vp runs the script of package.json.
  f.run.replace("{run}", pm === "vp" && f.id === "viteplus" ? "vp" : RUNS[pm]);
/** Special ones first: a project with Next.js, Astro, Vite+ or Tauri in it may have `vite` as well. */
export function frameworkOf(
  deps: Record<string, string>,
  has: (file: string) => boolean,
): Framework | null {
  // React beside a page of Laravel or plain HTML: then the parts for React are the ones that fit.
  const fits = ({ parts, find }: Framework) =>
    !(parts === "css" && "react" in deps) &&
    (find.deps?.some((d) => d in deps) || find.files?.some((n) => has(n))) &&
    (find.also ?? []).every((d) => d in deps) &&
    !find.without?.some((n) => has(n));
  // Laravel brings Vite with it, and a page of Laravel may have Vue in it. A plain page is what is left.
  const last = ["laravel-blade", "vue", "svelte", "vite", "php", "html"];
  const first = ALL_FRAMEWORKS.find((f) => !last.includes(f.id) && fits(f));
  if (first) return first;
  for (const id of last) {
    const f = ALL_FRAMEWORKS.find((x) => x.id === id);
    if (f && fits(f)) return f;
  }
  return null;
}
