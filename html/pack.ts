// pack.ts: the plain HTML page for people without a terminal, after build.ts: dist/html/paradise-html.zip (open index.html and it
// works) and dist/html/snippet.txt (one file to paste, with our stylesheet from the web). And dist/html/parts/<id>.html, every
// part alone on a page, for the frames of the docs.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { crc32, deflateRawSync } from "node:zlib";
import { filesOf } from "../cli/starter.ts";
import { PARTS, whole } from "./docs.ts";
import { HTML_PARTS } from "./items.ts";

const OUT = resolve(process.env.PARADISE_HTML ?? join(import.meta.dirname, "../dist/html"));
/** What stands in the starters where the command fills in the answers of a person. */
export const SAMPLE = {
  name: "my-company",
  title: "My company",
  style: "lobby",
  accent: "red",
  densityAttr: "",
  dark: "",
};
const WEB = "https://ui.paradiseperkasa.com/html";

/** A part alone on a page. The site lets no script run that stands in a page, so what an example does is a file beside it. */
function alone(id: string) {
  const code: string[] = [];
  const body = whole(id).replaceAll(/<script>([^]*?)<\/script>/g, (_, js: string) => {
    code.push(js.trim());
    return `<script src="${id}.js"></script>`;
  });
  const frame = body.includes('class="pd-shell"');
  const page = `<!doctype html>
<html lang="en" data-style="lobby" data-accent="red">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>${HTML_PARTS[id]?.title} · Paradise UI without React</title>
    <link rel="stylesheet" href="../paradise.css" />
    <script src="../paradise.js"></script>${
      HTML_PARTS[id]?.play
        ? `\n    <link rel="stylesheet" href="../paradise-play.css" />\n    <script src="../paradise-play.js"></script>`
        : ""
    }
  </head>
  <body${frame ? "" : ' style="padding: 1.5rem"'}>
${body}
  </body>
</html>
`;
  return [page, code.join("\n")] as const;
}
/** A zip as every system opens it. The time is always the same, so the same files make the same zip. */
export function zip(files: Map<string, Uint8Array>): Buffer {
  const body: Buffer[] = [];
  const list: Buffer[] = [];
  let at = 0;
  for (const [name, data] of files) {
    const path = Buffer.from(name);
    const small = deflateRawSync(data, { level: 9 });
    const head = Buffer.alloc(26);
    head.writeUInt16LE(20, 0); // version
    head.writeUInt16LE(0x0800, 2); // names in UTF-8
    head.writeUInt16LE(8, 4); // deflate
    head.writeUInt32LE(0x5c210000, 6); // 1 January 2026
    head.writeUInt32LE(crc32(data), 10);
    head.writeUInt32LE(small.length, 14);
    head.writeUInt32LE(data.length, 18);
    head.writeUInt16LE(path.length, 22);
    body.push(Buffer.from("PK\x03\x04"), head, path, small);
    const end = Buffer.alloc(14);
    end.writeUInt32LE(at, 10);
    list.push(Buffer.from("PK\x01\x02\x14\x00", "latin1"), head, end, path);
    at += 4 + head.length + path.length + small.length;
  }
  const names = Buffer.concat(list);
  const last = Buffer.alloc(18);
  last.writeUInt16LE(files.size, 4);
  last.writeUInt16LE(files.size, 6);
  last.writeUInt32LE(names.length, 8);
  last.writeUInt32LE(at, 12);
  return Buffer.concat([...body, names, Buffer.from("PK\x05\x06"), last]);
}
if (process.argv[1] === import.meta.filename) {
  const page = filesOf("html/files", SAMPLE);
  const files = new Map<string, Uint8Array>();
  for (const [f, text] of page) files.set(`my-page/${f}`, Buffer.from(text));
  for (const f of readdirSync(OUT, { recursive: true, withFileTypes: true }))
    if (
      f.isFile() &&
      !/[\\/]parts$/.test(f.parentPath) &&
      /\.(css|js|woff2|txt|svg|html)$/.test(f.name) &&
      f.name !== "snippet.txt"
    ) {
      const from = join(f.parentPath, f.name);
      files.set(
        `my-page/paradise/${relative(OUT, from).replaceAll("\\", "/")}`,
        readFileSync(from),
      );
    }
  mkdirSync(join(OUT, "parts"), { recursive: true });
  for (const id of PARTS) {
    const [html, js] = alone(id);
    writeFileSync(join(OUT, `parts/${id}.html`), html);
    if (js) writeFileSync(join(OUT, `parts/${id}.js`), `${js}\n`);
  }
  const data = zip(files);
  writeFileSync(join(OUT, "paradise-html.zip"), data);
  // One file: the same page with its style and script inside, and ours from the web.
  const words = (f: string) => {
    const text = page.get(f);
    if (typeof text !== "string") throw new Error(`The starter has no ${f}`);
    return text;
  };
  const one = words("index.html")
    .replace(/ *<!--\n\s+Paradise UI lies[\s\S]*?-->\n/, "")
    .replaceAll('"paradise/', `"${WEB}/`)
    .replace(
      / *<link rel="stylesheet" href="style.css" \/>\n/,
      () => `    <style>\n${words("style.css")}    </style>\n`,
    )
    .replace(/ *<script src="app.js" defer><\/script>\n/, "")
    .replace("  </body>", () => `    <script>\n${words("app.js")}    </script>\n  </body>`);
  if (/"(style\.css|app\.js|paradise\/)/.test(one))
    throw new Error("snippet.txt still needs a file beside it");
  writeFileSync(join(OUT, "snippet.txt"), one);
  console.log(
    `paradise-html.zip ${(data.length / 1024).toFixed(0)} KB, ${files.size} files; snippet.txt ${(one.length / 1024).toFixed(0)} KB`,
  );
}
