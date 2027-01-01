import { bolt, elbow, flange, gasket, tee } from "@/registry/paradise/lib/glyphs";
import { calm } from "@/registry/paradise/lib/spring";

/**
 * Bits that are thrown up and come down. Fittings have weight: they fall fast, strike the floor, jump once or twice and
 * tumble on. Paper sails. All of them are drawn on one canvas over the page, which goes away with the last of them.
 */
export type Bit = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Turned flat on the page, and round its own line, as a coin is. */
  turn: number;
  spin: number;
  roll: number;
  rolls: number;
  size: number;
  shape: number;
  ink: number;
  /** Times it struck the floor. */
  hits: number;
  /** Seconds until it leaves. */
  life: number;
};
export type ConfettiKind = "fittings" | "paper";
export type ConfettiOptions = {
  kind?: ConfettiKind;
  count?: number;
  /** Names of colours in the theme, or colours. */
  colors?: readonly string[];
  /** Pixels in a second at the start. */
  power?: number;
};
const HEAVY = { gravity: 2300, air: 0.25, jump: 0.36, size: [26, 46] } as const;
const LIGHT = { gravity: 620, air: 2.1, jump: 0, size: [8, 15] } as const;
const INKS = ["--primary", "--chart-1", "--chart-2", "--chart-3", "--chart-4"] as const;

/** Throws `count` bits from a point, most of them upwards, each a little differently. `chance` gives numbers from 0 to 1. */
export function toss(
  x: number,
  y: number,
  { kind = "fittings", count = kind === "fittings" ? 26 : 90, power }: ConfettiOptions = {},
  chance: () => number = Math.random,
): Bit[] {
  const { size } = kind === "fittings" ? HEAVY : LIGHT;
  const fast = power ?? (kind === "fittings" ? 980 : 900);
  return Array.from({ length: count }, (_, i) => {
    // A fan over the point, evenly filled, so that no two throws have a hole in them.
    const a = -Math.PI / 2 + ((i + chance()) / count - 0.5) * 2.1;
    const v = fast * (0.55 + chance() * 0.6);
    return {
      x,
      y,
      vx: Math.cos(a) * v * 0.75,
      vy: Math.sin(a) * v,
      turn: chance() * Math.PI * 2,
      spin: (chance() - 0.5) * 13,
      roll: chance() * Math.PI * 2,
      rolls: 4 + chance() * 8,
      size: size[0] + chance() * (size[1] - size[0]),
      shape: i % 5,
      ink: Math.floor(chance() * 5),
      hits: 0,
      life: kind === "fittings" ? 2.6 + chance() * 0.5 : 3 + chance(),
    };
  });
}
/** Moves one bit on by `dt` seconds over a floor. Says how hard it struck it, 0 when it did not. */
export function fall(b: Bit, dt: number, floor: number, kind: ConfettiKind = "fittings"): number {
  const { gravity, air, jump } = kind === "fittings" ? HEAVY : LIGHT;
  const slow = Math.exp(-air * dt);
  b.vx *= slow;
  b.vy = b.vy * slow + gravity * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.turn += b.spin * dt;
  b.roll += b.rolls * dt;
  b.life -= dt;
  const low = floor - b.size * 0.36;
  if (!jump || b.y < low || b.vy <= 0) return 0;
  const hit = b.vy;
  b.y = low;
  b.hits++;
  // A small jump is the last one: then it lies, and slides a little.
  b.vy = hit < 260 || b.hits > 3 ? 0 : -hit * jump;
  b.vx *= b.vy ? 0.72 : 0.35;
  b.spin = b.vy ? b.spin * -0.55 + (b.vx / b.size) * 0.6 : 0;
  b.rolls *= b.vy ? 0.5 : 0;
  return hit > 120 ? hit : 0;
}

type Scene = { bits: Bit[]; kind: ConfettiKind; inks: [string, string][] };
let scenes: Scene[] = [];
let canvas: HTMLCanvasElement | null = null;
let frame = 0;
let heard: ((hit: number) => void) | undefined;
let paths: Path2D[] | null = null;

/** The colours as the page has them now, each with a darker one for its edge and its back. */
function mix(colors: readonly string[]): [string, string][] {
  const probe = document.createElement("i");
  document.body.append(probe);
  const read = (css: string) => {
    probe.style.color = "";
    probe.style.color = css;
    return getComputedStyle(probe).color;
  };
  const inks = colors.map((c): [string, string] => {
    const plain = c.startsWith("--") ? `var(${c})` : c;
    return [read(plain), read(`color-mix(in oklab, ${plain} 74%, #1b1622)`)];
  });
  probe.remove();
  return inks;
}
function draw(c: CanvasRenderingContext2D, b: Bit, { kind, inks }: Scene) {
  const [ink, dark] = inks[b.ink % inks.length] ?? ["#888", "#444"];
  const flat = Math.cos(b.roll);
  c.save();
  c.globalAlpha = Math.min(1, Math.max(0, b.life / 0.35));
  c.translate(b.x, b.y);
  c.rotate(b.turn);
  if (kind === "paper") {
    c.scale(1, flat);
    c.fillStyle = flat > 0 ? ink : dark;
    if (b.shape % 2) c.fillRect(-b.size / 2, -b.size * 0.34, b.size, b.size * 0.68);
    else {
      c.beginPath();
      c.moveTo(0, -b.size / 2);
      c.lineTo(b.size / 2, b.size / 2);
      c.lineTo(-b.size / 2, b.size / 2);
      c.fill();
    }
  } else {
    const path = paths?.[b.shape % paths.length];
    const k = b.size / 104;
    // Never quite on its edge: it is as thick as a fitting, and the thickness shows on the side that turns away.
    const thin = Math.sign(flat || 1) * Math.max(0.24, Math.abs(flat));
    const deep = Math.sin(b.roll) * 11;
    if (path) {
      c.scale(k, k);
      for (const [by, colour] of [
        [deep, dark],
        [deep / 2, dark],
        [0, flat > 0 ? ink : dark],
      ] as const) {
        c.save();
        c.translate(0, by);
        c.scale(1, thin);
        c.fillStyle = colour;
        c.fill(path, "evenodd");
        c.restore();
      }
    }
  }
  c.restore();
}
function run() {
  const c = canvas?.getContext("2d");
  if (!canvas || !c) return;
  const sharp = Math.min(2, devicePixelRatio || 1);
  const size = () => {
    if (!canvas) return;
    canvas.width = Math.round(innerWidth * sharp);
    canvas.height = Math.round(innerHeight * sharp);
  };
  size();
  let last = performance.now();
  const tick = (now: number) => {
    if (!canvas) return;
    const dt = Math.min((now - last) / 1000, 0.04);
    last = now;
    if (canvas.width !== Math.round(innerWidth * sharp)) size();
    c.setTransform(sharp, 0, 0, sharp, 0, 0);
    c.clearRect(0, 0, innerWidth, innerHeight);
    for (const s of scenes) {
      for (const b of s.bits) {
        const hit = fall(b, dt, innerHeight, s.kind);
        if (hit) heard?.(Math.min(1, hit / 1400));
        draw(c, b, s);
      }
      s.bits = s.bits.filter((b) => b.life > 0 && b.y < innerHeight + 60);
    }
    scenes = scenes.filter((s) => s.bits.length);
    frame = scenes.length ? requestAnimationFrame(tick) : 0;
    if (!frame) {
      canvas.remove();
      canvas = null;
    }
  };
  frame = requestAnimationFrame(tick);
}
/**
 * Throws confetti from an element or a point on the screen. It never takes a click and is not read aloud, so say in words what
 * there is to celebrate. With reduced motion nothing flies. `onHit` is told how hard each fitting strikes the floor, 0 to 1.
 */
export function confetti(
  from?: Element | { x: number; y: number } | null,
  options: ConfettiOptions & { onHit?: (hard: number) => void } = {},
) {
  if (typeof document === "undefined" || calm()) return;
  const r = from instanceof Element ? from.getBoundingClientRect() : null;
  const at = r
    ? { x: r.left + r.width / 2, y: r.top + r.height / 2 }
    : ((from as { x: number; y: number } | null | undefined) ?? {
        x: innerWidth / 2,
        y: innerHeight * 0.6,
      });
  const { kind = "fittings", colors = INKS, onHit } = options;
  if (kind === "fittings" && typeof Path2D !== "undefined")
    paths ??= [elbow, tee, flange, gasket, bolt].map((g) => new Path2D(g.filled));
  heard = onHit;
  // Not more than three at once, however often somebody presses.
  scenes = [...scenes.slice(-2), { kind, bits: toss(at.x, at.y, options), inks: mix(colors) }];
  if (canvas) return;
  canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.slot = "confetti";
  canvas.style.cssText =
    "position:fixed;inset:0;width:100vw;height:100dvh;pointer-events:none;z-index:70";
  document.body.append(canvas);
  cancelAnimationFrame(frame);
  run();
}
