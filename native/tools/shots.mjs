// shots.mjs <style,style> <light,dark> [part,part] [rtl] [tag]: the native parts at phone size, each beside its web version.
// Needs both built: `expo export --platform web` here and `vp build` at the root. Pictures in out/native, ten parts on each.
import { b, close, native, OUT, page, settle, web } from "./stage.mjs";
import { PARTS } from "../docs/items.ts";

const [styles = "lobby", modes = "light", only = "all", way, tag = ""] = process.argv.slice(2);
const rtl = way === "rtl";
/** What opens over the page is taken as a whole screen. */
const opens = (role, name) => async (p) => {
  await p.getByRole(role, { name }).first().tap();
  await settle(p, 700);
};
const WHOLE = {
  dialog: opens("button", "Ask for a price"),
  menu: opens("button", "Actions"),
  select: async (p) => {
    // The showcase has a select of its own, for the style.
    await p
      .locator("[data-stage] [role=combobox], [data-testid=stage] [role=combobox]")
      .first()
      .tap();
    await settle(p, 700);
  },
  drawer: async (p) => {
    await p.getByRole("button", { name: "From below" }).tap();
    await settle(p, 700);
  },
  toast: async (p) => {
    await p.getByRole("button", { name: "Bad news" }).tap();
    await p.waitForTimeout(250);
    await p.getByRole("button", { name: "With undo" }).tap();
    await settle(p, 800);
  },
};
async function one(look, part) {
  const [n, w] = await Promise.all([page(look), page(look)]);
  // The web shows its loading screens on a page of their own.
  const webless = rtl || ["text", "tab-bar", "loading-bar", "loading-steps"].includes(part);
  await Promise.all([
    n.goto(native(part, look, rtl), { waitUntil: "networkidle" }),
    webless ? null : w.goto(web(part), { waitUntil: "networkidle" }),
  ]);
  const shot = { native: null, web: null };
  await n.getByTestId("stage").waitFor({ timeout: 15000 });
  await settle(n);
  if (WHOLE[part]) {
    await WHOLE[part](n);
    shot.native = await n.screenshot();
  } else {
    const box = await n.getByTestId("stage").boundingBox();
    shot.native = await n.screenshot({
      clip: {
        x: 0,
        y: Math.max(0, box.y - 20),
        width: 390,
        height: Math.min(box.height + 40, 800),
      },
    });
  }
  if (!webless) {
    await w.locator("[data-stage] > *").first().waitFor({ timeout: 15000 });
    // The showcase has a frame round the stage. Without it the part has the same room as on the phone.
    await w.addStyleTag({
      content:
        "main{padding-inline:0!important}[data-stage]{border:0!important;border-radius:0!important;padding:20px!important;min-height:0!important;display:block!important}",
    });
    await settle(w);
    if (WHOLE[part]) {
      await WHOLE[part](w);
      shot.web = await w.screenshot();
    } else shot.web = await w.locator("[data-stage]").screenshot();
  }
  await Promise.all([n.context().close(), w.context().close()]);
  return { part, ...shot };
}
for (const style of styles.split(","))
  for (const mode of modes.split(",")) {
    const look = { style, mode, accent: "red", density: null };
    const parts = only === "all" ? Object.keys(PARTS) : only.split(",");
    const got = [];
    for (let i = 0; i < parts.length; i += 2)
      got.push(
        ...(await Promise.all(
          parts
            .slice(i, i + 2)
            .map((x) =>
              one(look, x).catch(
                (e) => (console.log("FAIL", style, mode, x, e.message.slice(0, 500)), null),
              ),
            ),
        )),
      );
    const img = (d) =>
      d
        ? `<img src="data:image/png;base64,${d.toString("base64")}">`
        : `<p>${rtl ? "" : "Only a phone has this one."}</p>`;
    for (let k = 0; k * 10 < got.length; k++) {
      const sheet = await b.newPage({
        viewport: { width: 1720, height: 900 },
        deviceScaleFactor: 1,
      });
      await sheet.setContent(`<style>body{margin:0;padding:24px;font:600 15px sans-serif;background:#8b9098;color:#111;display:grid;grid-template-columns:repeat(2,1fr);gap:28px;width:max-content}
      section{display:grid;grid-template-columns:390px 390px;gap:10px;align-items:start;align-content:start}h2{grid-column:1/-1;margin:0;font-size:18px}h3{margin:0;font-size:13px}img{width:390px;display:block}p{margin:0;font-weight:400}</style>
      ${got
        .slice(k * 10, k * 10 + 10)
        .filter(Boolean)
        .map(
          (g) =>
            `<section><h2>${g.part}, ${style} ${mode}</h2><h3>Web</h3><h3>Native</h3><div>${img(g.web)}</div><div>${img(g.native)}</div></section>`,
        )
        .join("")}`);
      await sheet.screenshot({
        path: `${OUT}/pairs-${style}-${mode}${rtl ? "-rtl" : ""}${tag}-${k + 1}.png`,
        fullPage: true,
      });
      await sheet.close();
    }
  }
await close();
