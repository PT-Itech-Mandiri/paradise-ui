// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { gzipSync } from "node:zlib";
import { expect, it } from "vite-plus/test";
import { missing } from "../tools/native.mjs";
import { check, found, headers, serve, untar } from "../../tools/cloud-ui.mjs";

it("finds what may not go out to everybody", () => {
  for (const s of [
    "https://box.tail0000.ts.net:8456/r",
    "http://192.168.1.20/",
    "8.8.8.8",
    "/home/someone/code",
    "ssh cmmhero-main",
    "https://space.paradiseperkasa.com",
    "someone@paradiseperkasa.com",
    "as in Paradise Plaza",
    "Matched to paradise-space",
    "the rows of Space",
    "a Space preset",
    "Space-matched rows",
    "copied from pm-asset",
    "the files of Atrium",
    "Rp 12.500.000",
    "PT Maju Jaya",
    `sk-${"a".repeat(24)}`,
    "add @paradise/pipo",
    'data-slot="mascot"',
    "Flo waves",
    "export const flavo =",
    "a Pipe-Bot on a plinth",
  ])
    expect(found("a.md", s), s).toHaveLength(1);
  for (const s of [
    "https://ui.paradiseperkasa.com/r/button.json",
    "PT Paradise Perkasa",
    "http://127.0.0.1:5173",
    "version 1.10.0",
    '<path d="M10.1.2.3 4"/>',
    "disk-abcdefghijklmnopqrstuvwxyz",
    "a list with space for more",
    "between Enter and Space or a click",
    "the name, the logo and the characters",
    "flow, float, floor and flavour",
    "for space between two rows",
  ])
    expect(found("a.md", s), s).toEqual([]);
  expect(found("a.md", "Order by Ana Example.", ["Ana Example"])).toHaveLength(1);
  expect(found("a.md", "Banana Examples", ["Ana Example"])).toEqual([]);
});
it("knows a character by its drawing, also without a name and inside an address", () => {
  const helmet = "M4.3 -8.6A4.3 3.6 0 0 1 -2.1 -5.4A4.3 3.6 0 0 1 -2.1 -11.7";
  const face = "M47 33.1L47 33.1A3.6 3.6 0 0 1 43.3 36.7L43.3 36.7";
  for (const s of [
    `<path d="${helmet}"/>`,
    `outline:"${face}"`,
    `url("data:image/svg+xml,${encodeURIComponent(`<path d="${helmet}"/>`)}")`,
    JSON.stringify({ content: `const a = '<path d="${helmet}"/>'` }),
  ])
    expect(found("a.js", s), s).toEqual(["a.js: the drawing of one of our characters"]);
  expect(found("a.js", '<path d="M4 44h40v32H4z"/>')).toEqual([]);
});
it("stops the build for one character in one file", () => {
  const dir = mkdtempSync(join(tmpdir(), "cloud-ui-"));
  mkdirSync(join(dir, "r"));
  writeFileSync(join(dir, "r/helper.json"), '{"name":"helper","title":"Pipo"}');
  expect(check(dir, []).bad).toContain("r/helper.json: one of our characters: Pipo");
  rmSync(dir, { recursive: true });
});
it("looks into the command's package as well", () => {
  const head = Buffer.alloc(512);
  head.write("package/a.js", 0);
  head.write("00000000005", 124);
  head.write("0", 156);
  const body = Buffer.alloc(512);
  body.write("hello");
  const files = [...untar(gzipSync(Buffer.concat([head, body, Buffer.alloc(1024)])))];
  expect(files.map(([n, b]) => [n, b.toString()])).toEqual([["package/a.js", "hello"]]);
});
it("stops a folder that is not whole", () => {
  const dir = mkdtempSync(join(tmpdir(), "cloud-ui-"));
  writeFileSync(join(dir, "index.html"), "PT Maju Jaya");
  const { bad } = check(dir, []);
  expect(bad.join("\n")).toMatch(/_headers is not there[\s\S]*a real company: PT Maju Jaya/);
  rmSync(dir, { recursive: true });
});
it("stops a site without the previews of the phone parts", () => {
  const dir = mkdtempSync(join(tmpdir(), "cloud-ui-"));
  const put = (f: string, text: string) => {
    mkdirSync(dirname(join(dir, f)), { recursive: true });
    writeFileSync(join(dir, f), text);
  };
  const app = "native/_expo/static/js/web/index-1.js";
  const gone = "the preview of the phone parts is not there";
  const now = () => missing(join(dir, "native"), "/native");
  put("index.html", "");
  expect(check(dir, []).bad).toContain(gone);
  put("native/index.html", `<script src="/${app}" defer></script>`);
  expect(now()).toContain(`/${app} is not there`);
  put(app, 'a="/native/assets/packages/a.ttf"');
  put("native/THIRD-PARTY.txt", "");
  expect(now()).toEqual(["the preview has no fonts", "/native/assets/packages/a.ttf is not there"]);
  put("native/assets/packages/a.ttf", "");
  expect(now()).toEqual([]);
  // Built for another address, it would ask for its script in the wrong place.
  expect(missing(join(dir, "native"), "/ui/native")).toContain(`/${app} is not there`);
  put("native/assets/node_modules/b.ttf", "");
  expect(now()).toEqual(["a node_modules in the preview"]);
  expect(check(dir, []).bad).not.toContain(gone);
  rmSync(dir, { recursive: true });
});
it("sends the headers as Pages would", async () => {
  const dir = mkdtempSync(join(tmpdir(), "cloud-ui-"));
  const html = "<script>go()</script>";
  for (const d of ["r", "html"]) mkdirSync(join(dir, d));
  for (const [f, t] of [
    ["html/paradise.css", ""],
    ["index.html", html],
    ["404.html", "lost"],
    ["_headers", headers(html)],
    ["r/button.json", "{}"],
    ["r/paradise-ui.tgz", ""],
    ["r/paradise-ui-1a2b.tgz", ""],
  ] as const)
    writeFileSync(join(dir, f), t);
  const s = await serve(dir, 0);
  const at = s.address();
  if (!at || typeof at === "string") throw new Error("no port");
  const get = (p: string) => fetch(`http://127.0.0.1:${at.port}/${p}`);
  const home = await get("");
  expect(home.headers.get("content-security-policy")).toMatch(
    /script-src 'self' 'sha256-[\w+/=]+';/,
  );
  expect(home.headers.get("access-control-allow-origin")).toBeNull();
  const part = await get("r/button.json");
  expect(part.headers.get("access-control-allow-origin")).toBe("*");
  expect(part.headers.get("cache-control")).toBe("public, max-age=300");
  // A page of somebody else takes the stylesheet, the script and the fonts from here.
  const css = await get("html/paradise.css");
  expect(css.headers.get("access-control-allow-origin")).toBe("*");
  expect(css.headers.get("cache-control")).toBe("public, max-age=300");
  // A fresh name may be kept for ever, the one everybody types may not.
  expect((await get("r/paradise-ui-1a2b.tgz")).headers.get("cache-control")).toMatch(/immutable$/);
  expect((await get("r/paradise-ui.tgz")).headers.get("cache-control")).toBe("public, max-age=300");
  expect((await get("no/such")).status).toBe(404);
  expect((await get("_headers")).status).toBe(404);
  s.close();
  rmSync(dir, { recursive: true });
});
