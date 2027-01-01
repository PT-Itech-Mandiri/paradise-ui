/** The words of each tool a command can be typed with. No Node in here: the site reads it too. */
export const TOOLS = ["vp", "pnpm", "npm", "yarn", "bun"] as const;
export type Tool = (typeof TOOLS)[number];
/** `vp` is a front for a package manager. Where one has to be named, such as `--use-{pm}`, a new app gets pnpm. */
export const manager = (t: Tool) => (t === "vp" ? "pnpm" : t);
/** Runs a package without installing it. */
export const DLX: Record<Tool, string> = {
  vp: "vp dlx",
  pnpm: "pnpm dlx",
  npm: "npx --yes",
  yarn: "yarn dlx",
  bun: "bunx",
};
/** Before the name of a script in package.json. */
export const RUNS: Record<Tool, string> = {
  vp: "vp run",
  pnpm: "pnpm",
  npm: "npm run",
  yarn: "yarn",
  bun: "bun run",
};
/** Runs a program the project has installed. */
export const EXEC: Record<Tool, string> = {
  vp: "vp exec",
  pnpm: "pnpm exec",
  npm: "npx",
  yarn: "yarn exec",
  bun: "bunx",
};
