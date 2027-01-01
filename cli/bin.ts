#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { parseArgs } from "node:util";
import { pathed } from "./alias.ts";
import { audit, markdown, type Report, summary } from "./audit.ts";
import { create, framework, frameworkAt } from "./create.ts";
import { type Data, FIRST, load, type Look, Stop } from "./data.ts";
import { type Framework, FRAMEWORK_GROUPS, FRAMEWORKS, startWords } from "./frameworks.ts";
import { about } from "./llms.ts";
import {
  clean,
  diff,
  init,
  install,
  installWords,
  migrate,
  plan,
  settle,
  write,
} from "./migrate.ts";
import { add, type Changes, depend } from "./parts.ts";
import { type Project, project, quiet, ready, slash, toolHere } from "./project.ts";
import { kindOf, listHtml, showHtml } from "./html.ts";
import { listNative, showNative } from "./native.ts";
import { PROMPTS, promptFor, type PromptId, runner, styleWord, wordsFor } from "./prompts.ts";
import { context, starterOf } from "./starter.ts";
import { DLX, type Tool, TOOLS } from "./tools.ts";

/** What `new` makes when nobody says. */
const DEFAULT = (FRAMEWORKS[0] as Framework).id;
const say = (s = "") => process.stdout.write(`${s}\n`);
const note = (s: string) => process.stderr.write(`${s}\n`);
const HELP = (d: Data) => `Paradise UI ${d.version}

  new <folder>        a new app with a menu, an example page and a page for the look
  init                the theme and the registry in a project that is there
  add <part...>       parts, with what they need. A file of yours is never replaced unless you say so
  audit               what is not from Paradise UI yet, with file and line. Changes nothing
  migrate             the part of the move that is safe, on a branch of its own
  prompt <kind>       a prompt for a coding agent: ${PROMPTS.join(", ")}
  list, show <part>   all parts; props and an example of one

The look       --style ${d.styles.map((s) => styleWord(d.styles, s.id)).join("|")}
               --accent ${d.accents.map((a) => a.id).join("|")}   --density ${d.densities.map((a) => a.id).join("|")}   --mode light|dark
new            --framework ${FRAMEWORKS.map((f) => f.id).join("|")}
               --yes no questions   --pm ${TOOLS.join("|")}   --no-install
               without --framework it is viteplus; without --pm what runs this command, else vp, else pnpm
init, add      --dry-run show and stop   --no-install   --pm ${TOOLS.join("|")}
add            --take replace a changed file of ours   --aside move your own file to ui/old/ and put ours in its place
audit          --only <file or folder>   --json   --out <file>   --save <name>   --compare <name or file>   --cwd <folder>
migrate        --dry-run   --take <parts> also swap copies that were changed here   --branch <name>   --no-install`;

const OPTIONS = {
  style: { type: "string" },
  accent: { type: "string" },
  density: { type: "string" },
  mode: { type: "string" },
  framework: { type: "string", short: "f" },
  template: { type: "string", short: "t" },
  pm: { type: "string" },
  yes: { type: "boolean", short: "y" },
  "no-install": { type: "boolean" },
  "dry-run": { type: "boolean" },
  take: { type: "string" },
  aside: { type: "boolean" },
  branch: { type: "string" },
  json: { type: "boolean" },
  only: { type: "string" },
  out: { type: "string", short: "o" },
  save: { type: "string" },
  compare: { type: "string" },
  cwd: { type: "string" },
  help: { type: "boolean", short: "h" },
} as const;

/** An old copy that a package manager kept hands over to the new one. */
async function fresh(d: Data) {
  if (process.env.PARADISE_FRESH || process.env.PARADISE_DATA) return;
  try {
    const r = await fetch(`${d.address}/r/cli.json`, { signal: AbortSignal.timeout(2500) });
    if (!r.ok) return;
    const now = (await r.json()) as { hash?: string; file?: string };
    if (!now.hash || now.hash === d.hash || !/^[0-9a-f]+$/.test(now.hash)) return;
    const file = `${d.address}/r/paradise-ui-${now.hash}.tgz`;
    note("There is a newer paradise-ui. Taking that one.");
    const here = toolHere();
    const [cmd, ...args] = [
      ...DLX[here === "vp" || here === "pnpm" ? here : "npm"].split(" "),
      file,
    ];
    const done = spawnSync(cmd as string, [...args, ...process.argv.slice(2)], {
      stdio: "inherit",
      env: { ...process.env, PARADISE_FRESH: "1" },
      shell: process.platform === "win32",
    });
    if (!done.error) process.exit(done.status ?? 1);
  } catch {
    // Without a connection the copy that is here still works.
  }
}
function lookFrom(
  d: Data,
  o: { style?: string; accent?: string; density?: string; mode?: string },
): Partial<Look> {
  const one = (what: string, value: string | undefined, all: string[], names = all) => {
    if (value !== undefined && !all.includes(value))
      throw new Stop(`--${what} ${value} is not there. There are: ${names.join(", ")}.`);
    return value;
  };
  // By the name people read as well: --style linen.
  const named = d.styles.find((s) => s.name.toLowerCase() === o.style?.toLowerCase());
  const style = one(
    "style",
    named?.id ?? o.style,
    d.styles.map((s) => s.id),
    d.styles.map((s) => styleWord(d.styles, s.id)),
  );
  const accent = one(
    "accent",
    o.accent,
    d.accents.map((s) => s.id),
  );
  const density = one(
    "density",
    o.density,
    d.densities.map((s) => s.id),
  );
  const mode = one("mode", o.mode, ["light", "dark"]) as Look["mode"] | undefined;
  return {
    ...(style && { style }),
    ...(accent && { accent }),
    ...(density && { density }),
    ...(mode && { mode }),
  };
}
async function ask(
  d: Data,
  given: Partial<Look>,
  made: string | undefined,
): Promise<{ look: Look; made: string }> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const pick = async (
    what: string,
    all: { id: string; words: string; under?: string }[],
    first: string,
  ) => {
    say(`\n${what}`);
    all.forEach((a, i) => {
      if (a.under && a.under !== all[i - 1]?.under) say(`  ${a.under}`);
      say(`  ${String(i + 1).padStart(2)}  ${a.words}${a.id === first ? "  (Enter)" : ""}`);
    });
    for (;;) {
      const t = (await rl.question("> ")).trim().toLowerCase();
      const hit = t
        ? (all[Number(t) - 1] ?? all.find((a) => a.id === t))
        : all.find((a) => a.id === first);
      if (hit) return hit.id;
      say(`A number from 1 to ${all.length}, please.`);
    }
  };
  try {
    const fw =
      made ??
      (await pick(
        "Made with?",
        FRAMEWORKS.map((f) => ({
          id: f.id,
          words: `${f.name.padEnd(30)} ${f.about}`,
          under: FRAMEWORK_GROUPS[f.group],
        })),
        DEFAULT,
      ));
    const style =
      given.style ??
      (await pick(
        "Which style?",
        d.styles.map((s) => ({ id: s.id, words: `${s.name.padEnd(9)} ${s.about}` })),
        FIRST.style,
      ));
    const accent =
      given.accent ??
      (await pick(
        "Which lead colour?",
        d.accents.map((s) => ({ id: s.id, words: s.id })),
        FIRST.accent,
      ));
    const own = d.styles.find((s) => s.id === style)?.density ?? "regular";
    const density =
      given.density ??
      (await pick(
        "How much room?",
        d.densities.map((s) => ({ id: s.id, words: s.id })),
        own,
      ));
    const mode =
      given.mode ??
      ((await pick(
        "Light or dark first?",
        [
          { id: "light", words: "light" },
          { id: "dark", words: "dark" },
        ],
        "light",
      )) as Look["mode"]);
    return { look: { style, accent, density: density === own ? null : density, mode }, made: fw };
  } finally {
    rl.close();
  }
}
/** Where reports of a project are kept: in its git folder, so they are never in the way of a commit. */
function keep(p: Project, name: string) {
  if (!/^[\w-]+$/.test(name))
    throw new Stop("A name for a saved audit has only letters, numbers and dashes.");
  const at = quiet(p.root, "rev-parse", "--git-path", `paradise/${name}.json`);
  if (!at)
    throw new Stop(
      "--save keeps the audit in the git folder, and this project has none. Use --json --out <file>.",
    );
  return isAbsolute(at) ? at : resolve(p.root, at);
}
const put = (file: string, text: string) => {
  mkdirSync(dirname(resolve(file)), { recursive: true });
  writeFileSync(resolve(file), text);
};
function shown(p: Project, c: Changes) {
  settle(p, c);
  return [...c.keys()].sort();
}

async function main() {
  const d = load();
  let parsed;
  try {
    parsed = parseArgs({ options: OPTIONS, allowPositionals: true });
  } catch (e) {
    throw new Stop(`${(e as Error).message}\n"paradise-ui --help" shows what there is.`);
  }
  const { values: o, positionals } = parsed;
  const [command, ...rest] = positionals;
  if (!command || o.help) return say(HELP(d));
  await fresh(d);
  const look = lookFrom(d, o);
  const asked = o.pm as Tool | undefined;
  if (asked && !TOOLS.includes(asked))
    throw new Stop(`--pm ${asked} is not there. There are: ${TOOLS.join(", ")}.`);
  const doInstall = !o["no-install"];
  const here = (folder = o.cwd ?? ".") => pathed(project(folder));

  if (command === "new") {
    const to = rest[0];
    if (!to) throw new Stop("Say how the folder is called: paradise-ui new my-app");
    const pm = asked ?? toolHere();
    const named = o.framework ?? o.template;
    if (named) framework(named);
    const person = process.stdin.isTTY && process.stdout.isTTY && !o.yes;
    const wish = person
      ? await ask(d, look, named)
      : { look: { ...FIRST, ...look }, made: named ?? DEFAULT };
    const fw = framework(wish.made);
    const made = await create(d, to, fw, wish.look, pm, say);
    const l = wish.look;
    say(
      `Paradise UI is in it: ${l.style} with ${l.accent}${l.density ? `, ${l.density}` : ""}, ${l.mode}`,
    );
    const node = fw.npm !== false && existsSync(join(made.root, "package.json"));
    if (doInstall && node) {
      say(`Installing with ${pm}`);
      const more = install(made.root, pm);
      if (more) say(more);
    }
    const at = relative(process.cwd(), made.root) || ".";
    return say(
      `\n  cd ${at}\n${doInstall || !node ? "" : `  ${installWords(pm)}\n`}  ${startWords(fw, pm)}\n\n${[...made.lines, "README.md says where everything is, and AGENTS.md tells a coding agent how the parts are used."].join("\n")}`,
    );
  }
  if (command === "list" || (command === "show" && rest.length)) {
    // Asked for by name, or what the folder is made with.
    const named = o.framework ?? o.template;
    const at = named ? framework(named) : frameworkAt(resolve(o.cwd ?? "."));
    if (at?.parts === "native")
      return say(command === "list" ? listNative() : rest.map(showNative).join("\n"));
    if (at?.parts === "css")
      return say(
        command === "list" ? listHtml() : rest.map((n) => showHtml(n, kindOf(at.id))).join("\n"),
      );
  }
  if (command === "list") {
    for (const [g, label] of Object.entries(d.groups)) {
      const all = Object.entries(d.parts).filter(([, p]) => p.group === g);
      if (all.length) say(`\n${label}`);
      for (const [n, p] of all) say(`  ${n.padEnd(22)} ${p.about}`);
    }
    return;
  }
  if (command === "show") {
    if (!rest.length) throw new Stop("Say which part: paradise-ui show dialog");
    for (const n of rest) {
      if (!d.parts[n])
        throw new Stop(`There is no part "${n}". "paradise-ui list" shows them all.`);
      say(about(d, n, d.examples[n]));
    }
    return;
  }
  if (command === "prompt") {
    const kind = rest[0] as PromptId | undefined;
    if (!kind || !PROMPTS.includes(kind))
      throw new Stop(`Say which one: paradise-ui prompt ${PROMPTS.join("|")}`);
    const fw = framework(o.framework ?? o.template ?? DEFAULT);
    return process.stdout.write(
      promptFor(kind, wordsFor(d), { ...FIRST, ...look }, { tool: asked ?? toolHere(), fw }),
    );
  }
  if (command === "audit") {
    const p = project(rest[0] ?? o.cwd ?? ".");
    const only = o.only && slash(p.root, resolve(p.root, o.only));
    const r = audit(p, d, new Map(), only);
    if (only && !r.files) throw new Stop(`There is no code under ${only} in ${p.root}.`);
    let before: Report | undefined;
    if (o.compare) {
      const at = /[./\\]/.test(o.compare) ? resolve(o.compare) : keep(p, o.compare);
      try {
        before = JSON.parse(readFileSync(at, "utf8")) as Report;
      } catch {
        throw new Stop(
          `There is no saved audit ${o.compare}. Make one first: paradise-ui audit --save ${o.compare}`,
        );
      }
    }
    const text = o.json ? `${JSON.stringify(r, null, 2)}\n` : markdown(r, before);
    if (o.save) {
      put(keep(p, o.save), JSON.stringify(r));
      note(`Kept as ${o.save}, in the git folder. Later: audit --compare ${o.save}`);
    }
    if (o.out) {
      put(o.out, text);
      say(summary(r, before));
      say(`\nEverything with file and line: ${o.out}`);
    } else if (o.json) process.stdout.write(text);
    else if (process.stdout.isTTY || o.save) {
      say(summary(r, before));
      say("\nEverything with file and line: audit --out audit.md");
    } else process.stdout.write(text);
    return;
  }
  if (command === "init" || command === "add") {
    if (command === "add" && !rest.length)
      throw new Stop(
        'Say which parts: paradise-ui add button dialog. "paradise-ui list" shows them all.',
      );
    const at = resolve((command === "init" ? rest[0] : undefined) ?? o.cwd ?? ".");
    const known = frameworkAt(at);
    if (known && known.parts !== "react") {
      const starter = await starterOf(known.id);
      const c = context({
        data: d,
        fw: known,
        look: { ...FIRST, ...look },
        asked: look,
        pm: asked ?? (existsSync(join(at, "package.json")) ? project(at).pm : toolHere()),
        root: at,
        name: basename(at),
        run: runner(d.address, asked ?? toolHere()),
      });
      if (command === "init") await starter.setup?.(c);
      else if (starter.add) await starter.add(c, rest);
      else
        throw new Stop(
          `With ${known.name} every part is already in the project, so there is nothing to add.`,
        );
      const p = {
        root: at,
        has: (f: string) => existsSync(join(at, f)),
        read: (f: string) => readFileSync(join(at, f), "utf8"),
      } as Project;
      settle(p, c.changes);
      for (const l of c.lines) say(`- ${l}`);
      if (o["dry-run"])
        return say(
          c.changes.size ? `\n${diff(p, c.changes)}\nNothing was written.` : "\nNothing to do.",
        );
      if (!c.changes.size) return say("Nothing to do: it is all there.");
      write(p, c.changes);
      say(`Written: ${[...c.changes.keys()].sort().join(", ")}`);
      if (c.added.length && doInstall) {
        say(`Installing with ${c.pm}`);
        const more = install(at, c.pm);
        if (more) say(more);
      } else if (c.added.length) say(`Then: ${installWords(c.pm)}`);
      return;
    }
    const p = here(command === "init" ? rest[0] : undefined);
    const r = init(p, d, command === "init" ? look : {});
    const c = r.changes;
    const lines = [...r.done];
    let npm = r.npm;
    let stop = false;
    if (command === "add") {
      const a = add(p, d, rest, c, {
        take: new Set(o.take === undefined ? [] : o.take.split(",")),
        aside: o.aside,
      });
      npm = [...npm, ...a.npm];
      if (a.wrote.length) lines.push(`put in: ${a.wrote.join(", ")}`);
      if (a.same.length) lines.push(`there already: ${a.same.length} files`);
      for (const m of a.moved)
        lines.push(
          `${m.from} is now ${m.to}. ${m.users.length === 1 ? m.users[0] : `${m.users.length} files`} still ${m.users.length === 1 ? "uses" : "use"} the old one`,
        );
      if (a.kept.length) {
        stop = true;
        lines.push(
          `NOT replaced, because they are yours or were changed here: ${a.kept.join(", ")}`,
          `${a.wrote.length ? "What came in now is made for ours of these and may not fit yours. " : ""}Run it again with one of these:`,
          "  --aside       moves a file of yours to ui/old/, with those who import it, and puts ours in its place",
          "  --take <part> replaces it, and your changes to it are gone",
        );
      }
    }
    const added = depend(p, c, new Set(npm));
    if (added.length) lines.push(`package.json: ${added.join(", ")}`);
    const names = shown(p, c);
    for (const l of lines) say(`- ${l}`);
    for (const l of r.left) say(`- ${l.what} (${l.where.join(", ")}): ${l.why}`);
    if (o["dry-run"]) {
      say(names.length ? `\n${diff(p, c)}\nNothing was written.` : "\nNothing to do.");
      return;
    }
    if (!names.length) say("Nothing to do: it is all there.");
    write(p, c);
    if (added.length && doInstall) {
      const pm = asked ?? p.pm;
      say(`Installing with ${pm}`);
      const more = install(p.root, pm);
      if (more) say(more);
    } else if (added.length) say(`Then: ${installWords(asked ?? p.pm)}`);
    if (stop) process.exitCode = 2;
    return;
  }
  if (command === "migrate") {
    const found = here(rest[0]);
    const p = { ...found, pm: asked ?? found.pm };
    const take = new Set((o.take ?? "").split(",").filter(Boolean));
    const branch = o.branch ?? "paradise-ui";
    const tell = (r: {
      done: string[];
      left: { what: string; where: string[]; why: string }[];
    }) => {
      if (r.done.length) say(`Done by itself\n${r.done.map((l) => `- ${l}`).join("\n")}\n`);
      if (r.left.length)
        say(
          `Left for you or an agent\n${r.left.map((l) => `- ${l.what} (${l.where.join(", ")}): ${l.why}`).join("\n")}\n`,
        );
    };
    if (o["dry-run"]) {
      ready(p);
      clean(p);
      const r = plan(p, d, look, { take, types: doInstall });
      if (r.changes.size) say(diff(p, r.changes));
      tell(r);
      say(
        r.changes.size
          ? "Nothing was written. The real run also asks the project's own type check, and takes back what does not fit."
          : "Nothing more to do by itself.",
      );
      return;
    }
    const before = audit(p, d);
    const r = migrate(p, d, look, { take, branch, install: doInstall, say: note });
    if (!r.changes.size) {
      tell(r);
      return say("Nothing more to do by itself. No file was changed.");
    }
    const after = audit(project(p.root), d);
    const at = quiet(p.root, "rev-parse", "--git-path", "paradise/before.json");
    if (at) {
      const file = isAbsolute(at) ? at : join(p.root, at);
      try {
        readFileSync(file);
      } catch {
        put(file, JSON.stringify(before));
      }
    }
    tell(r);
    say(`${summary(after, before)}\n`);
    say(
      `The branch is ${r.branch}. ${r.committed ? "It is one commit." : `git did not take the commit, so the changes lie there uncommitted: ${r.commitWhy}`}`,
    );
    say(
      `Types: ${r.types === "checked" ? "checked, nothing new is wrong" : "not checked, there was no TypeScript installed to ask"}.`,
    );
    say(
      `Back to where you were: ${r.committed ? "" : "git checkout -- . && git clean -fd && "}git switch ${r.from} && git branch -D ${r.branch}`,
    );
    return say(
      `What is left, with file and line: paradise-ui audit --out audit.md. For an agent: paradise-ui prompt migrate`,
    );
  }
  throw new Stop(`There is no command "${command}".\n\n${HELP(d)}`);
}
try {
  await main();
} catch (e) {
  if (!(e instanceof Stop)) throw e;
  note(e.message);
  process.exitCode = 1;
}
