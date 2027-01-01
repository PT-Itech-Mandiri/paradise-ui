// switches.js: rocker switch and the other switches and keys.
// ---- Rocker switch
/** It goes over its middle and falls to the other side: quick, and it stops with a small give. */
const TIP = { stiffness: 780, damping: 44 };
const GIVE = { stiffness: 1200, damping: 60 };
/** How far it tips to each side, and how much its two faces are bent towards each other, in degrees. */
const TILT = 15;
const BEND = 8;
/** A face that looks up gets the light, one that looks down lies in the shade. */
const shade = (deg) => clamp(0.2 - (deg / (TILT + BEND)) * 0.2, 0, 0.42).toFixed(3);
part(".pd-rocker", (box) => {
  const input = box.querySelector("input");
  const key = box.querySelector(".pd-rocker-key");
  const [rocker, top, low, side] = [
    ".pd-rocker-face",
    ".pd-rocker-top",
    ".pd-rocker-low",
    ".pd-rocker-side",
  ].map((s) => box.querySelector(s));
  const tip = new Spring(input.checked ? 1 : 0, TIP, (at) => {
    const deg = (at * 2 - 1) * TILT;
    rocker.style.transform = `perspective(280px) rotateX(${deg.toFixed(2)}deg)`;
    top.style.opacity = shade(deg - BEND);
    low.style.opacity = shade(deg + BEND);
    // The end that comes out shows its side.
    side.style.transform = `scaleY(${Math.max(0.12, 0.2 + at * 0.8).toFixed(3)})`;
  });
  tip.paint(tip.at, 0);
  input.addEventListener("change", () => {
    feel(input.checked ? "latch" : "release", { at: 0.25 });
    tip.to(input.checked ? 1 : 0, { set: TIP });
  });
  // A form that is reset says nothing to its fields.
  input.form?.addEventListener("reset", () =>
    setTimeout(() => tip.to(input.checked ? 1 : 0, { set: TIP })),
  );
  let from = 0;
  drag(key, {
    disabled: () => input.disabled,
    start: () => {
      from = tip.target;
      // It gives a little under the finger before it goes over.
      tip.to(from ? 0.8 : 0.2, { set: GIVE });
    },
    move: ({ dy, moved }) => moved && tip.to(clamp(from - dy / 46, 0, 1), { set: GIVE }),
    end: ({ moved }) => {
      if (!moved) return tip.to(from, { set: TIP });
      const to = tip.target > 0.5;
      if (to !== input.checked) input.click();
      else tip.to(to ? 1 : 0, { set: TIP });
    },
  });
});
