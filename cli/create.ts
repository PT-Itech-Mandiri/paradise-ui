import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { type Data, FIRST, type Look, Stop } from "./data.ts";
import { extras } from "./foundations.ts";
import { type Framework, frameworkOf, FRAMEWORKS } from "./frameworks.ts";
import { write } from "./migrate.ts";
import { json, type Project, quiet } from "./project.ts";
import { runner } from "./prompts.ts";
import { setupReact } from "./react.ts";
import { context, starterOf } from "./starter.ts";
import { DLX, manager } from "./tools.ts";

export function framework(id: string): Framework {
  const one = FRAMEWORKS.find((f) => f.id === id);
  if (!one)
    throw new Stop(
      `There is no starter "${id}". There are:\n${FRAMEWORKS.map((f) => `  ${f.id.padEnd(16)} ${f.name}: ${f.about}`).join("\n")}`,
    );
  return one;
}
/** What a folder that is there is made with, from its package.json and composer.json. */
export function frameworkAt(root: string): Framework | null {
  const deps: Record<string, string> = {};
  for (const [f, keys] of [
    ["composer.json", ["require", "require-dev"]],
    ["package.json", ["dependencies", "devDependencies"]],
  ] as const)
    if (existsSync(join(root, f))) {
      const o = json(readFileSync(join(root, f), "utf8"));
      for (const k of keys) Object.assign(deps, o[k]);
    }
  return frameworkOf(deps, (f) => existsSync(join(root, f)));
}
/** The framework's own command, as a person would type it. */
export function official(fw: Framework, name: string, pm: Project["pm"]): string[] {
  const args = fw.made.args.map((a) =>
    a.replaceAll("{name}", name).replaceAll("{pm}", manager(pm)),
  );
  // Yarn 1 has no dlx, so yarn borrows npx here.
  const dlx = DLX[pm === "yarn" ? "npm" : pm].split(" ");
  return fw.made.by === "npm" ? [...dlx, ...args] : [fw.made.by, ...args];
}
/** Only the pieces a shell of Windows would take apart need quotes. */
const quoted = (a: string) => (/^[\w@./:=~-]+$/.test(a) ? a : `"${a}"`);

/** What a command said last, without the lines about its download. */
const reason = (text: string) =>
  text
    // oxlint-disable-next-line no-control-regex -- the colours of a terminal
    .replaceAll(/\u001B\[[\d;]*m/g, "")
    .split("\n")
    .filter(
      (l) =>
        l.trim() &&
        !/Progress: resolved|^Pack(?:ages|ing)|^[+\u2191\u2193]|store is at|^dependencies:/.test(
          l.trim(),
        ),
    )
    .slice(-15)
    .join("\n");
function call([cmd, ...args]: string[], cwd: string, fw: Framework) {
  const win = process.platform === "win32";
  const r = spawnSync(cmd as string, win ? args.map(quoted) : args, {
    cwd,
    stdio: ["ignore", "pipe", "pipe"],
    encoding: "utf8",
    shell: win,
    env: {
      ...process.env,
      ...fw.made.env,
      CI: "1",
      npm_config_user_agent: undefined,
    } as NodeJS.ProcessEnv,
  });
  if ((r.error as NodeJS.ErrnoException | undefined)?.code === "ENOENT")
    throw new Stop(
      `${cmd} is not on this computer. ${fw.name} needs ${(fw.needs.length ? fw.needs : [cmd]).join(" and ")}: ${fw.docs}`,
    );
  if (r.error || r.status !== 0)
    throw new Stop(
      `The command of ${fw.name} did not work:\n  ${[cmd, ...args].join(" ")}\n\n${reason(`${r.stdout ?? ""}\n${r.stderr ?? r.error ?? ""}`)}`,
    );
}
/** Puts Paradise UI on an app that its framework's command has just made. */
export async function dress(
  data: Data,
  root: string,
  fw: Framework,
  asked: Partial<Look>,
  pm: Project["pm"],
) {
  const starter = await starterOf(fw.id);
  const look = { ...FIRST, ...asked };
  const c = context({
    data,
    fw,
    look,
    asked: look,
    pm,
    root,
    name: basename(root),
    run: runner(data.address, pm),
  });
  try {
    await starter.prepare?.(c);
    if (starter.setup) await starter.setup(c);
    else setupReact(c);
    await starter.example?.(c);
    extras(c);
  } catch (e) {
    if (!(e instanceof Stop) || fw.made.by === "own") throw e;
    throw new Stop(
      `${e.message}\n\n${root} is there as ${fw.name} makes it, without Paradise UI. Delete the folder to try again.`,
    );
  }
  write({ root }, c.changes);
  return c;
}
/** The app as its framework makes it, then our theme, parts and pages on top. */
export async function create(
  data: Data,
  to: string,
  fw: Framework,
  asked: Partial<Look>,
  pm: Project["pm"],
  say: (line: string) => void,
) {
  const root = resolve(to);
  const name = basename(root);
  if (!/^[a-z0-9][a-z0-9._-]*$/.test(name))
    throw new Stop(
      `"${name}" cannot be the name of an app. Take small letters, numbers and dashes, such as my-app.`,
    );
  if (existsSync(root) && readdirSync(root).length)
    throw new Stop(
      `${root} is not empty. Take another name, or use "init" for a project that is there. Nothing was changed.`,
    );
  if (!existsSync(dirname(root))) throw new Stop(`There is no folder ${dirname(root)}.`);
  if (fw.made.by === "own") mkdirSync(root, { recursive: true });
  else {
    const cmd = official(fw, name, pm);
    say(`Making it with the command of ${fw.name}: ${cmd.map(quoted).join(" ")}`);
    call(cmd, dirname(root), fw);
    if (!existsSync(root))
      throw new Stop(`The command of ${fw.name} ended without making ${root}.`);
    for (const more of fw.made.after ?? []) {
      say(`Then: ${more.map(quoted).join(" ")}`);
      call(more, root, fw);
    }
  }
  const c = await dress(data, root, fw, asked, pm);
  if (quiet(root, "rev-parse", "--is-inside-work-tree") !== "true") quiet(root, "init", "-q");
  return { root, name, lines: c.lines };
}
