# PRD: Paradise UI

## Why

Our apps each draw their own buttons and tables. Paradise UI is one set in the brand's colours that a project installs with one command and then owns, the way of shadcn.

## What it does

- About a hundred and fifteen components on Base UI and whole screens with invented data, among them a media library and a team workspace.
- Parts our apps use often are in the set: carousel, gallery and lightbox, file preview, filter bar, column chooser, colour picker, chat composer, notification list, upload dock, month calendar, gantt and more.
- Things can be put in order: a sortable list, a kanban board, a bento grid and an editable table, by mouse, finger and keys. Ideas come from how our apps work, never their code, names or data.
- Commands are for Vite+ first. One choice of `vp`, `pnpm`, `npm`, `yarn` or `bun` changes every command, and a new app is a Vite+ app unless another is chosen.
- Nothing flies or bounces out of its place: no curve or spring goes visibly past its goal.
- Eight styles that differ in corners, lines, shadows, weight and movement: Lobby, Steel, Outline, Pop, Console, Linen, Foundry and Brand. Each in light and dark, with four accents and three densities.
- It is free for everybody at https://ui.paradiseperkasa.com, without a sign-in, to use and change also in products that are sold, but not to sell as a UI kit. Nothing of the house goes out with it: a check stops the build at internal addresses, names, customers and prices.
- No character is in it, by name or by drawing, in a part or on a page (owner, 2026-12-31: they are being drawn anew). Empty states have line drawings of the yard in the colours of the theme, and a place for a picture of your own.
- The foundations can be taken alone: colours, type, sizes and motion, as CSS, as a Tailwind theme or as design tokens, each with a page that reads the same numbers as the parts.
- Ten loaders and twelve loading screens (owner: they belong in Paradise UI, really there). The logo and the name are those of the app, ours never goes along. They stand before any script has loaded, only move forward and breathe for those who want less movement. A new Vite app starts with one.
- An app starts with the framework somebody knows: Vite, Vite+, Next.js, TanStack Start, React Router, Astro or Laravel with React. The framework's own command makes it, so ours does not go stale.
- One command starts an app that runs at once, puts the theme into an app that is there, says how far an app is from Paradise UI, and does the part of the move that is safe. What it is not sure of it leaves, with file, line and reason.
- The same work as a prompt for a coding agent, whole enough to paste without another word: a new app, a move, an audit. A move changes the look and the parts, never what the app does or says.
- An app is measured before and after in the same way: parts, colours, shape, names, keyboard, contrast, house rules.
- Nothing is overwritten in silence. A part that somebody changed stays, unless they name it. A move is one commit on a branch of its own.
- A project with a theme of its own keeps it. The components take its colours.
- Everything that opens, closes, sorts, folds or fails moves, mostly in under 200 ms, and turns round half way. Each style moves in its own way. One value turns it down for a whole app, the controls you feel included.
- What is open can be seen, however busy the computer is. No menu or dialog waits for a script or a frame to show itself, and a test opens and closes every one at each moment of its way.
- What people do hundreds of times a day stays still: the command palette, lists under the keys, rows while someone types.
- Console is the style of the controls you feel, for a whole app: matte keys that stand on their side and go down when pressed, fields that are sunk in. Cards, tables and words stay flat.
- Thirty controls you feel, each with a mechanism of its own: they follow the finger, can be caught on the way, work with the keys, and stand still for those who want no motion. None changes its size while it moves.
- No gloss anywhere (owner, 2026-12-31). Depth is a darker side, one soft shadow and a recess. The build stops at a white light on a part.
- Showpieces are parts to play with, after what our own apps do well: a book whose pages bend, a pack whose foil tears, cards that tilt, turn, fan out, go round a pile or are thrown to either side, a medal on its ribbon, a number on wheels, stories, a year of days, a bin with a lid, a dock, and fittings as confetti. They take any picture and text and know no rules of a game. Each works by hand, by button and by key, and keeps all it does for those who want no motion. Foil on a card is the one exception to the rule below, off unless asked for.
- The controls can be heard. Off in an app until someone turns it on; low, normal or loud, and the browser remembers it. Normal is about three times as loud as the first version, and a limiter keeps many clicks at once from crackling.
- Lists have numbered pages, never "show more". Dropdowns are our own, never the browser's.
- Every pair of colours holds WCAG AA, checked by a test.
- Icons are Tabler (MIT), our own icons for what Tabler does not have.
- For Expo and React Native every part and every screen of the web is there, with the same names, props and styles, made from what a phone has. They read the same token file as the web. The look changes while the app runs.
- On a phone the controls you feel answer in the hand at the moments where the web makes a sound.
- The screens are made for a phone first and also hold on a tablet and in a browser, in all eight styles, light and dark. The command adds them like parts.
- The ten loaders and twelve loading screens are on the phone too. They only move forward, and with less movement they breathe.
- Two starters for the phone, Expo and React Native with its own android and ios folders, with the same screens: a list with numbered pages, one order, a form that says what is wrong, a sheet, and settings with the choice of the look.
- The docs say that the phone parts were not tried on a real phone, until somebody has. Fields, overlays, menus, data tables, charts, dates, files, media, chat and boards are among them; each part says what is not as on the web.

## How it is built

- `registry/paradise/` holds the components, screens, hooks and shared code. `tools/registry.ts` turns them into a shadcn registry in `dist/r`, and finds the packages and items a file needs from its imports.
- `themes/` is the one source of colours, shape and the foundations. `tools/tokens.ts` writes `tokens/paradise.tokens.json` from it, and the web, HTML, phone and GPUI parts read the same values.
- `app/` and `docs/` are the showcase, a Vite+ app with React and Tailwind 4.
- `cli/` is the `paradise-ui` command, packed by `tools/cli.ts` into a tarball beside the registry.
- `html/` has every part without React (the showpieces in the optional `paradise-play` files) and every screen in `html/screens/` as HTML, PHP and Blade, the screens also as GPUI examples in `gpui/examples/screens/` (one file each, copied like a block, so the crate stays the parts alone), `native/` those for Expo and React Native, `gpui/` those in Rust: 156 parts, which is every component of the web and a few of its own (list, dropdown menu, title bar), with a picture and its Rust for each on the page "GPUI". GPUI has no audio and cannot turn or scale elements, so the parts are silent and move flat where the web turns things.
- `shared/` holds the drawings of the loaders and loading screens, and the few helpers they need. It came from the brand repository and is maintained here now. `tools/made.ts` writes the React and HTML files from it.
- The public site is a Cloudflare Pages project, built and checked by `tools/cloud-ui.sh` and `tools/cloud-ui.mjs`.

## Apart from the brand repository

Paradise UI was split out of the brand repository with its history. It builds, tests and deploys on its own. Brand assets, wallpapers, characters and the brand site stay there. The icons in `registry/paradise/lib/glyphs.ts` are drawn there and copied here by hand.

## Open

- Never tried: a window of a desktop app on Windows or a Mac, a screen reader, Chinese or Japanese in a field of GPUI, the icon in the tray, the window that opens where it was closed, and `tauri dev`.
- The phone parts were not tried on a real phone or in a simulator. Haptics, the keyboard, VoiceOver and TalkBack are untested.
- The brand repository still has its own copy of the loader drawings. A change there does not arrive here by itself.
