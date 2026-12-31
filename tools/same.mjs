// same.mjs <build> <build> [style] [mode] [0/2]: every part and block in both builds, laid over each other. Says which ones differ, and
// puts those beside each other in out/ui/same-*.png. For a change that nobody should see.
import { spawn } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { launch } from "./browser.mjs";

const [one, two, style = "lobby", mode = "light", part = "0/1"] = process.argv.slice(2);
const [at, of] = part.split("/").map(Number);
const OUT = resolve(import.meta.dirname, "../../out/ui");
mkdirSync(OUT, { recursive: true });
const PORT = Number(process.env.PORT ?? 4660);
const servers = [one, two].map((dist, i) =>
  spawn(process.execPath, [resolve(import.meta.dirname, "serve.mjs"), String(PORT + i)], {
    env: { ...process.env, PARADISE_DIST: dist },
    stdio: "ignore",
  }),
);
// Also when it breaks off half way.
process.on("exit", () => servers.forEach((s) => s.kill()));
await new Promise((r) => setTimeout(r, 700));
const b = await launch();
const pages = [];
for (let i = 0; i < 2; i++) {
  const c = await b.newContext({ viewport: { width: 1200, height: 900 }, reducedMotion: "reduce" });
  const p = await c.newPage();
  await p.addInitScript((l) => localStorage.setItem("paradise-ui", JSON.stringify(l)), {
    style,
    accent: "red",
    density: null,
    mode,
  });
  await p.goto(`http://127.0.0.1:${PORT + i}/ui/#/components/badge`, { waitUntil: "networkidle" });
  pages.push(p);
}
const paper = await b.newPage();
const ids = readdirSync(resolve(import.meta.dirname, "../docs/demos"))
  .map((f) => f.replace(".tsx", ""))
  .filter((_, i) => i % of === at);
let n = 0;
let bad = 0;
for (const id of [
  ...ids.map((i) => `components/${i}`),
  ...(at === 0
    ? ["settings", "orders", "product", "dashboard", "quotation"].map((s) => `screens/${s}`)
    : []),
]) {
  const shots = await Promise.all(
    pages.map(async (p) => {
      await p.evaluate((h) => (location.hash = `#/${h}`), id);
      await p.waitForTimeout(id.startsWith("screens") ? 1500 : 550);
      const stage = p.locator("[data-stage]").first();
      return ((await stage.count()) ? stage : p.locator("main").last()).screenshot({
        animations: "disabled",
      });
    }),
  );
  n++;
  const { off, png } = await paper.evaluate(
    async (all) => {
      const pics = await Promise.all(
        all.map(async (d) => {
          const i = new Image();
          i.src = `data:image/png;base64,${d}`;
          await i.decode();
          return i;
        }),
      );
      const [w, h] = [
        Math.max(...pics.map((i) => i.width)),
        Math.max(...pics.map((i) => i.height)),
      ];
      const c = Object.assign(document.createElement("canvas"), { width: w * 2 + 10, height: h });
      const g = c.getContext("2d", { willReadFrequently: true });
      pics.forEach((i, k) => g.drawImage(i, k * (w + 10), 0));
      const [x, y] = [0, 1].map((k) => g.getImageData(k * (w + 10), 0, w, h).data);
      let off = 0;
      for (let i = 0; i < x.length; i += 4)
        if (
          Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2]) >
          12
        )
          off++;
      return { off, png: off > 4 ? c.toDataURL("image/png").split(",")[1] : null };
    },
    shots.map((s) => s.toString("base64")),
  );
  if (!png) continue;
  bad++;
  const file = `${OUT}/same-${style}-${mode}-${id.replace("/", "-")}.png`;
  await import("node:fs/promises").then((f) => f.writeFile(file, Buffer.from(png, "base64")));
  console.log(`differs ${id}, ${style} ${mode}: ${off} pixels`);
}
console.log(`${n} compared, ${bad} differ`);
await b.close();
process.exit(0);
