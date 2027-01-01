// starters.mjs <folder with orders-expo/ and orders-react-native/>: somebody uses both apps in a browser at phone size. Pictures in out/native.
import { b, close, folder, OUT, page, settle } from "./stage.mjs";

const at = process.argv[2];
const shots = [];
for (const [i, id] of ["expo", "react-native"].entries()) {
  const port = 4490 + i;
  const server = folder(`${at}/orders-${id}/dist-web`, port);
  const p = await page({});
  const take = async (name) => {
    await settle(p, 600);
    shots.push({ name: `${id}: ${name}`, data: await p.screenshot() });
  };
  const seen = async (what, locator) =>
    console.log(id, "|", what, "|", (await locator.count()) > 0);
  try {
    await p.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
    await take("orders");
    await seen("ten on a page", p.getByText("1–10 of 47 orders"));
    await p.getByRole("button", { name: "Next page" }).tap();
    await seen("page 2", p.getByText("11–20 of 47 orders"));
    await take("page 2");
    await p.screenshot({ path: `${OUT}/starter-pages-${id}.png` });
    const list = p.getByRole("button", { name: /SO-/ });
    await list.last().scrollIntoViewIfNeeded();
    await p.getByRole("button", { name: "Page 5" }).tap();
    await seen("last page", p.getByText("41–47 of 47 orders"));
    console.log(id, "| at its top |", (await list.first().boundingBox()).y > 120);
    await p.getByLabel("Search orders").first().fill("SO-10");
    await seen("a search starts at page 1", p.getByText("1–10 of 43 orders"));
    await p.getByLabel("Search orders").first().fill("zzz");
    await seen("empty", p.getByText("No order fits"));
    await take("nothing fits");
    await p.getByRole("button", { name: "Clear the search" }).tap();
    await p
      .getByRole("button", { name: /SO-1042/ })
      .first()
      .tap();
    await take("one order");
    await p.getByRole("button", { name: "Change state" }).last().tap();
    await take("sheet");
    await p
      .getByRole("radio", { name: /Packed/ })
      .last()
      .tap();
    await p.getByRole("button", { name: "Save" }).last().tap();
    await seen("changed", p.getByText("SO-1042 is packed"));
    await settle(p, 500);
    await p.getByRole("button", { name: "Back" }).last().tap();
    await settle(p, 500);
    await p.getByRole("button", { name: "New order" }).first().tap();
    await settle(p, 500);
    await p.getByRole("button", { name: "Save order" }).last().tap();
    await seen("errors", p.getByText("Write who it is for"));
    await take("form with errors");
    await p.getByLabel("Customer").last().fill("Example Pumps");
    await p.getByRole("combobox", { name: "Goods" }).last().tap();
    await settle(p, 500);
    await p.getByRole("radio", { name: "Flanges 4 in" }).last().tap();
    await settle(p, 500);
    await p.getByLabel("Weight in tons").last().fill("2,5");
    await p.getByRole("button", { name: "Save order" }).last().tap();
    await settle(p, 700);
    await seen("saved", p.getByText("SO-1043 is in the list"));
    await seen("comma", p.getByText("2.5 t"));
    await take("saved");
    await settle(p, 500);
    await p.getByRole("button", { name: "Delete" }).last().tap();
    await settle(p, 500);
    await take("question");
    await p.getByRole("button", { name: "Delete" }).last().tap();
    await settle(p, 700);
    await seen("deleted", p.getByText("SO-1043 is deleted"));
    await seen("gone from the list", p.getByRole("button", { name: /SO-1041/ }));
    await p.getByRole("button", { name: "Undo" }).last().tap();
    await settle(p, 500);
    await seen("back in the list", p.getByRole("button", { name: /SO-1043/ }));
    await p.getByRole("tab", { name: "Settings" }).last().tap();
    await take("settings");
    await p
      .getByRole("radio", { name: /^Steel/ })
      .last()
      .tap();
    await p.getByRole("radio", { name: "Dark", exact: true }).last().tap();
    await take("settings in Steel, dark");
    await p.reload({ waitUntil: "networkidle" });
    await take("the same after a new start");
  } catch (e) {
    console.log("FAIL", id, e.message.slice(0, 500));
    await take("where it stopped");
  }
  await p.context().close();
  server.close();
}
const sheet = await b.newPage({ viewport: { width: 1680, height: 900 } });
await sheet.setContent(
  `<style>body{margin:0;padding:20px;font:600 14px sans-serif;background:#8b9098;display:grid;grid-template-columns:repeat(4,390px);gap:20px}img{width:390px;display:block;margin-top:6px}</style>${shots
    .map(
      (s) => `<div>${s.name}<img src="data:image/png;base64,${s.data.toString("base64")}"></div>`,
    )
    .join("")}`,
);
await sheet.screenshot({ path: `${OUT}/starters.png`, fullPage: true });
await close();
