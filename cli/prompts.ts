import type { Data, Look } from "./data.ts";
import { type Framework, FRAMEWORKS, startWords } from "./frameworks.ts";
import { DLX, type Tool } from "./tools.ts";

/**
 * The words for coding agents: three whole prompts and a small one for a single part. The showcase, the command line and the
 * files under /r/prompts/ all take them from here, and the lists of parts and styles come from the library.
 */
export const PROMPTS = ["new", "migrate", "audit"] as const;
export type PromptId = (typeof PROMPTS)[number];
export type Words = {
  address: string;
  namespace: string;
  groups: Record<string, string>;
  parts: { id: string; title: string; about: string; group: string }[];
  styles: { id: string; name: string; about: string }[];
  accents: readonly string[];
  densities: readonly string[];
};
export const wordsFor = (d: Data): Words => ({
  address: d.address,
  namespace: d.namespace,
  groups: d.groups,
  parts: Object.entries(d.parts).map(([id, p]) => ({
    id,
    title: p.title,
    about: p.about,
    group: p.group,
  })),
  styles: d.styles,
  accents: d.accents.map((a) => a.id),
  densities: d.densities.map((a) => a.id),
});
export type { Tool };
/** The start of every command. Yarn 1 and bun have no word for running a tarball, so they borrow the one of npm. */
export const runner = (address: string, tool: Tool = "vp") =>
  `${tool === "vp" || tool === "pnpm" ? DLX[tool] : DLX.npm} ${address}/r/paradise-ui.tgz`;
/** `new` takes vp or what npx says by itself. The others have to be named. */
export const made = (tool: Tool) => (tool === "vp" || tool === "npm" ? "" : ` --pm ${tool}`);
/** A style by the name people read, which the command takes as well as its id. */
export const styleWord = (styles: { id: string; name: string }[], id: string) =>
  styles.find((s) => s.id === id)?.name.toLowerCase() ?? id;
/** The look as flags. What a style brings by itself is left out. */
export const flags = (w: Pick<Words, "styles">, l: Look) =>
  `--style ${styleWord(w.styles, l.style)} --accent ${l.accent}${l.density ? ` --density ${l.density}` : ""}${l.mode === "dark" ? " --mode dark" : ""}`;

/** Which part for what, where two could do. Every name in backticks is a part; a test holds them against the list. */
const WHEN = `- One main action on a screen: \`button\`. The rest are \`button\` with variant outline or ghost. Only a picture: \`icon-button\`, always with a label.
- Words with a control: \`field\` round \`input\`, \`textarea\`, \`select\`, \`combobox\`, \`date-picker\` or \`number-field\`.
- One of two to five short words: \`segmented-control\`. One of a few with an explanation: \`radio-group\`. One of a known list: \`select\`. A long list to type in, or several: \`combobox\`. On or off at once: \`switch\`. Yes in a form: \`checkbox\`.
- A short task: \`dialog\`. A question before something that cannot be undone: \`alert-dialog\`. Details beside a list, or a panel on a phone: \`drawer\`. A little more beside a button: \`popover\`. Actions behind a button: \`menu\`.
- Rows that sort, can be chosen or come in pages: \`data-table\`. A small fixed table: \`table\`. Facts with their names: \`description-list\`.
- Something happened: \`toast\`. News about the page itself: \`alert\`. Nothing there yet: \`empty\`. Loading: \`skeleton\` in the size of what comes, \`spinner\` only for a second or two.
- The frame of an app: \`sidebar\` with \`top-bar\`. Every page and action from the keyboard: \`command\`.
- The parts under "Controls you feel" and "Lobby art" are for one special moment on a page, not for forms and tables.`;

const list = (w: Words) =>
  Object.entries(w.groups)
    .filter(([g]) => !["code"].includes(g))
    .map(([g, label]) => {
      const all = w.parts.filter((p) => p.group === g && p.id !== "core");
      return all.length
        ? `${label}\n${all.map((p) => `- \`${p.id}\`: ${p.about}`).join("\n")}`
        : "";
    })
    .filter(Boolean)
    .join("\n\n");
const RULES = `- Take a part of Paradise UI before you write one. Build your own only from its parts and the values of the theme.
- Colours, corners, shadows and heights come from the theme: \`bg-primary\`, \`text-muted-foreground\`, \`border-border\`, \`rounded-(--r-control)\`, \`rounded-(--r-box)\`, \`shadow-(--sh-box)\`, \`h-(--h-md)\`, \`gap-(--gap-box)\`. Never write a colour as #hex, rgb() or a Tailwind shade such as gray-500. States have names too: success, warning, info and destructive, each with a -soft ground.
- Do not put a height, a ground or corners on a part with className. The style and the density decide them. className is for place and width.
- No \`dark:\` colours. The theme has both modes.
- No emojis and no em dashes, in the interface and in what you write.
- Long lists come in numbered pages (\`pagination\`, or \`data-table\`, which has it). Never "Show more", "Load more" or endless scrolling.
- Every field has a label a person can see, or an aria-label where the words would be too much. A placeholder is not a label. Every button that is only a picture has a label.
- Dialogs, menus and drawers are ours, never the browser's alert, confirm or select. They give the focus back to what opened them: do not break that with your own open and close tricks.
- Nothing jumps. Hold the place of what loads, keep the line of an error free (\`<FieldError reserve>\`), give pictures a size.
- Everything works at 360 pixels wide, with a finger, with the keyboard alone and with motion turned off.
- Buttons say what happens ("Delete order", not "Yes"). One main button on a screen.
- Icons come from @tabler/icons-react.
- In a form write \`type="submit"\` on the button that sends it. A button of ours without a type does not send.
- Base UI parts take \`render\`, not \`asChild\`: \`<DialogTrigger render={<Button />}>Open</DialogTrigger>\`. A link that looks like a button is \`<a className={buttonVariants({ variant: "outline" })}>\`.`;

const stylesOf = (w: Words) =>
  w.styles.map((s) => `- \`${styleWord(w.styles, s.id)}\`: ${s.about}`).join("\n");
const lookWords = (w: Words, l: Look) => {
  const s = w.styles.find((x) => x.id === l.style);
  return `${s?.name ?? l.style} (${s?.about ?? ""}) Accent ${l.accent}, density ${l.density ?? "of the style"}, ${l.mode} first. The commands below have it in them.

When the person wants another look, change \`--style\` and \`--accent\` there. The styles:

${stylesOf(w)}`;
};
const reach = (w: Words, run: string) =>
  `The library and the command are at ${w.address}. It is open to everybody. Do not look for a package of this name anywhere else: Paradise UI is not on npm.${run.startsWith(DLX.vp) ? ` The commands use Vite+ (\`vp\`, https://viteplus.dev). On a computer without it, write \`${DLX.pnpm}\` where they say \`${DLX.vp}\`.` : ""}`;
const COMMANDS = (run: string) => `${run} list                      every part, one line each
${run} show data-table           props, names and an example of one part
${run} add button dialog         puts parts into the project, with what they need
${run} audit                     what is still home-made, with file and line
${run} audit --only src/pages/x  the same for one file or folder`;
const code = (text: string) => `\`\`\`bash\n${text}\n\`\`\``;
const END = `Work through this list and say for each line that it holds, or what does not:

- The type check, the linter, the tests and the build of the project pass, and none of them was switched off.
- You opened every screen you touched in a real browser at 1440 and at 360 pixels, in light and in dark. Nothing is cut off and the page does not scroll sideways.
- With the keyboard alone: every control can be reached and shows a ring, dialogs open and close with Escape, and the focus goes back to what opened them.
- axe finds nothing serious on those screens, if axe can run in this project.
- No error in the console.`;

const bullets = (all: string[]) => all.map((t) => `- ${t}`).join("\n");
function start(w: Words, l: Look, run: string, { tool, fw }: How) {
  const react = fw.parts === "react";
  const css = fw.parts === "css";
  return `# Start a new app with Paradise UI

You are starting a new app with ${fw.name} and Paradise UI, ${react ? "a component library on Base UI and Tailwind 4. Its parts are copied into the project as source files, the way of shadcn, so you can read them." : css ? "a library of parts and styles. Here it is one stylesheet and one small script, without Tailwind and without React." : "a library of parts and styles."}

If the person has not said what the app is for, ask that first, with the two or three screens it needs. Do not invent a business for them.

${reach(w, run)}

## What it is made with

${fw.name}: ${fw.about} Language: ${fw.language}.${fw.needs.length ? ` It needs ${fw.needs.join(" and ")} on this computer: look first, and tell the person when it is missing.` : ""}
${fw.not.length ? `\nNot possible, so do not promise it:\n${bullets(fw.not)}\n` : ""}
How ${fw.name} itself works: ${fw.docs}

## The look

${lookWords(w, l)}

## Order of work

1. Make the app. Choose a short folder name.
${code(`${run} new my-app --framework ${fw.id} ${flags(w, l)}${made(tool)} --yes`)}
   ${css ? "It makes one example page (orders) with a table, a form, a dialog and the switch for the look." : `It runs the command of ${fw.name} itself and puts Paradise UI on top: a menu, one example page (orders) and a page for the look.`}
2. Go into the folder, run \`${startWords(fw, tool)}\` and look at it. Read \`AGENTS.md\` and \`README.md\`, which says where everything is, and the example page: it shows how the parts are meant to be put together.
3. Write down the screens and what each one is for, in one line each. Show that to the person before you build.
4. Put the real pages in the menu. Then build one screen at a time, starting with the one people will use most. Take the example away when the first real screen stands.
5. For each screen: name the parts you will use${react ? ", look at each with `show`, add what is missing" : css ? ", read each with `show`" : ""}, build it, and look at it at 1440 and 360 pixels before the next one.
6. Give every screen its four other states: loading, empty, an error, and very long words or many rows.
${react ? "7. Run `audit`. It should find next to nothing. Put right what it finds." : `7. ${fw.added.replace("{dlx}", DLX[tool])}`}
${
  react
    ? `
What the command can do:
${code(COMMANDS(run))}

## Rules

${RULES}

## Which part for what

${WHEN}

## All parts

${list(w)}

Props and examples of all parts: ${w.address}/r/llms-full.txt`
    : `
## Rules

${
  css
    ? `- Take a part of Paradise UI before you make one. These name them and give the lines to copy:
${code(`${run} list --framework ${fw.id}\n${run} show dialog table --framework ${fw.id}`)}
- A part is a class that begins with \`pd-\`, a variant a \`data-\` attribute. Your own rules win over ours without \`!important\`.
- What a person wrote is shown as text, never as HTML.`
    : "- Take a part of Paradise UI before you make one. The README of the app lists them."
}
- Colours, corners, shadows and sizes come from the theme. Never write a colour as #hex or rgb().
- No emojis and no em dashes, in the interface and in what you write.
- Long lists come in numbered pages, never behind "Show more".
- Every field has a label a person can see. Every button that is only a picture has a label for a screen reader.
- Nothing jumps while it loads, and motion can be turned off.
- Buttons say what happens ("Delete order", not "Yes"). One main button on a screen.`
}

## At the end

${END}

## Stop and ask when

- it is not clear who uses a screen, or what the main thing on it is,
- data has to come from a service you know nothing about, or needs a password or a key,
- a screen needs something no part covers and you would have to invent a new kind of control,
- the person wants something these rules forbid. Say which rule, and let them decide.
`;
}
function migrate(w: Words, l: Look, run: string) {
  return `# Move an existing app to Paradise UI

You are moving the app in this folder to Paradise UI, a component library on Base UI, styled with Tailwind 4. Its parts are copied into the project as source files, the way of shadcn, so you can read them.

**Only the look and the parts change.** Behaviour, routes, data, requests, permissions, keyboard shortcuts and every text stay the same. You do not improve wording, rename things, reorder steps, or repair bugs on the way: write down what you find and tell the person at the end. The one exception: a missing label or alt text may be added.

${reach(w, run)}

## The look

${lookWords(w, l)}

## Order of work

**1. Know where you stand.** Read the project's own README, AGENTS.md or CLAUDE.md. Find the commands for its type check, linter, tests and build, and run them, so you know what failed before you came. The git tree has to be clean. Start the app and take a picture of every screen at 1440 and 360 pixels, in light and dark if it has both. Keep the pictures outside the project. They are what you compare with.

**2. Audit.** Changes nothing.
${code(`${run} audit --save before\n${run} audit --out ../paradise-audit.md   # the whole list, with file and line`)}

**3. The safe part, by the tool.** Look first, then let it write.
${code(`${run} migrate ${flags(w, l)} --dry-run\n${run} migrate ${flags(w, l)}`)}
It makes the branch \`paradise-ui\`, puts in the theme, swaps the parts whose names and props fit, replaces colours that are exactly a value of the theme, and commits. If the project's own type check does not agree with a swap, it takes that swap back. At the end it prints what it left, with the reason. If it stops (an old Tailwind, an old React, no \`@/\` path), do what it says and nothing else, then run it again. Undo everything: \`git switch -\` and \`git branch -D paradise-ui\`.

**4. Check.** Type check, linter, tests, build. Then look at the app. It is half moved now, and it must work.

**5. The parts it left.** For each copy in \`components/ui\` that is still old:
   - Read \`git log -p\` of the file. Was something added on purpose (closing with the Back button, a translated label, a special size)? That is behaviour, and it has to live on, in the part or round it.
   - Only its colours and sizes were changed: \`${run} migrate ${flags(w, l)} --take button,badge\` swaps those as well.
   - Its names or props differ from ours: \`${run} add dialog --aside\` moves the old file to \`components/ui/old/\`, points everybody who imports it there, and puts ours in its place, so the app goes on working. Name all the parts the next screen needs at once, and commit. Then move the screens over one by one, and delete the old file when nobody imports it.

**6. The shell.** Sidebar, top bar, page title, the frame every screen stands in. Keep the same links in the same order.

**7. Shared parts.** The project's own page header, field, empty state, confirm dialog. Change their inside and keep their props, so the screens do not have to change. This is the step that saves the most work.

**8. The screens, one at a time**, the most used one first. For each:
   - Read it whole and list what it does: every button, state, message and shortcut.
   - Swap the parts, take away colours and sizes, and compare with the picture and with your list.
   - Measure it: \`${run} audit --only src/pages/orders.tsx\`. It should come close to 100.
   - Run the checks and commit with a message such as \`refactor(ui): orders on Paradise UI\`. Do not start the next one before this one is right.

**9. Clean up.** Delete old parts that nobody imports. Then look with a search for imports of the packages only they needed, and remove those from package.json.

**10. Audit again.**
${code(`${run} audit --compare before`)}
Every score should be higher or the same. Explain what is left. Finished screens stand near 100; the whole app rises slowly, and that is normal.

What the command can do:
${code(COMMANDS(run))}

## Traps, all of them met in real projects

- **A form that no longer sends.** A plain \`<button>\` in a form sends it. Ours does so only with \`type="submit"\`. The tool writes it where it can see the form; look yourself at buttons whose form is in another file.
- **\`TableHead\` and \`TableHeader\` are the other way round.** With shadcn TableHead is the cell; here TableHead is the \`<thead>\` and TableHeader the cell.
- **A badge without a variant** is the lead colour with shadcn and neutral here.
- **Loose content.** With shadcn a card or a dialog has room of its own. Here the middle goes into \`CardBody\` or \`DialogBody\`.
- **Radix and Base UI.** \`asChild\` is \`render\`. \`onSelect\` on a menu line is \`onClick\`. \`data-[state=open]\` is \`data-open\`, \`data-[state=checked]\` is \`data-checked\`. \`onOpenAutoFocus\` is \`initialFocus\`, \`onCloseAutoFocus\` is \`finalFocus\`. \`onInteractOutside\` is read from the details of \`onOpenChange\`.
- **A link that looks like a button** stays a link: \`<Link className={buttonVariants({ variant: "outline" })}>\`.
- **Colours with a meaning of their own** stay: a chart, a printed label, a customer's brand, a map. Leave them and say so.
- **Styles over a part.** \`className="h-11 rounded-xl bg-..."\` was needed for the old button. On ours it fights the theme: take it away.
- **An old style sheet beside Tailwind** (a \`.css\` file in \`public/\`, linked from the HTML) wins over every class, because the classes of Tailwind lie in a layer. Write the values of the theme into it (\`var(--card)\`, \`var(--border)\`), and delete its rules as the screens that need them go.
- **A sidebar can be dark in light mode.** On \`bg-sidebar\` words are \`text-sidebar-foreground\`, never \`text-muted-foreground\`.
- **Coloured words** are \`text-link\`, not \`text-primary\`: the lead colour is made for grounds, and orange words on white are too weak. A picture may keep \`text-primary\`.
- **A dialog that is opened from code**, not by a trigger, does not know where the focus came from. If the old one handled that, or the Back button of a phone, take it along: \`finalFocus\`, \`initialFocus\` and \`onOpenChange\` are the places for it.
- **\`alert-dialog\` does not close on a click beside it.** That is on purpose. If the old question did, say so in your report.
- **The sizes \`xs\` and \`icon-xs\`** of a button are \`sm\` and \`icon-sm\`. Colour words of a badge such as danger are \`destructive\`.

## Rules

${RULES}

If one of these rules would change a text or what the app does (a "Load more" that has to become pages, an emoji in a title), do not do it silently. List it and ask.

## Which part for what

${WHEN}

## All parts

${list(w)}

Props and examples of all parts: ${w.address}/r/llms-full.txt

## At the end

${END}
- Compared with the pictures from before: every link, button, column, message and state is still there.
- The routes, the requests and the texts are the same. \`git diff\` shows no change in files that have nothing to do with the interface.
- Report the audit scores before and after, what you left and why, and the bugs you saw and did not touch.

## Stop and ask when

- the tree is not clean, or the checks failed before you began,
- a part of the project does something ours cannot do, and it would be lost,
- two screens do the same thing in different ways and one of them would have to give way,
- a change would be seen by people outside: an address, an e-mail, a printed page, an export,
- you would have to update React, Tailwind or a router to go on.
`;
}
function check(w: Words, l: Look, run: string) {
  return `# Audit an app against Paradise UI

You are finding out how far the app in this folder is from Paradise UI, a component library on Base UI, and what it would take to move it. **You change nothing in the project**: no file, no package, no branch. Your result is a report.

${reach(w, run)}

## Order of work

1. Run the tool. It reads the code and writes nothing into the project.
${code(`${run} audit --out ../paradise-audit.md\n${run} audit --json --out ../paradise-audit.json`)}
   If something is in the way of moving at all (Tailwind 3, React 18, no TypeScript), \`${run} migrate ${flags(w, l)} --dry-run\` says so, and also shows what the tool could do by itself. It needs a clean git tree and changes nothing with \`--dry-run\`.
2. Do not trust it blindly. It reads code, so it guesses. Open ten places it calls "sure", ten "likely" and all it calls "have a look", and note where it is wrong.
3. Look for what it cannot see. Start the app if you can do so without passwords or real data, and go through the main screens at 1440 and 360 pixels, in light and dark:
   - Can everything be reached and used with the keyboard alone? Where does the focus go when a dialog closes?
   - What jumps when something loads, opens or goes wrong?
   - What is cut off, too small to touch or scrolls sideways at 360 pixels?
   - Which lists have no pages? Which screens have no empty, loading or error state?
   - Is the same thing done in two ways on two screens?
4. Put the findings in the order in which they matter to the people who use the app, not in the order of the tool.
5. Propose the move in steps that can each be shipped alone: theme, shell, shared parts, then screens, the most used one first. For each step: what changes, how large it is (small, medium, large) and what could go wrong.
6. Say which style fits the app as it is used, in one sentence, and let the person choose. The styles:

${stylesOf(w)}

## The report

- The scores of the tool, as a table.
- The five things that matter most, each with file and line, what a person notices, and what takes its place.
- What the tool had wrong.
- Parts of the app that do something Paradise UI has no part for.
- The steps, and the questions somebody has to answer first.

Keep it to two pages. The long list stays in ../paradise-audit.md.

## What it is held against

${RULES}

## Which part for what

${WHEN}

## All parts

${list(w)}

Props and examples of all parts: ${w.address}/r/llms-full.txt

## Stop and ask when

- the app needs a password, a key or real customer data to run,
- the folder holds several apps and it is not clear which one is meant.
`;
}
/** What a person chose beside the look. */
export type How = { tool: Tool; fw: Framework };
export function promptFor(id: PromptId, w: Words, l: Look, how: Partial<How> = {}) {
  const { tool = "vp", fw = FRAMEWORKS[0] as Framework } = how;
  const run = runner(w.address, tool);
  return id === "new"
    ? start(w, l, run, { tool, fw })
    : (id === "migrate" ? migrate : check)(w, l, run);
}
/** For one part, from its page in the showcase. */
export function promptForPart(
  w: Pick<Words, "address">,
  part: {
    id: string;
    title: string;
    about: string;
    example: string;
    props?: readonly (readonly [string, string, string, string])[];
  },
  tool: Tool = "vp",
) {
  const run = runner(w.address, tool);
  const props = (part.props ?? []).map(
    ([n, type, without, note]) =>
      `- \`${n}\`${type ? `: ${type}` : ""}${without ? `, without it ${without}` : ""}${note ? `. ${note}` : ""}`,
  );
  return `Use the part "${part.title}" of Paradise UI, a component library on Base UI and Tailwind 4, in this project. ${part.about}

1. Is Paradise UI in this project? \`components.json\` names @paradise then. If not, run \`${run} init --yes\` first.
2. Put the part in, with what it needs:
${code(`${run} add ${part.id}`)}
   If it says that a file of yours stands in the way, show me what differs before you replace it.
3. Use it where I ask. If I have not said where, ask me.
${props.length ? `\nProps:\n${props.join("\n")}\n` : ""}
Example:
\`\`\`tsx
${part.example.trim()}
\`\`\`

Keep to this: colours, corners and heights come from the theme and never from className or #hex. Give every field and every picture button a label. No emojis and no em dashes. It has to work at 360 pixels and with the keyboard alone. Behaviour and texts that are there now stay as they are.
`;
}
