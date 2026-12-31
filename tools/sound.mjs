// sound.mjs: every sound of the controls played offline: peak, loudness as an ear and a laptop speaker have it, against
// the sounds before 1.1, and a storm of clicks that must not clip. Writes out/ui/sounds.wav and out/ui/sounds-before-after.wav.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { resolve } from "node:path";
import { launch } from "./browser.mjs";

const OUT = resolve(import.meta.dirname, "../../out/ui");
mkdirSync(OUT, { recursive: true });
const code = stripTypeScriptTypes(
  readFileSync(resolve(import.meta.dirname, "../registry/paradise/lib/sound.ts"), "utf8"),
);
const b = await launch();
const p = await b.newPage();
await p.goto("data:text/html,<title>sound</title>");
const r = await p.evaluate(async (source) => {
  const m = await import(URL.createObjectURL(new Blob([source], { type: "text/javascript" })));
  const HZ = 44100;
  /** What the parts played until now: a short falling triangle. */
  const old = (a, kind, t) => {
    const [from, to, long, loud] = {
      down: [210, 90, 0.07, 0.22],
      up: [330, 210, 0.05, 0.12],
      notch: [1250, 700, 0.018, 0.09],
      done: [392, 392, 0.16, 0.12],
    }[kind];
    const tone = (hz, end, start) => {
      const o = a.createOscillator();
      const g = a.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(hz, start);
      o.frequency.exponentialRampToValueAtTime(end, start + long);
      g.gain.setValueAtTime(loud, start);
      g.gain.exponentialRampToValueAtTime(0.0006, start + long);
      o.connect(g).connect(a.destination);
      o.start(start);
      o.stop(start + long);
    };
    tone(from, to, t);
    if (kind === "done") tone(from * 1.5, to * 1.5, t + 0.09);
  };
  const render = async (s, play) => {
    const a = new OfflineAudioContext(1, Math.ceil(s * HZ), HZ);
    play(a);
    return (await a.startRendering()).getChannelData(0);
  };
  const fresh = (volume, play) => (a) => {
    const input = m.desk(a);
    input.gain.value = m.LEVEL[volume];
    play(a, input);
  };
  /** A small speaker: nothing much below 500 Hz. And the ear: a little more of what lies above 1.5 kHz. */
  const heard = async (d) => {
    const a = new OfflineAudioContext(1, d.length, HZ);
    const buffer = a.createBuffer(1, d.length, HZ);
    buffer.copyToChannel(d, 0);
    const s = a.createBufferSource();
    s.buffer = buffer;
    const filter = (type, hz, gain = 0) => {
      const f = a.createBiquadFilter();
      f.type = type;
      f.frequency.value = hz;
      f.gain.value = gain;
      return f;
    };
    s.connect(filter("highpass", 500))
      .connect(filter("highpass", 500))
      .connect(filter("highshelf", 1500, 4))
      .connect(a.destination);
    s.start();
    return (await a.startRendering()).getChannelData(0);
  };
  const peak = (d) => d.reduce((x, v) => Math.max(x, Math.abs(v)), 0);
  /** The loudest tenth of a second, which is about what the ear adds up. */
  const rms = (d, n = Math.round(HZ * 0.1)) => {
    let [sum, most] = [0, 0];
    for (let i = 0; i < d.length; i++) {
      sum += d[i] * d[i] - (i >= n ? d[i - n] * d[i - n] : 0);
      most = Math.max(most, sum);
    }
    return Math.sqrt(most / n);
  };
  const db = (x) => 20 * Math.log10(Math.max(x, 1e-6));
  const measure = async (play, times = 1) => {
    const all = [];
    for (let i = 0; i < times; i++) {
      const d = await render(1.4, play);
      all.push([peak(d), rms(d), rms(await heard(d))]);
    }
    const mean = (k) => all.reduce((s, x) => s + x[k], 0) / all.length;
    return { peak: Math.max(...all.map((x) => x[0])), rms: db(mean(1)), small: db(mean(2)) };
  };
  const before = {};
  for (const k of ["down", "up", "notch", "done"])
    before[k] = await measure((a) => old(a, k, 0.01));
  const after = {};
  for (const k of m.SOUNDS)
    for (const v of ["low", "normal", "loud"])
      (after[k] ??= {})[v] = await measure(
        fresh(v, (a, input) => m.sound(a, input, k, 0.01)),
        6,
      );
  // Sixty sounds of all kinds in a fifth of a second, as loud as it goes, ten times.
  let storm = 0;
  let flat = 0;
  for (let i = 0; i < 10; i++) {
    const d = await render(
      1.5,
      fresh("loud", (a, input) => {
        for (let n = 0; n < 60; n++)
          m.sound(a, input, m.SOUNDS[(n * 7 + i) % m.SOUNDS.length], 0.01 + n / 300, {
            at: (n % 11) / 10,
          });
      }),
    );
    storm = Math.max(storm, peak(d));
    for (let x = 2; x < d.length; x++)
      if (Math.abs(d[x]) > 0.9 && d[x] === d[x - 1] && d[x] === d[x - 2]) flat += 1;
  }
  const pitch = async (at) => {
    // Where the middle of the energy lies, from the crossings of zero.
    const d = await render(
      0.2,
      fresh("normal", (a, input) => m.sound(a, input, "notch", 0, { at })),
    );
    let n = 0;
    const end = Math.round(HZ * 0.016);
    for (let i = 1; i < end; i++) if (d[i] * d[i - 1] < 0) n += 1;
    return Math.round((n / 2 / end) * HZ);
  };
  const run = async (s, play) =>
    [...(await render(s, play))].map((v) =>
      Math.max(-32767, Math.min(32767, Math.round(v * 32767))),
    );
  const each = 0.75;
  const all = await run(
    m.SOUNDS.length * each + 3,
    fresh("normal", (a, input) => {
      m.SOUNDS.forEach((k, i) => m.sound(a, input, k, 0.1 + i * each));
      for (let i = 0; i < 24; i++)
        m.sound(a, input, i === 23 ? "stop" : "notch", 0.4 + m.SOUNDS.length * each + i * 0.075, {
          at: i / 23,
        });
    }),
  );
  const pairs = ["down", "up", "notch", "done"];
  const both = await run(pairs.length * 1.6 + 0.5, (a) => {
    const input = m.desk(a);
    input.gain.value = 1;
    pairs.forEach((k, i) => (old(a, k, 0.1 + i * 1.6), m.sound(a, input, k, 0.9 + i * 1.6)));
  });
  return { before, after, storm, flat, low: await pitch(0), high: await pitch(1), all, both, HZ };
}, code);
await b.close();
const wav = (name, d) => {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + d.length * 2, 4);
  h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(r.HZ, 24);
  h.writeUInt32LE(r.HZ * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(d.length * 2, 40);
  writeFileSync(`${OUT}/${name}.wav`, Buffer.concat([h, Buffer.from(Int16Array.from(d).buffer)]));
};
wav("sounds", r.all);
wav("sounds-before-after", r.both);
const f = (x) => x.toFixed(1).padStart(6);
const line = (name, x) =>
  `${name.padEnd(16)} peak ${x.peak.toFixed(2)}  RMS ${f(x.rms)} dB  small speaker ${f(x.small)} dB`;
let bad = 0;
const ok = (yes, what) => {
  console.log(`${yes ? "ok  " : "FAIL"} ${what}`);
  if (!yes) bad += 1;
};
for (const [k, x] of Object.entries(r.before)) console.log(line(`${k} before`, x));
for (const [k, x] of Object.entries(r.after))
  for (const v of ["low", "normal", "loud"]) console.log(line(`${k} ${v}`, x[v]));
const gains = Object.keys(r.before).map((k) => r.after[k].normal.small - r.before[k].small);
const mean = gains.reduce((a, x) => a + x, 0) / gains.length;
// Ten decibels are about twice as loud to the ear, so three times is nearly sixteen.
console.log(
  `normal against before on a small speaker: ${Object.keys(r.before)
    .map((k, i) => `${k} +${gains[i].toFixed(1)}`)
    .join(", ")}, mean +${mean.toFixed(1)} dB, ${(2 ** (mean / 10)).toFixed(1)} times as loud`,
);
ok(Math.min(...gains) > 12 && mean > 15.8, "about three times as loud as before");
const every = Object.values(r.after);
ok(
  every.every((x) => Math.max(x.low.peak, x.normal.peak, x.loud.peak) < 0.97),
  "no single sound clips",
);
ok(
  every.every((x) => x.low.small < x.normal.small - 5 && x.normal.small < x.loud.small),
  "low, normal and loud are apart",
);
ok(
  r.storm < 0.97 && !r.flat,
  `sixty sounds in a fifth of a second: peak ${r.storm.toFixed(2)}, ${r.flat} samples cut off`,
);
ok(
  r.high > r.low * 1.5,
  `the pitch follows the value: about ${r.low} Hz at the bottom, ${r.high} Hz at the top`,
);
process.exit(bad ? 1 : 0);
