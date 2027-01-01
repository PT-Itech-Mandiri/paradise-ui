// docs.mjs: the pages about React Native in the showcase, wide and at phone size. After `at-check.sh site docs`. Pictures in out/native.
import { b, close, OUT, settle } from "./stage.mjs";

const HOME = "http://127.0.0.1:4482/ui/#";
const PAGES = ["native", "native/push-button", "native/select", "components/list-row"];
const widths = [1280, 390];
const shots = await Promise.all(
  widths.map(async (width) => {
    const p = await b.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    p.on("pageerror", (e) => console.log("ERR", p.url(), e.message.slice(0, 300)));
    const got = [];
    for (const id of PAGES) {
      await p.goto(`${HOME}/${id}`, { waitUntil: "networkidle" });
      await p.reload({ waitUntil: "networkidle" });
      await settle(p, 900);
      const frame = p.frameLocator("iframe[title$='React Native']");
      const drawn =
        id.startsWith("native/") &&
        (await frame
          .getByTestId("stage")
          .waitFor({ timeout: 15000 })
          .then(
            () => true,
            () => false,
          ));
      await settle(p, 500);
      const wide = await p.evaluate(() => document.documentElement.scrollWidth);
      console.log(id, width, "| preview:", drawn, "| page is", wide, "wide");
      got.push(await p.screenshot({ fullPage: true }));
    }
    if (width === 1280) {
      // The preview follows the look of the page while it is open.
      await p.goto(`${HOME}/native/push-button`, { waitUntil: "networkidle" });
      const frame = p.frameLocator("iframe[title$='React Native']");
      await frame.getByTestId("stage").waitFor({ timeout: 15000 });
      const paper = () =>
        frame.getByTestId("stage").evaluate((e) => {
          for (let n = e; n; n = n.parentElement) {
            const c = getComputedStyle(n).backgroundColor;
            if (c !== "rgba(0, 0, 0, 0)") return c;
          }
        });
      const before = await paper();
      await p
        .getByRole("button", { name: /^(Dark|Light)$/ })
        .first()
        .click();
      await settle(p, 700);
      console.log("look follows |", before, "->", await paper());
      got.push(await p.screenshot());
    }
    return { width, got };
  }),
);
for (const { width, got } of shots) {
  const sheet = await b.newPage({ viewport: { width: width * got.length + 40, height: 900 } });
  await sheet.setContent(
    `<style>body{margin:0;padding:10px;display:flex;gap:10px;align-items:start;background:#8b9098}img{width:${width}px}</style>${got.map((g) => `<img src="data:image/png;base64,${g.toString("base64")}">`).join("")}`,
  );
  await sheet.screenshot({ path: `${OUT}/docs-${width}.png`, fullPage: true });
}
await close();
