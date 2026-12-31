// acts.mjs: what a hand does with each control on its own page: where it takes hold, what it does, and how many frames lie
// between two pictures of it. For close.mjs and controls.mjs.
const by =
  (role, n = 0) =>
  (p) =>
    p.locator("[data-stage]").getByRole(role).nth(n);
export const DO = {
  "push-button": [by("button"), (s, l) => s.tap(l, 130, 0.2), 4],
  "hold-button": [by("button"), (s, l) => s.tap(l, 1300), 14],
  "toggle-switch-3d": [by("switch"), (s, l) => s.tap(l, 60), 3],
  "spring-tabs": [by("tab", 2), (s, l) => s.tap(l, 60), 3],
  "press-checkbox": [by("checkbox", 1), (s, l) => s.tap(l, 100), 3],
  "roll-stepper": [by("button", 1), (s, l) => s.tap(l, 90), 4],
  "slide-unlock": [by("slider"), (s, l) => s.pull(l, [290, 0], 380, [0.08, 0.5]), 6],
  "bubble-slider": [by("slider"), (s, l) => s.pull(l, [140, 0], 220, [0.36, 0.5], 60), 5],
  "ratchet-dial": [by("slider"), (s, l) => s.turn(l, 44, 0, 100, 420), 5],
  "magnetic-pill": [by("button", 2), (s, l) => s.tap(l, 90), 3],
  "tactile-card": [by("button"), (s, l) => s.tap(l, 170, 0.12, 0.8), 4],
  "download-morph-button": [by("button"), (s, l) => s.tap(l, 80), 22],
  "pressure-gauge": [by("slider"), (s, l) => s.turn(l, 50, 40, 110, 300), 5],
  "rocker-switch": [by("switch"), (s, l) => s.tap(l, 80, 0.5, 0.75), 3],
  "throttle-lever": [by("slider"), (s, l) => s.pull(l, [0, -80], 330, [0.26, 0.66]), 4],
  "guard-button": [by("button"), (s, l) => s.tap(l.last(), 60), 5],
  "stamp-pad": [by("radio"), (s, l) => s.tap(l, 60), 4],
  "rotary-knob": [by("slider"), (s, l) => s.turn(l, 42, -30, 110, 380), 5],
  "range-faders": [
    by("slider"),
    (s, l) => s.pull(l.locator("xpath=.."), [170, 0], 420, [0.5, 0.5]),
    5,
  ],
  "drum-picker": [by("spinbutton", 1), (s, l) => s.pull(l, [0, -90], 180), 6],
  "key-bank": [by("button", 2), (s, l) => s.tap(l, 100), 3],
  "ball-valve": [by("switch"), (s, l) => s.tap(l, 60), 5],
  "bolt-ring": [by("button", 1), (s, l) => s.tap(l, 60), 5],
  "code-lock": [
    by("textbox"),
    async (s, l) => (await l.focus(), await l.pressSequentially("2468"), await s.frame()),
    5,
  ],
  "pull-cord": [by("button"), (s, l) => s.pull(l, [10, 70], 260, [0.5, 0.72], 40), 6],
  "drawer-stack": [by("button"), (s, l) => s.tap(l, 60), 4],
  "tear-ticket": [by("button"), (s, l) => s.pull(l, [24, 92], 420, [0.7, 0.4]), 7],
  "breaker-panel": [by("switch", 2), (s, l) => s.tap(l, 60), 3],
  "paper-tray": [
    (p) => p.locator("[data-slot=paper-tray] input"),
    async (s, l) => {
      await l.setInputFiles(
        ["invoice.pdf", "photo.png", "prices.pdf"].map((name) => ({
          name,
          mimeType: name.endsWith("png") ? "image/png" : "application/pdf",
          buffer: Buffer.from("a"),
        })),
      );
      await s.frame();
    },
    4,
  ],
};
