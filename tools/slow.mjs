// slow.mjs: a page whose time only goes on when we say so, one sixtieth of a second at a time, however slow this machine is,
// with a hand in the picture. What the controls would have played is kept too and can be written as a file at the end.
export async function slow(p, { hand = true } = {}) {
  await p.clock.install();
  await p.evaluate((shown) => {
    if (!shown) return;
    const el = document.createElement("div");
    el.id = "hand";
    el.innerHTML = `<svg width="30" height="34" viewBox="0 0 30 34"><path d="M4 2l21 17.5-9.6 1.2 5.4 9.2-4.6 2.5-5.2-9.4L4 29.5z" fill="#15181e" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
    el.style.cssText =
      "position:fixed;left:0;top:0;z-index:99;pointer-events:none;transform-origin:4px 2px";
    document.body.append(el);
    const draw = (x, y, down) =>
      (el.style.transform = `translate(${x - 4}px,${y - 2}px) scale(${down ? 0.86 : 1})`);
    for (const t of ["pointermove", "pointerdown", "pointerup"])
      addEventListener(t, (e) => draw(e.clientX, e.clientY, e.buttons), true);
  }, hand);
  const s = { x: 640, y: 120, n: 0, each: async () => undefined };
  /** CSS transitions and WAAPI follow the same clock: they are paused and moved by hand. */
  s.frame = async () => {
    s.n += 1;
    await p.evaluate((t) => (window.filmTime = t), s.n / 60);
    await p.clock.runFor(1000 / 60);
    await p.evaluate(() => {
      for (const a of document.getAnimations()) {
        a.pause();
        const t = Number(a.currentTime ?? 0) + 1000 / 60;
        const all = Number(a.effect?.getComputedTiming().endTime ?? 0);
        if (Number.isFinite(all) && t >= all) a.finish();
        else a.currentTime = t;
      }
    });
    await s.each(s.n);
  };
  s.rest = async (ms) => {
    for (let i = 0; i < Math.round((ms / 1000) * 60); i++) await s.frame();
  };
  s.at = async (x, y) => {
    [s.x, s.y] = [x, y];
    await p.mouse.move(x, y);
    await s.frame();
  };
  s.to = async (tx, ty, ms = 420) => {
    const [sx, sy] = [s.x, s.y];
    const k = Math.max(1, Math.round((ms / 1000) * 60));
    for (let i = 1; i <= k; i++) {
      const e = smooth(i / k);
      await s.at(
        sx + (tx - sx) * e,
        sy + (ty - sy) * e - Math.sin(Math.PI * e) * Math.min(Math.abs(tx - sx) * 0.05, 14),
      );
    }
  };
  s.middle = async (l, dx = 0.5, dy = 0.45) => {
    const b = await l.boundingBox();
    return [b.x + b.width * dx, b.y + b.height * dy];
  };
  s.tap = async (l, hold = 90, dx = 0.5, dy = 0.45) => {
    await s.to(...(await s.middle(l, dx, dy)));
    await p.mouse.down();
    await s.rest(hold);
    await p.mouse.up();
  };
  /** Take it, pull it by so much, let go. */
  s.pull = async (l, [dx, dy], ms = 500, [ax, ay] = [0.5, 0.5], hold = 0) => {
    await s.to(...(await s.middle(l, ax, ay)));
    await p.mouse.down();
    await s.rest(60);
    await s.to(s.x + dx, s.y + dy, ms);
    await s.rest(hold);
    await p.mouse.up();
  };
  /** Round the middle of something. */
  s.turn = async (l, radius, from, to, ms = 900) => {
    const [cx, cy] = await s.middle(l, 0.5, 0.5);
    const on = (deg) => [
      cx + Math.sin((deg * Math.PI) / 180) * radius,
      cy - Math.cos((deg * Math.PI) / 180) * radius,
    ];
    await s.to(...on(from));
    await p.mouse.down();
    const k = Math.round((ms / 1000) * 60);
    for (let i = 1; i <= k; i++) await s.at(...on(from + (to - from) * smooth(i / k)));
    await p.mouse.up();
  };
  s.scroll = async (by, ms = 700) => {
    const from = await p.evaluate(() => scrollY);
    const k = Math.round((ms / 1000) * 60);
    for (let i = 1; i <= k; i++) {
      await p.evaluate((v) => scrollTo(0, v), from + by * smooth(i / k));
      await s.frame();
    }
  };
  return s;
}
export const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
/** Before the page loads: the sound is on, and goes on a tape that follows the time of the film. */
export const tape = (seconds = 60) => [
  (s) => {
    localStorage.setItem("paradise-feel", "normal");
    window.filmTime = 0;
    window.AudioContext = class extends OfflineAudioContext {
      constructor() {
        super(1, 44100 * s, 44100);
        window.tape = this;
      }
      get currentTime() {
        return window.filmTime;
      }
      get state() {
        return "running";
      }
      resume = async () => undefined;
      suspend = async () => undefined;
    };
  },
  seconds,
];
/** What is on the tape, as a WAV file. */
export async function listen(p, seconds) {
  const text = await p.evaluate(async (s) => {
    if (!window.tape) return "";
    const d = (await window.tape.startRendering())
      .getChannelData(0)
      .subarray(0, Math.round(44100 * s));
    const bytes = new Uint8Array(44 + d.length * 2);
    const v = new DataView(bytes.buffer);
    const word = (at, t) => [...t].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
    word(0, "RIFF");
    v.setUint32(4, 36 + d.length * 2, true);
    word(8, "WAVEfmt ");
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, 44100, true);
    v.setUint32(28, 88200, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    word(36, "data");
    v.setUint32(40, d.length * 2, true);
    d.forEach((x, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32767, true));
    let out = "";
    for (let i = 0; i < bytes.length; i += 32768)
      out += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return btoa(out);
  }, seconds);
  return Buffer.from(text, "base64");
}
