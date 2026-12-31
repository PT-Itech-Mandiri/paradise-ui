// close.mjs <light|dark>: the parts of the page "feel" large, at rest and in the middle of what they do, in out/ui/close-*.png
import { resolve } from "node:path";
import { site } from "./browser.mjs";

const mode = process.argv[2] ?? "light";
const OUT = resolve(import.meta.dirname, "../../out/ui");
const { go, end } = await site(Number(process.env.PORT ?? 4478));
const p = await go("feel", { mode }, { width: 1280, height: 1400 }, { motion: true, wait: 900, scale: 3 });
const b = (name) => p.getByRole("button", { name, exact: true });
const shot = async (name, l, room = 26) => {
  const r = await l.boundingBox();
  await p.screenshot({ path: `${OUT}/close-${name}-${mode}.png`, clip: { x: r.x - room, y: r.y - room, width: r.width + room * 2, height: r.height + room * 2 } });
};
const press = async (l, dx, name, ms = 160, box = l) => {
  const r = await l.boundingBox();
  await p.mouse.move(r.x + r.width * dx, r.y + r.height * 0.45);
  await p.mouse.down();
  await p.waitForTimeout(ms);
  await shot(name, box);
  await p.mouse.up();
  await p.waitForTimeout(500);
};
await shot("rest", b("Send the quotation"));
await press(b("Send the quotation"), 0.15, "down", 160);
await shot("busy", b("Send the quotation"));
await p.waitForTimeout(1500);
await shot("done", p.locator("[data-slot=push-button][data-state=done]").first());
await press(b("Hold to delete"), 0.5, "hold", 700);
await shot("counter", p.locator("[data-slot=roll-stepper]"));
await shot("ticks", p.getByRole("region", { name: "Checkbox" }));
const s = p.locator("[data-slot=bubble-slider]");
const r = await s.boundingBox();
await p.mouse.move(r.x + r.width * 0.37, r.y + r.height / 2);
await p.mouse.down();
await p.waitForTimeout(250);
await p.mouse.move(r.x + r.width * 0.8, r.y + r.height / 2);
await p.waitForTimeout(60);
await shot("slider", s, 44);
await p.mouse.up();
await shot("dial", p.locator("[data-slot=ratchet-dial]"));
await shot("frame", p.locator("[data-slot=pipe-frame]"), 100);
await shot("small", b("Keep it"));
await end();
