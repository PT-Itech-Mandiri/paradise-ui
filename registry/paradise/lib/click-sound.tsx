"use client";
import * as React from "react";

export type Sound = "down" | "up" | "notch" | "done";
const Context = React.createContext(false);
/** Sounds for the controls below it. Off unless you say so, and let people turn it off again. */
export function FeelProvider({ sound = false, children }: { sound?: boolean; children: React.ReactNode }) {
  return <Context value={sound}>{children}</Context>;
}
let audio: AudioContext | undefined;
/** A knock on wood or steel: a short tone that falls, and the scratch at its start. Made here, no file to load. */
function knock(kind: Sound) {
  audio ??= new AudioContext();
  const a = audio;
  const t = a.currentTime;
  const [from, to, long, loud] = { down: [210, 90, 0.07, 0.22], up: [330, 210, 0.05, 0.12], notch: [1250, 700, 0.018, 0.09], done: [392, 392, 0.16, 0.12] }[kind] as [number, number, number, number];
  const tone = (hz: number, end: number, start: number) => {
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
}
/** `play("down")` where a control moves. Silent until a FeelProvider turns the sound on. */
export function useFeel() {
  const on = React.use(Context);
  return React.useCallback(
    (kind: Sound) => {
      if (on) knock(kind);
      // A phone that can, taps back.
      if (kind === "notch" && matchMedia("(pointer: coarse)").matches) navigator.vibrate?.(4);
    },
    [on],
  );
}
