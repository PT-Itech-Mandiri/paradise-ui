// shots.mjs <style,style> [react,php]: both sorts of sheets, or one. Pictures of React beside HTML, PHP and Blade in out/html, light and dark, 1440 and 360
import { mkdirSync } from "node:fs";
import { go, launch, OUT, serve } from "./lib.mjs";

const styles = (process.argv[2] ?? "lobby,steel").split(",");
mkdirSync(OUT, { recursive: true });
const NAME = { react: "React", html: "HTML and CSS", php: "Plain PHP", blade: "Laravel Blade" };
const b = await launch();
const sorts = (process.argv[3] ?? "react,php").split(",");
const stop = await serve("react", "html", ...(sorts.includes("php") ? ["php", "blade"] : []));
async function wrong(p, kind) {
  if (kind === "react") return;
  await p.locator("[name=mail]").fill("ana.example.com");
  await p.getByRole("button", { name: "Save customer" }).click();
  await p.waitForSelector("[aria-invalid=true]");
  await p.evaluate(() => (document.activeElement?.blur(), scrollTo(0, 0)));
  await p.mouse.move(2, 2);
}
const click = (name) => async (p) => {
  await p.getByRole("button", { name }).click();
  await p.waitForTimeout(60);
  if (name === "Actions") await p.keyboard.press("ArrowDown");
};
const select = async (p) => {
  await p.locator("[name=terms], [data-slot=select-trigger]").last().click();
  await p.waitForTimeout(80);
  await p.keyboard.press("ArrowDown");
};
async function shot(kind, look, width, act, how = {}) {
  const p = await go(b, kind, look, {
    width,
    height: how.height ?? 760,
    path: kind === "react" && act === wrong ? "#wrong" : "",
  });
  await act?.(p, kind);
  await p.waitForTimeout(350);
  const data = await p.screenshot({ fullPage: how.full ?? false });
  await p.context().close();
  return `data:image/png;base64,${data.toString("base64")}`;
}
async function sheet(file, cells, columns, width) {
  const p = await b.newPage({ viewport: { width: columns * (width + 24) + 24, height: 400 } });
  await p.setContent(`<style>body{margin:0;padding:24px;display:grid;grid-template-columns:repeat(${columns},${width}px);gap:24px;background:#8b8f96;font:600 20px system-ui;color:#111}
    figure{margin:0;display:grid;gap:6px;align-content:start}img{display:block;width:${width}px}</style>
    ${cells.map(([name, src]) => `<figure><figcaption>${name}</figcaption><img src="${src}"></figure>`).join("")}`);
  await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  const to = process.env.ENGINE ? `${process.env.ENGINE}-${file}` : file;
  await p.screenshot({ path: `${OUT}/${to}.png`, fullPage: true });
  await p.close();
  console.log(`${to}.png`);
}
if (sorts.includes("react"))
  await Promise.all(
    styles.map(async (style) => {
      for (const width of [1440, 360]) {
        const cells = [];
        for (const mode of ["light", "dark"])
          for (const kind of ["react", "html"])
            cells.push([
              `${NAME[kind]}, ${style} ${mode}`,
              await shot(kind, { style, mode }, width, wrong, { full: true }),
            ]);
        await sheet(`first-${style}-${width}`, cells, width === 360 ? 4 : 2, width);
      }
      const open = [];
      for (const [mode, act] of [
        ["light", click("New order")],
        ["dark", click("New order")],
        ["light", click("Actions")],
        ["dark", click("Actions")],
        ["light", select],
        ["dark", select],
      ])
        for (const kind of ["react", "html"])
          open.push([
            `${NAME[kind]}, ${style} ${String(mode)}`,
            await shot(kind, { style, mode }, 1100, act, { height: 720 }),
          ]);
      await sheet(`open-${style}`, open, 4, 1100);
    }),
  );
if (sorts.includes("php")) {
  const cells = [];
  for (const [style, mode] of [
    [styles[0], "light"],
    [styles.at(-1), "dark"],
  ])
    for (const kind of ["php", "blade"])
      cells.push([
        `${NAME[kind]}, ${style} ${mode}`,
        await shot(kind, { style, mode }, 1440, wrong, { full: true }),
      ]);
  await sheet("first-php-blade-1440", cells, 2, 1440);
  const small = [];
  for (const [style, mode] of [
    [styles[0], "light"],
    [styles.at(-1), "dark"],
  ])
    for (const kind of ["php", "blade"])
      small.push([
        `${NAME[kind]}, ${style} ${mode}`,
        await shot(kind, { style, mode }, 360, wrong, { full: true }),
      ]);
  await sheet("first-php-blade-360", small, 4, 360);
}
await b.close();
stop();
