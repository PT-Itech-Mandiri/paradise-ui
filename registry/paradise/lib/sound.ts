/**
 * The sounds of the controls: short bursts of filtered noise for the knock and a few short tones for the body it comes
 * from. Made here, no file to load. What carries lies between 1 and 4 kHz, because a laptop and a phone play little below.
 * Everything takes a context, so it also runs offline: that is how the loudness is measured.
 */
export const SOUNDS = [
  "down",
  "up",
  "key",
  "notch",
  "latch",
  "release",
  "lever",
  "trip",
  "stamp",
  "bolt",
  "slide",
  "stop",
  "paper",
  "tear",
  "bell",
  "done",
  "deny",
] as const;
export type Sound = (typeof SOUNDS)[number];
export const VOLUMES = ["off", "low", "normal", "loud"] as const;
export type Volume = (typeof VOLUMES)[number];
/** Low is about half as loud to the ear as normal, loud about half as loud again. */
export const LEVEL: Record<Volume, number> = { off: 0, low: 0.32, normal: 1, loud: 1.75 };

/** `hz` in the middle, `to` where it glides, `ms` until it is gone, `at` when it starts, `rise` how it comes in. */
type Hit = {
  hz: number;
  ms: number;
  loud: number;
  to?: number;
  at?: number;
  q?: number;
  rise?: number;
};
type Tone = Omit<Hit, "q" | "rise">;
type Recipe = {
  hits: Hit[];
  tones?: Tone[];
  /** All of it together, so that every sound is as loud to the ear as it should be beside the others. */
  gain?: number;
  /** Notes stay in tune. The rest differs a little each time. */
  tuned?: boolean;
};
/** One click of a ratchet, `at` milliseconds in. */
const click = (at: number, loud = 1): Recipe => ({
  hits: [{ hz: 3900, q: 2.2, ms: 16, loud: 0.75 * loud, at }],
  tones: [
    { hz: 2310, ms: 60, loud: 0.24 * loud, at },
    { hz: 3470, ms: 46, loud: 0.15 * loud, at },
  ],
});
const together = (...all: Recipe[]): Recipe => ({
  hits: all.flatMap((r) => r.hits),
  tones: all.flatMap((r) => r.tones ?? []),
});
const RECIPES: Record<Sound, Recipe> = {
  // A cap that meets the bottom, and comes back up.
  down: {
    gain: 1.8,
    hits: [
      { hz: 2500, q: 0.8, ms: 30, loud: 1.1 },
      { hz: 4800, q: 1, ms: 12, loud: 0.45 },
    ],
    tones: [
      { hz: 190, to: 120, ms: 95, loud: 0.42 },
      { hz: 940, to: 880, ms: 52, loud: 0.36 },
      { hz: 1730, ms: 38, loud: 0.24 },
    ],
  },
  up: {
    gain: 2.4,
    hits: [{ hz: 3300, q: 1, ms: 20, loud: 0.8 }],
    tones: [
      { hz: 270, to: 220, ms: 50, loud: 0.16 },
      { hz: 1240, ms: 42, loud: 0.22 },
      { hz: 2350, ms: 26, loud: 0.15 },
    ],
  },
  // A key of a keyboard: deeper and drier than a button.
  key: {
    gain: 1.8,
    hits: [
      { hz: 1700, q: 0.8, ms: 34, loud: 1.1 },
      { hz: 3600, q: 1.2, ms: 12, loud: 0.45 },
    ],
    tones: [
      { hz: 420, to: 350, ms: 70, loud: 0.34 },
      { hz: 1130, ms: 56, loud: 0.3 },
      { hz: 2080, ms: 28, loud: 0.16 },
    ],
  },
  notch: {
    gain: 2.8,
    hits: [{ hz: 3400, q: 1.5, ms: 20, loud: 0.85 }],
    tones: [
      { hz: 1880, to: 1740, ms: 40, loud: 0.3 },
      { hz: 2900, ms: 26, loud: 0.16 },
    ],
  },
  // In, and the catch behind it. Letting go is the catch first.
  latch: {
    hits: [
      { hz: 3100, q: 1.2, ms: 16, loud: 0.7 },
      { hz: 2000, q: 0.8, ms: 32, loud: 1.05, at: 36 },
    ],
    tones: [
      { hz: 1560, ms: 34, loud: 0.2 },
      { hz: 150, to: 108, ms: 90, loud: 0.36, at: 36 },
      { hz: 1010, ms: 70, loud: 0.34, at: 36 },
      { hz: 2260, ms: 34, loud: 0.16, at: 36 },
    ],
  },
  release: {
    gain: 1.6,
    hits: [
      { hz: 2300, q: 0.9, ms: 22, loud: 0.85 },
      { hz: 3900, q: 1.4, ms: 14, loud: 0.6, at: 27 },
    ],
    tones: [
      { hz: 1290, ms: 46, loud: 0.26 },
      { hz: 1980, ms: 36, loud: 0.2, at: 27 },
    ],
  },
  // Heavy: a bar of steel against its stop.
  lever: {
    gain: 1.25,
    hits: [
      { hz: 1500, q: 0.7, ms: 52, loud: 1.1 },
      { hz: 3100, q: 1.2, ms: 22, loud: 0.6, at: 15 },
    ],
    tones: [
      { hz: 125, to: 80, ms: 160, loud: 0.55 },
      { hz: 640, ms: 110, loud: 0.3 },
      { hz: 1390, ms: 84, loud: 0.28 },
      { hz: 2480, ms: 46, loud: 0.15 },
    ],
  },
  // A breaker that throws itself.
  trip: {
    gain: 1.4,
    hits: [
      { hz: 2100, q: 0.6, ms: 34, loud: 1.3 },
      { hz: 4300, q: 1, ms: 18, loud: 0.8, at: 9 },
    ],
    tones: [
      { hz: 175, to: 92, ms: 110, loud: 0.5 },
      { hz: 860, ms: 76, loud: 0.34 },
      { hz: 1840, ms: 46, loud: 0.24, at: 9 },
    ],
  },
  stamp: {
    gain: 1.4,
    hits: [
      { hz: 820, q: 0.5, ms: 70, loud: 1.15 },
      { hz: 2300, q: 0.6, ms: 44, loud: 0.95 },
    ],
    tones: [
      { hz: 118, to: 60, ms: 190, loud: 0.75 },
      { hz: 330, to: 260, ms: 90, loud: 0.34 },
      { hz: 1180, ms: 46, loud: 0.26 },
    ],
  },
  // A ratchet on a nut, three clicks, and it is tight.
  bolt: together(click(0, 0.8), click(44, 0.9), click(88), {
    hits: [{ hz: 1900, q: 0.8, ms: 30, loud: 0.95, at: 140 }],
    tones: [
      { hz: 720, ms: 110, loud: 0.3, at: 140 },
      { hz: 2310, ms: 130, loud: 0.2, at: 140 },
    ],
  }),
  slide: { hits: [{ hz: 1100, to: 2400, q: 0.8, ms: 230, loud: 0.6, rise: 45 }] },
  // The end of the way.
  stop: {
    gain: 1.9,
    hits: [{ hz: 1300, q: 0.7, ms: 40, loud: 1.15 }],
    tones: [
      { hz: 160, to: 105, ms: 110, loud: 0.45 },
      { hz: 980, ms: 60, loud: 0.3 },
    ],
  },
  paper: {
    gain: 1.1,
    hits: [
      { hz: 2600, q: 0.5, ms: 130, loud: 0.55, rise: 22 },
      { hz: 4600, q: 0.8, ms: 60, loud: 0.3, at: 55, rise: 10 },
    ],
  },
  tear: {
    gain: 0.8,
    hits: Array.from({ length: 15 }, (_, i) => ({
      hz: 2300 + ((i * 1373) % 2600),
      q: 0.8,
      ms: 30,
      loud: 0.42 + ((i * 7) % 5) * 0.1,
      at: i * 15 + ((i * 11) % 9),
    })),
  },
  bell: {
    gain: 0.5,
    tuned: true,
    hits: [{ hz: 4200, q: 1, ms: 12, loud: 0.6 }],
    tones: [
      { hz: 1396, ms: 1100, loud: 0.42 },
      { hz: 2802, ms: 800, loud: 0.24 },
      { hz: 3764, ms: 480, loud: 0.17 },
      { hz: 5588, ms: 240, loud: 0.08 },
    ],
  },
  done: {
    gain: 0.95,
    tuned: true,
    hits: [
      { hz: 2600, ms: 16, loud: 0.4 },
      { hz: 3200, ms: 16, loud: 0.4, at: 95 },
    ],
    tones: [
      { hz: 880, ms: 190, loud: 0.36 },
      { hz: 1760, ms: 130, loud: 0.18 },
      { hz: 1318.5, ms: 340, loud: 0.38, at: 95 },
      { hz: 2637, ms: 220, loud: 0.18, at: 95 },
    ],
  },
  // Two dull knocks: it does not go.
  deny: {
    hits: [
      { hz: 1150, q: 0.7, ms: 34, loud: 0.95 },
      { hz: 980, q: 0.7, ms: 38, loud: 0.95, at: 105 },
    ],
    tones: [
      { hz: 415, to: 370, ms: 90, loud: 0.42 },
      { hz: 1245, ms: 54, loud: 0.2 },
      { hz: 349, to: 311, ms: 120, loud: 0.42, at: 105 },
      { hz: 1047, ms: 70, loud: 0.2, at: 105 },
    ],
  },
};
export type SoundOptions = {
  /** Where on its way the control is, 0 to 1: the pitch goes an octave from one end to the other. */
  at?: number;
  /** Of this one sound, beside the volume. */
  loud?: number;
};
const noises = new WeakMap<BaseAudioContext, AudioBuffer>();
function noise(ctx: BaseAudioContext) {
  let b = noises.get(ctx);
  if (!b) {
    b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noises.set(ctx, b);
  }
  return b;
}
/** Puts one sound on the clock of `ctx`. Pitch, level and the piece of noise differ a little, so a run of clicks lives. */
export function sound(
  ctx: BaseAudioContext,
  out: AudioNode,
  kind: Sound,
  when: number,
  { at = 0.5, loud = 1 }: SoundOptions = {},
) {
  const { hits, tones = [], tuned, gain = 1 } = RECIPES[kind];
  const about = (much: number) => 1 + (Math.random() * 2 - 1) * much;
  const pitch = 2 ** (Math.max(0, Math.min(1, at)) - 0.5) * (tuned ? 1 : about(0.045));
  const level = gain * loud * about(0.1);
  const fade = (from: number, ms: number, much: number, rise = 0) => {
    const g = ctx.createGain();
    if (rise) {
      g.gain.setValueAtTime(0.0001, from);
      g.gain.exponentialRampToValueAtTime(much, from + rise / 1000);
    } else g.gain.setValueAtTime(much, from);
    g.gain.exponentialRampToValueAtTime(much / 1000, from + ms / 1000);
    g.connect(out);
    return g;
  };
  const glide = (p: AudioParam, from: number, hz: number, to: number | undefined, ms: number) => {
    p.setValueAtTime(hz * pitch, from);
    if (to) p.exponentialRampToValueAtTime(to * pitch, from + ms / 1000);
  };
  for (const h of hits) {
    const start = when + (h.at ?? 0) / 1000;
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    s.buffer = noise(ctx);
    f.type = "bandpass";
    f.Q.value = h.q ?? 1;
    glide(f.frequency, start, h.hz * (tuned ? 1 : about(0.05)), h.to, h.ms);
    s.connect(f).connect(fade(start, h.ms, h.loud * level * about(0.12), h.rise));
    s.start(start, Math.random() * 0.6, h.ms / 1000 + 0.01);
  }
  for (const t of tones) {
    const start = when + (t.at ?? 0) / 1000;
    const o = ctx.createOscillator();
    glide(o.frequency, start, t.hz, t.to, t.ms);
    o.connect(fade(start, t.ms, t.loud * level * about(0.08)));
    o.start(start);
    o.stop(start + t.ms / 1000);
  }
}
/**
 * The end of the line for all sounds: volume, a limiter, and a last curve that bends before it would clip. Thirty clicks at
 * once get denser and never crackle.
 */
export function desk(ctx: BaseAudioContext): GainNode {
  const volume = ctx.createGain();
  const limit = ctx.createDynamicsCompressor();
  limit.threshold.value = -10;
  limit.knee.value = 6;
  limit.ratio.value = 16;
  limit.attack.value = 0.001;
  limit.release.value = 0.09;
  // The curve only knows -1 to 1, so what goes in is made four times smaller first. It never lies quite flat.
  const room = ctx.createGain();
  room.gain.value = 0.25;
  const bend = ctx.createWaveShaper();
  bend.curve = Float32Array.from({ length: 8193 }, (_, i) => {
    const x = (i / 4096 - 1) * 4;
    const over = Math.max(0, Math.abs(x) - 0.55) / 0.4;
    return Math.sign(x) * (Math.min(Math.abs(x), 0.55) + (0.4 * over) / (1 + over));
  });
  volume.connect(limit).connect(room).connect(bend).connect(ctx.destination);
  return volume;
}
