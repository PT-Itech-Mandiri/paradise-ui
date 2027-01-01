// serve.mjs [port]: the built site under /ui/, the registry under /r/ and the one for Cargo under /cargo/
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";

const DIST = resolve(import.meta.dirname, "..", process.env.PARADISE_DIST ?? "dist");
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".png": "image/png",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".tgz": "application/gzip",
};
export const serve = (port) =>
  new Promise((ready) => {
    const s = createServer(async (req, res) => {
      const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
      const at = path.startsWith("/ui/")
        ? path.slice(4).replace(/(^|\/)$/, "$1index.html")
        : /^\/(r|cargo)\//.test(path)
          ? path.slice(1)
          : null;
      try {
        if (at === null) throw new Error("not here");
        const data = await readFile(join(DIST, at));
        res
          .writeHead(200, {
            "content-type": TYPES[extname(at)] ?? "application/octet-stream",
            "access-control-allow-origin": "*",
          })
          .end(data);
      } catch {
        res.writeHead(404).end("Not found");
      }
    }).listen(port, "127.0.0.1", () => ready(s));
  });
if (process.argv[1] === import.meta.filename) {
  const port = Number(process.argv[2] ?? 4470);
  await serve(port);
  console.log(`http://127.0.0.1:${port}/ui/`);
}
