// edges.mjs: the pages of the web showcase as they are at phone width, to see what touches the edge.
import { close, OUT, page, settle, web } from "./stage.mjs";

const look = { style: "lobby", mode: "light", accent: "red", density: null };
for (const part of ["drawer", "toast"]) {
  const p = await page(look);
  await p.goto(web(part), { waitUntil: "networkidle" });
  await settle(p);
  const left = await p.evaluate(() =>
    [...document.querySelectorAll("main h1, main h2, main h3")].map((h) => {
      const r = document.createRange();
      r.selectNodeContents(h);
      return `${h.textContent} ${Math.round(r.getBoundingClientRect().left)}`;
    }),
  );
  console.log(part, left.join(" | "));
  await p.screenshot({ path: `${OUT}/edges-${part}.png` });
  await p.context().close();
}
await close();
