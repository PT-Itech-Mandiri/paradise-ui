# Paradise UI

React components on Base UI, and starters for whole apps, free for everybody at https://ui.paradiseperkasa.com. Whole screens are added like parts; `library` holds pictures, filters and uploads, `workspace` a team's schedule, notices, chat and reviews.

## Use it

On any computer with Node 20.12 or newer. Nothing is installed first and nothing is on npm:

```bash
vp dlx https://ui.paradiseperkasa.com/r/paradise-ui.tgz new my-app     # a new app; asks what it is made with and how it looks
vp dlx https://ui.paradiseperkasa.com/r/paradise-ui.tgz audit          # what an app has that is not ours. Changes nothing
vp dlx https://ui.paradiseperkasa.com/r/paradise-ui.tgz migrate --style steel --dry-run
vp dlx https://ui.paradiseperkasa.com/r/paradise-ui.tgz prompt migrate # the prompt for a coding agent
```

Commands are written for Vite+ (`vp`). Without it, write `pnpm dlx` or `npx --yes` instead. `--pm vp|pnpm|npm|yarn|bun` chooses the tool; without it the command takes the project's own manager, or `npm`, `yarn` or `bun` when one of them runs it, else `vp`, else `pnpm`. The page "How to start" of the showcase writes the command and the prompt with the choices filled in, and the tool chosen there holds for every command on the site.

| Command                                        | What it does                                                                                                                                                                                                         |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `new <folder>`                                 | A new app with a sidebar, two example pages and the theme switch. `--framework --style --accent --density --mode --pm --yes` for agents. Without `--framework` it makes a Vite+ app                                  |
| `init`                                         | The theme and the registry in a project that is there, in every framework of the table below. Needs React 19 and Tailwind 4. Otherwise it explains and stops. Where Vite or Astro have no path `@/` it adds that too |
| `add <part>`                                   | Parts with what they need. A file of the project is kept. `--aside` moves it to `old/` with everybody who uses it                                                                                                    |
| `audit`                                        | Home-made parts, other libraries, colours, sizes, missing names, focus, contrast, with file and line, and a score for each. `--save before`, `--compare before`, `--only <path>`, `--json`                           |
| `migrate`                                      | The safe part of a move, in one commit on the branch `paradise-ui`. Needs a clean tree. `--dry-run` shows the diff                                                                                                   |
| `prompt new`, `prompt migrate`, `prompt audit` | A whole prompt for a coding agent                                                                                                                                                                                    |
| `list`, `show <part>`                          | All parts; the props and an example of one                                                                                                                                                                           |

### What an app can be made with

The command of the framework makes the app, then our theme, parts and pages go on top. So a new version of the framework comes along by itself. When its command starts to make other files, ours stops with the name of the file: run `prove.mjs` below and adapt the starter.

| `--framework`   | Made with                                           | Not supported                                                                |
| --------------- | --------------------------------------------------- | ---------------------------------------------------------------------------- |
| `viteplus`      | `create-vite-plus`                                  | Pages made on a server                                                       |
| `vite`          | `create-vite`                                       | Pages made on a server                                                       |
| `next`          | `create-next-app`, app router                       | The old `pages/` folder                                                      |
| `tanstack`      | `@tanstack/cli`                                     |                                                                              |
| `react-router`  | `create-react-router`, framework mode               | For the other modes take `vite`                                              |
| `astro`         | `create-astro`, our parts in React islands          | Parts of one island do not know those of another                             |
| `laravel-react` | `composer create-project laravel/react-starter-kit` | The kit's own pages (sign-in, settings) keep their old parts, in our colours |
| `html`          | our own three files                                 | The parts for dates, charts, large tables and the ones you feel              |
| `php`           | our own files, PHP 8.2                              | The same                                                                     |
| `laravel-blade` | `composer create-project laravel/laravel`           | The same                                                                     |
| `livewire`      | the same with `livewire/livewire`                   | The same                                                                     |
| `vue`, `svelte` | `create-vite`                                       | The same, and components made for Vue or Svelte: the parts are classes       |
| `tauri`         | `create-tauri-app`, React                           | Installers for another system than your own                                  |
| `tauri-html`    | `create-tauri-app`, plain HTML                      | The same. The window waits while a dialog is open                            |
| `gpui`          | `cargo new`, all in Rust                            | Sounds, and turning or tilting in 3D                                         |

For agents there are also `/r/llms.txt`, `/r/llms-full.txt` and `/r/prompts/*.md`.

## Work on it

```bash
vp install
vp run dev           # the showcase, at http://localhost:5173/ui/
vp run build         # dist/r (the registry) and dist (the showcase, for /ui/)
vp run preview       # serves dist/ on http://127.0.0.1:4470
vp test && vp check
node tools/audit.mjs # axe, keyboard, jumps and 360 pixels, on what was built
node tools/spam.mjs lobby light   # opens, closes half way and hammers everything that opens
node tools/worst.mjs              # the longest and emptiest data, at 1440 and 360 pixels
node tools/pace.mjs steel         # length of the frames with the processor four times slower
node tools/motion.mjs lobby dialog,tabs   # a film of a movement, frame by frame
PART=0/6 node tools/reverse.mjs lobby     # turns every popup round at every moment, also without frames: what is open must be seen
node tools/first.mjs dist lobby   # what a press costs before its first picture
node tools/controls.mjs     # the controls you feel: axe at rest and after use, what a frame costs, whether anything moves
node tools/close.mjs console dark   # the same controls in eight moments of what they do
node tools/sound.mjs        # loudness of every sound, before and after, and whether many at once clip
node tools/film.mjs         # someone works at the desk on the page "feel", with sound (needs ffmpeg)
bash tools/install.sh fresh lobby dashboard   # a throwaway project that installs from it
node tools/prove.mjs vite next                # makes these apps with the real command, installs, builds and opens them
node tools/prove-init.mjs vite astro          # the same for `init` and `add` in an app that was there before us
node tools/third-party.mjs                    # writes THIRD-PARTY.txt after a package was added; stops at terms nobody looked at
```

A theme can turn a light sidebar dark. Where a project uses `bg-sidebar` for a plain panel, `init` and `migrate` give that panel the light value nearest to its old one, and the audit names words that would drown.

`prove.mjs` opens each app at 1440 and 360 pixels, light and dark, and looks for errors in the console, for axe, for a page that is too wide, and whether the look is still there after loading again. Its pictures are in `out/starters/`. Without words it takes every framework in the list.

| Change                                                                     | File                                                                           |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| A component                                                                | `registry/paradise/ui/`                                                        |
| A screen that can be installed                                             | `registry/paradise/blocks/`                                                    |
| Colours, accents, the contrast rules                                       | `themes/colours.ts`                                                            |
| Corners, lines, shadows, density, movement                                 | `themes/shape.ts`                                                              |
| Movements that CSS cannot do alone                                         | `registry/paradise/lib/motion.tsx`                                             |
| Roles of type, steps of room, layers, widths                               | `themes/foundations.ts`                                                        |
| A loader                                                                   | `shared/loaders/`, which ones in `docs/loaders.ts`                             |
| A loading screen                                                           | `loading/`, those made from `shared/loaders/` through `tools/loading-kit.ts`   |
| The pages under Foundations                                                | `app/pages/`                                                                   |
| Words and props in the showcase                                            | `docs/items.ts`                                                                |
| The example of a component                                                 | `docs/demos/`                                                                  |
| The address of the registry                                                | `address.ts`, or `PARADISE_UI=...`                                             |
| The command `paradise-ui`                                                  | `cli/`, packed by `tools/cli.ts`                                               |
| What an app can be made with                                               | `cli/frameworks.ts`, one entry each, and `cli/starters/<id>.ts` with its files |
| Colours, sizes and fonts of a new app, and extras such as a loading screen | `cli/foundations.ts`                                                           |
| The prompts for coding agents                                              | `cli/prompts.ts`                                                               |
| Which old part becomes which of ours                                       | `cli/map.ts`                                                                   |

### Without React

`html/` has the same parts for everything that is not React: one stylesheet, one script without packages, a PHP file with a function for each part, and Blade components. `html/build.ts` takes the colours, sizes, times and icons from `themes/`, so a changed value changes both sides. The result lies under `/html/` on the site: `paradise.css`, `paradise.js`, the letters, a zip that opens with a double click and `snippet.txt`, one page to paste.

The showpieces and moving controls (switches, dials, cards, the flip book and the rest of `html/src/play/`) lie in `paradise-play.css` and `paradise-play.js`, which a page loads after the two other files only when it has one of them; PHP takes `paradise-play.php` and Blade `<x-pd.head play />`. Springs and sounds are built from `registry/paradise/lib`, and every file also comes as `.min`. Loaders, `field` and `top-bar` are there under other names (`HTML_COVERED` in `html/items.ts`). `PLAY_ONLY=cards node html/build.ts` builds one group, `html/compare/play.mjs` takes pictures of each part, and `html/compare/play-kinds.mjs` holds HTML, PHP and Blade against each other and runs axe in every style.

The screens of `registry/paradise/blocks` are there too, in `html/screens/`: each is written once in `<id>.php`, `<id>.html` is that page as PHP prints it (`node html/screens.ts`, and `--check` says when one is old), and `<id>.blade.php` is the Laravel one. Each has its own `<id>.css` and `<id>.js`; the frame of the app is `_app.php` and `_frame.blade.php`. `paradise-ui add orders` puts one into a project. The loading screens are `pd\loading_screen('bar')` and `<x-pd.loading-screen screen="bar" />`.

After `node html/compare/assemble.mjs`, `node html/compare/screens.mjs <styles>` takes pictures of every screen beside React's at 360 and 1280, light and dark, and `node html/compare/screens-act.mjs` clicks through them.

| Change                       | File                                                                                |
| ---------------------------- | ----------------------------------------------------------------------------------- |
| How a part looks and moves   | `html/src/parts/`                                                                   |
| What it does                 | `html/src/paradise.js`: everything listens on the document, so later parts work too |
| Blade and PHP                | `html/blade/pd/`, `html/php/paradise.php`                                           |
| What the docs give to copy   | `html/docs/<part>.html`, `.php` and `.blade.php`                                    |
| Words about a part           | `html/items.ts`                                                                     |
| What `new` and `init` put in | `cli/html.ts`, `cli/laravel.ts`, `cli/vite-html.ts`, `cli/starters/`                |

The checks hold every part against the one of React: place, size and every value that makes its look, in all styles, light and dark, in both widths.

```bash
bash html/tools.sh          # once on a build machine: PHP 8.2 and 8.5, Composer, a Laravel app, old browsers, in a folder of its own
bash html/run.sh react php measure parts       # builds, tries to inject HTML, compares with React
NOBUILD=1 bash html/run.sh act act-parts old livewire   # mouse, keys and finger, also in Chromium 130 and Firefox 131
NOBUILD=1 bash html/run.sh ring axe feel move  # focus rings, axe in every look, each movement stopped beside React's
node tools/prove-html.mjs                      # makes the six apps for real and works in them
```

### Foundations and loading

Colours, type, sizes, motion and loading each have a page under Foundations, and each can be installed alone: `paradise-ui add colours`, `fonts`, `sizes`, a loader such as `loader-ring`, or a screen such as `loading-bar`. The numbers on those pages are read from `themes/`, where the parts get them too. The same values are there as CSS, as a Tailwind theme and as W3C design tokens (`tokens/paradise.tokens.json`).

The ten loaders and twelve loading screens have one drawing each. `node tools/made.ts` writes the React and the HTML files from it, and the build stops when somebody changed those by hand. A loading screen is HTML and CSS only, so it stands there before any script has loaded; `loadingAt(40, "Fetching orders")` moves it on and `loadingDone()` takes it away. Ten of the screens are drawn in `shared/loaders/` and come without a logo, name or tagline of ours: there are places for those of the app. What moves only goes forward, also when it begins again, and tests hold it to that.

`vp run build` writes the showcase for `/ui/` into `dist/` and the registry into `dist/r/`. The public build is made by `tools/cloud-ui.sh` and stands at the root. The address is written into the JSON files, so build again after changing it.

The command is a tarball beside the registry. Its parts, styles and words are read from the library when it is built, so a new style or component is in it, in the prompts and on the page by itself. Package managers keep a tarball they once had: `r/cli.json` names the newest one, whose file name changes with what is in it, and an old copy fetches that and hands over. Node does not run TypeScript inside `node_modules`, so `tools/cli.ts` takes the types off. Files in `cli/starters/` end in `.txt` where our own checks would trip over them.

## Desktop apps

Tauri takes the parts of the web: `cli/starters/tauri.ts` for React, `tauri-html.ts` for plain HTML with what `html/build.ts` makes. GPUI has no browser, so `gpui` is a crate of its own, on `gpui` 0.3.0 and `gpui-base` 1.2.0 (both Apache-2.0). Its colours, sizes and times are written by `node gpui/tools/tokens.ts` from `tokens/paradise.tokens.json`; a value it does not know stops it.

```bash
cd gpui                                      # Rust 1.100 or newer; tools/cargo.sh finds or fetches one
tools/cargo.sh test --lib --examples
tools/cargo.sh run --example gallery         # a window with everything
tools/cargo.sh run --example shots -- <folder> all              # every state in every style, without a screen, and it checks them
tools/cargo.sh run --example parts -- <folder> lobby,pop        # the pictures of the docs, each part also with the keys
tools/pictures.sh <folder>                   # puts those into public/gpui
tools/cargo.sh run --example screens -- <folder> all  # every screen in every style; with a name, a window
tools/pictures.sh <folder> screens           # puts those into public/gpui/screens
node tools/crate.ts                          # dist/cargo: the crate as Cargo fetches it
cd ..                                        # back to the root
node tools/prove-window.mjs <app> <folder>   # the page of a built Tauri app, as its window has it on each system
python3 tools/tauri-window.py <program> <folder>   # its real window, on Linux in a screen of its own
python3 gpui/tools/app-window.py <program> <folder> # the same for an app of `--framework gpui --density roomy`
```

Cargo keeps what it once fetched for a version. After a change to the crate, take `paradise-gpui-*` out of `~/.cargo/registry/{src,cache}/127.0.0.1-*` and run `cargo clean -p paradise-gpui`, or a trial app is built with the old one.

The crate is not on crates.io. Our address is a registry of plain files for Cargo, in `/cargo/`. A version that is online never changes, because the `Cargo.lock` of every app knows its checksum: `tools/cloud-ui.sh` fetches what is there, keeps it, and stops when the crate has changed and `version` in `gpui/Cargo.toml` and `CRATE` in `cli/starters/gpui.ts` have not.

Never tried: a window on Windows or a Mac, a screen reader, Chinese or Japanese in a field of GPUI, the icon in the tray, the window that opens where it was closed, and `tauri dev`.

## Put it online

```bash
bash tools/cloud-ui.sh          # builds out/cloud-ui for https://ui.paradiseperkasa.com and checks it
FIRST=1 bash tools/cloud-ui.sh  # the very first time, while nothing answers at the address
bash tools/cloud-ui.sh try      # opens every page with the headers it gets online
bash tools/cloud-ui.sh deploy   # to the Cloudflare Pages project paradise-ui
```

The gates, the deploy and the proof that it worked are in [DEPLOYMENT.md](DEPLOYMENT.md).

This address has no sign-in, so the check stops at anything of the house: an address on the tailnet, an IP, a folder or the name of a machine, a mail address, a character by name or by drawing, an amount in rupiah, a company other than PT Paradise Perkasa, the name of one of our own products, a word from inside Space or Plaza, and people. The names of people come from git and from `~/.config/paradise/public-names.txt`, one on a line, which stays out of the repository. Put customers, suppliers and colleagues there. A copy on the build machine has no git: build there, bring `out/cloud-ui` back with `rsync -a --delete` (what is left of an older build counts as well) and run `tools/cloud-ui.sh check` here. `deploy` checks again and refuses when it knows no names. For a registry on another address, build with `PARADISE_UI=...`.

## Licence

Free to use and to change, also in products that are sold, but not to be sold as a UI kit. The text is in `LICENSE` (MIT with the Commons Clause), in plain words on the page Licence. It is not open source by the usual definition, so do not call it that. The name Paradise, the logo and the characters are not part of it. What we build on is in `THIRD-PARTY.txt`.

A component only reads values (`--r-control`, `--sh-box`, `--h-md`), which `core` takes from the project's own theme until a style replaces them. So a new style is one entry in `shape.ts` and one in `colours.ts`. `tools/registry.ts` finds the packages and the items a file needs from its imports.

How everything moves, part by part, and what stays still on purpose is in [`docs/motion.md`](docs/motion.md). Every style has its own times and distances in `shape.ts`. An app turns all of it down with one line, `:root { --motion: 0.5 }` (0 is none), and a reader who asked for less movement gets short fades. Popups leave on their own: give a new one `popup` from `lib/look.ts` and it opens and closes like the rest. Never hide something with `data-starting-style`: on a busy computer it stays hidden while it is open.

A style can give its controls depth: `wall` is how high a cap stands on its side, `press-drop` how far it goes down, `sh-well` the inside of a recess, `raise` what a cap without paint is made of, `knob` the grip of a switch and a slider. They are zero or as they were in every style but Console.

Parts that are put in order (`sortable-list`, `kanban`, `bento`, `editable-table`) share `lib/dnd.tsx`, without a package for it: mouse, finger on the grip, and keys (space or enter, arrows, escape) with announcements and autoscroll. A move is applied to the data as it is then, so nothing is lost or doubled. `sortable-list` and `editable-table` come in numbered pages when given `size`. `RankBars` in `chart` ranks by length.

Parts for pictures and files are `carousel`, `gallery`, `lightbox`, `file-preview` and `image-compare`. For the frame of an app there are `copy-button`, `theme-switcher`, `user-menu`, `save-bar`, `bottom-bar`, `filter-bar`, `column-chooser` and `color-picker`. For work and talk: `code-block`, `diff-view`, `chat-composer`, `reactions`, `notification-list`, `upload-dock`, `month-calendar` and `gantt`. None needs another package.

```bash
vp dlx shadcn@latest add https://ui.paradiseperkasa.com/r/gallery.json
```

```tsx
import { Gallery } from "@/components/ui/gallery";

<Gallery
  label="Drawings"
  size={8}
  items={[{ src: "/drawing-1.png", alt: "drawing 1", caption: "Front view" }]}
/>;
```

```tsx
<Kanban label="Orders" columns={columns} onColumnsChange={setColumns} cardName={(c) => c.id}>
  {(c) => c.title}
</Kanban>
```

As the trigger or close of a popup, `push-button`, `magnetic-pill` and `tactile-card` merge the popup's handlers with their own, so they still move and sound.

The controls you feel share four files in `registry/paradise/lib/`:

- `spring.ts` moves things past React, and a new target keeps the speed. It obeys `--motion` too. No spring goes visibly past its goal: keep the damping at three quarters of critical or more. `drag.ts` follows the finger and swallows the click after a real drag.
- `paint.ts` holds the matte material: paint, side, edge, slot, plate. Nothing shines. `tools/gloss.ts` finds white light on a part, and then the build and a test stop.
- `click-sound.tsx` and `sound.ts` make the sounds from noise and short tones, no files.

```tsx
<FeelProvider everywhere>
  {" "}
  {/* also sounds for the ordinary buttons, switches, tabs and menus */}
  <SoundKey /> {/* on, off and how loud; the browser remembers it */}
  <App />
</FeelProvider>;

const play = useFeel();
play("notch", { at: 0.7 }); // the pitch follows the value
play.setVolume("loud"); // off, low, normal, loud
```

Everything is silent until someone turns it on. `<FeelProvider sound>` from the first version still works.

The showpieces (a book, a pack to open, cards to tilt, turn, fan, stack and throw, a medal, a number on wheels, stories, a heatmap, a bin, a dock and confetti) are the group `play`, on the page Showpieces, and are written down in `docs/showpieces.ts`. Each loads when it comes near the screen.

- `paper.ts` bends a sheet: it cuts what it is given into strips along the folds and turns each one, so nothing but transforms and shade changes while it moves. The pages and the foil of a pack are both made of it.
- `page-turn.ts` knows which leaves are in the air. A leaf can be caught, let go or overtaken by the next one.
- `springs.ts` moves several numbers of one thing together. A new part that flies or settles should use it: a new goal on the way keeps the speed, and with reduced motion everything is simply at its goal.
- `node tools/prove-show.mjs` adds every showpiece to a fresh project, builds it and opens it.
- `node tools/play.mjs <move> [film] [phone] [dark]` shows a move frame by frame, or as a film. `node tools/pace-show.mjs [move] [phone]` measures its frames on a processor four times slower, and `node tools/check-show.mjs` goes through them by keyboard, without motion, against axe and at 360 pixels.

Our own icons are in `registry/paradise/lib/glyphs.ts`. They are drawn in the brand repository and copied here. The mark and the characters stay out of them, because people install these. When the characters are drawn anew, put a line of the new drawing into `FACES` in `tools/cloud-ui.mjs`, so the public check knows them without a name too.

`Empty` has a drawing by itself. `picture` takes another one, `<Drawing of="rack" />`, a picture of your own, or `null` for none. The drawings are in `registry/paradise/ui/empty.tsx`: crate, rack, joint, packed, wheel and line.

## For Expo and React Native

`native/` holds the same parts made anew for a phone, with the names and props of the web, and the same screens. The command starts an app with them, or puts them into one that is there. Which kind a project is it reads from `package.json`.

```bash
paradise-ui new my-app --framework expo           # Android, iOS and a browser, with Expo Router
paradise-ui new my-app --framework react-native   # with its own android/ and ios/ folders
paradise-ui init --style steel                    # in an app that is there
paradise-ui add drawer stamp-pad
paradise-ui add orders sign-in                    # screens, with their data, frame and parts
paradise-ui show drawer                           # in such an app it shows the part for React Native
```

Every part of the web has one here, the controls you feel, the cards and the flip book among them. There are ten loaders and the twelve loading screens. Seven of the loaders are written from the drawings in `shared/loaders` by `node tools/loaders.mts`, run in `native`. Like on the web they only move forward. A loading screen needs the theme and the fonts, so the splash screen of the phone comes first and this one takes over while the first data loads.

Every block of the web is here too: dashboard, orders, inbox, settings, product, quotation, library, workspace, sign-in, and the pipe spec card, wallpaper card and work item list. `add <name>` puts a screen into `components/<name>/`. The full screens share `components/app-shell.tsx`, whose sidebar is a drawer on a phone. They ask for a page through `onNavigate`, so hand that to your router:

```tsx
import { router } from "expo-router";
import { Dashboard } from "@/components/dashboard/dashboard";

export default function Home() {
  return <Dashboard onNavigate={(page) => router.push(`/${page}`)} />;
}
```

A loading screen lies over whatever holds it until `done`:

```tsx
<LoadingGauge logo={<Logo />} name="Order desk" value={progress} done={ready} />
```

Where the web has a popover, a phone gets a sheet or a window; where it has hover, a long press. Dropping files from a desktop, playing video, sound or a PDF in place and hovering work in the browser only, and each part says so in what differs. `copy-button` takes `expo-clipboard` and `file-upload` takes `expo-document-picker`; `add` puts them into the app.

Nobody has tried them on a real phone or in a simulator yet. What was checked is the types, the tests, the bundles for Android and iOS, and the browser at the size of a phone. Haptics, the keyboard, VoiceOver and TalkBack are untested.

```bash
cd native
pnpm install
pnpm start                       # an app that shows every part; scan the code with Expo Go
pnpm check && pnpm test
node tools/tokens.mts            # writes lib/themes.ts from tokens/paradise.tokens.json
node tools/demos.mts             # after a new example: writes demos/index.ts
bash tools/at-check.sh install types test web android ios doctor site docs   # the same as one job, with logs in out/native
node tools/shots.mjs lobby light all          # every part beside its web version (after web and site)
node tools/hands.mjs                          # what a finger does to the parts that move
node tools/screens.mjs all lobby light        # the screens at phone and tablet width (after expo export)
bash tools/at-starters.sh                     # makes both starters, installs them and bundles them
cd .. && pnpm native                          # only the previews of the docs, into dist/native
```

| Change                            | File                                                           |
| --------------------------------- | -------------------------------------------------------------- |
| A part                            | `native/registry/paradise/ui/`                                 |
| Its example                       | `native/demos/`                                                |
| Its words, props and what differs | `native/docs/items.ts`                                         |
| A screen, and its data            | `native/registry/paradise/blocks/`                             |
| The screens of both starters      | `cli/starters/native/files/`                                   |
| The routes of one starter         | `cli/starters/expo/files/`, `cli/starters/react-native/files/` |
| What `init` and `add` do          | `cli/native.ts`                                                |

Colours, corners, shadows and type come from the shared token file, so change them there and run `tokens.mts`. A test fails when `themes.ts` is older. The previews in the docs are a step of every build, `vp run build` and `tools/cloud-ui.sh` alike (`tools/native.mjs`). Without them, or with a font or script missing, the build and the checks of the site stop. The packages are the ones of Expo SDK 58. For the next SDK run `npx expo install --fix` in `native`, then change `sdk-58` in `cli/frameworks.ts` and the numbers in `tools/native.ts`.
