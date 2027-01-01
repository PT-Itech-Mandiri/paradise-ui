import { dressPages, LINES, putParadise, putTypes, wordsHtml } from "./html.ts";
import type { Context } from "./starter.ts";

/** Vue and Svelte with Vite: what lies in public/ is served as it is, so Vite does not take our stylesheet apart. */
export function setupVite(c: Context) {
  putParadise(c, "public/paradise/");
  if (c.has("tsconfig.json")) putTypes(c, "src/paradise.d.ts");
  dressPages(c, c.has("index.html") ? ["index.html"] : [], LINES("/paradise/"));
}
export function exampleVite(
  c: Context,
  from: string,
  demo: string[],
  w: { pages: string; code: string },
) {
  for (const f of demo) if (c.has(f)) c.remove(f);
  c.copy(from);
  const was = c.read("index.html");
  const page = was.replace(/<title>[^<]*<\/title>/, `<title>${c.title}</title>`);
  if (page !== was) c.put("index.html", page);
  const dev = c.pm === "npm" || c.pm === "bun" ? `${c.pm} run` : c.pm;
  wordsHtml(c, {
    needs: "Node.js 22 or newer.",
    start: `\`\`\`bash\n${c.pm} install\n${dev} dev\n${dev} build\n\`\`\``,
    pages: w.pages,
    parts:
      "`public/paradise/`. It is ours and a newer copy takes its place, so write your rules elsewhere. `src/paradise.d.ts` tells TypeScript what the script can do.",
    code: w.code,
  });
}
