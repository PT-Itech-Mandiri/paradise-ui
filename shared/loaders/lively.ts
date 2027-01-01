/** Four screens after Plaza's start: large things that turn, tighten, pour and roll, in Plaza's colours. All matte. */
import { SHAPES } from "../icons";
import { markCorners } from "../mark";
import { corners, placed } from "../shape";
import { num, pathOf } from "./kit";
import type { ScreenCode } from "./screens";
import { c, HEAD, start, time } from "./starts";

const EASE = "cubic-bezier(.22,1,.36,1)";
const DASH = `pathLength="1" stroke-dasharray="1 1"`;
const times = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
const LABEL = "Getting things ready";
/** The mark `h` high about the middle of a drawing. */
const mark = (h: number) =>
  `<path class="mark" d="${pathOf(markCorners(h).map((p) => corners(...p)))}"/>`;

// ---------------------------------------------------------------------------------------------------------- The gauge
const on = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${num(Math.sin(a) * r)} ${num(-Math.cos(a) * r)}`;
};
const arc = (r: number, a: number, b: number) => `M${on(r, a)}A${r} ${r} 0 0 1 ${on(r, b)}`;
/** From the hub outwards: the ring, the tip of the needle, the ticks, and the numbers, which the needle never reaches. */
export const DIAL = { ring: 66, tip: 75, ticks: [76.5, 80.5], numbers: 84.5 } as const;
const NEEDLE = `<path class="needle" d="M-2.6-34 0-${DIAL.tip} 2.6-34z"/><path class="shade" d="M0-34V-${DIAL.tip}L2.6-34z"/>`;
/** The lengths a needle lit behind it, a quarter of the way round: there the next one may begin. */
const TRAIL = `<g class="lit">${times(10, (i) => `<path d="${arc(DIAL.ring, -9 * (i + 1), -9 * i)}" opacity="${num(1 - i / 10)}"/>`).join("")}</g>`;
/** Two of them face to face, so one comes up as the other goes down; on a phone, which shows a quarter, four. */
const pairs = (one: string) => {
  const two = `${one}<g transform="rotate(180)">${one}</g>`;
  return `<g class="idle"><g class="go">${two}<g class="more" transform="rotate(90)">${two}</g></g></g>`;
};
const gauge = start({
  id: "pressure",
  name: "Under pressure",
  about:
    "A gauge as wide as the screen, rising over its lower edge; on a phone a quarter of it stands in the corner",
  seconds: 2.4,
  label: LABEL,
  body: `<div class="words"><p class="name">Paradise Perkasa</p><p class="says">%LABEL%…</p></div><svg class="dial" viewBox="-100 -100 200 200" aria-hidden="true"><circle r="98" class="plate"/><circle r="${DIAL.ring}" class="rail"/><g class="known from"><path class="to" ${DASH} d="M0-${DIAL.ring}A${DIAL.ring} ${DIAL.ring} 0 1 1-.01-${DIAL.ring}"/></g>${pairs(TRAIL)}<path class="gaps" d="${times(40, (i) => `M${on(DIAL.ring - 8, i * 9)}L${on(DIAL.ring + 8, i * 9)}`).join("")}"/><path class="ticks" d="${times(40, (i) => `M${on(DIAL.ticks[0], i * 9)}L${on(DIAL.ticks[1], i * 9)}`).join("")}"/><g class="marks">${times(4, (i) => `<text y="-${DIAL.numbers}" text-anchor="middle">${(i + 1) * 20}</text>`).join("")}</g>${pairs(NEEDLE)}<g class="known"><g class="at">${NEEDLE}</g></g><circle r="41" class="hub-low"/><circle r="38" class="hub"/></svg><p class="read" aria-hidden="true"><span class="idle"><svg viewBox="-50 -46 100 92">${mark(90)}</svg></span><b class="known"><span class="num"></span><small>%</small></b></p>`,
  styles: `&{--r:min(47cqw,82cqh);--mid:50cqw;--from:-90;--span:180;--part:.5}
@container (max-aspect-ratio:1/1){.pm-pressure>*{--r:min(90cqw,64cqh);--mid:0cqw;--from:0;--span:90;--part:.25}}
& .words{position:absolute;left:clamp(24px,4.5cqw,64px);top:clamp(28px,7cqh,64px);width:min(330px,80cqw)}
& .name{color:${c("soft")};font-weight:600;letter-spacing:-.02em}
& .says{margin-top:6px;font:800 clamp(32px,5.4cqmin,46px)/1.04 ${HEAD};letter-spacing:-.015em;word-spacing:.1em}
& .dial{position:absolute;left:calc(var(--mid) - var(--r));top:calc(100cqh - var(--r));width:calc(var(--r)*2);height:calc(var(--r)*2);transition:transform .45s cubic-bezier(.5,0,.75,0) .15s}
& .plate{fill:${c("rail-soft")}}
& .rail,& .to,& .lit path{fill:none;stroke-width:13}
& .rail{stroke:${c("rail")}}
& .to,& .lit path{stroke:${c("red")}}
& .gaps{stroke:${c("rail-soft")};stroke-width:1.5}
& .ticks{stroke:${c("soft")};stroke-width:.7}
& .marks{fill:${c("soft")};font:800 7.8px ${HEAD}}
& .marks text{transform:rotate(calc((var(--from) + var(--span)*var(--n)/5)*1deg))}
${times(4, (i) => `& .marks text:nth-child(${i + 1}){--n:${i + 1}}`).join("\n")}
& .from{transform:rotate(calc(var(--from)*1deg))}
& .to{stroke-dashoffset:calc(1 - var(--pm-value)*var(--part));transition:stroke-dashoffset .4s ${EASE}}
& .needle{fill:${c("ink")}}
& .shade{fill:${c("soft")}}
& .at{transform:rotate(calc((var(--from) + var(--span)*var(--pm-value))*1deg));transition:transform .4s ${EASE}}
& .go{transform:rotate(38deg);animation:pm-pressure-go ${time(2.4)} cubic-bezier(.35,.5,.65,.5) infinite}
@keyframes pm-pressure-go{from{transform:rotate(-90deg)}to{transform:rotate(90deg)}}
& .hub{fill:${c("yellow")}}
& .hub-low{fill:${c("yellow-low")}}
& .read{position:absolute;left:var(--mid);bottom:0;width:calc(var(--r)*.76);height:calc(var(--r)*.38);margin-left:calc(var(--r)*-.38);color:#261c1b;transition:transform .45s cubic-bezier(.5,0,.75,0) .15s}
& .read>*{position:absolute;inset:0;display:grid;place-content:center}
& .read svg{width:calc(var(--r)*.22);margin-top:calc(var(--r)*.05)}
& .read .mark{fill:#d00917}
& .read b{grid-auto-flow:column;align-items:start;padding-top:calc(var(--r)*.05);font:800 calc(var(--r)*.19)/1 ${HEAD};letter-spacing:-.05em;font-variant-numeric:tabular-nums}
& small{font-size:.42em;letter-spacing:0;padding:.14em 0 0 .1em}
& .more{display:none}
@container (max-aspect-ratio:1/1){& .more{display:inline}& .read{left:0;margin:0;width:calc(var(--r)*.36)}& .read b{font-size:calc(var(--r)*.155)}}
&[data-done] .dial,&[data-done] .read{transform:translateY(calc(var(--r)*1.1))}`,
});

// ---------------------------------------------------------------------------------------------------------- The bolts
const BOLTS = 8;
/** Bolts are tightened crosswise, so the gasket is pressed evenly. */
const ORDER = [0, 4, 2, 6, 1, 5, 3, 7] as const;
const [ROUND, STEP] = [5.4, 0.27] as const;
const hex = pathOf([
  corners(
    ...times(6, (i) => {
      const a = (i / 6) * Math.PI * 2;
      return [Math.cos(a) * 15.4, Math.sin(a) * 15.4, 2.4] as const;
    }),
  ),
]);
/** With a line of paint over nut and bolt, as a fitter leaves on what is tight. Tight, it points outwards. */
const nut = `<path class="nut" d="${hex}"/><circle r="7" class="stud"/><path class="seal" d="M2.4 0H13"/>`;
const bolted = start({
  id: "bolts",
  name: "Bolted up",
  about: "A flange whose eight nuts are run on crosswise, one after another",
  seconds: ROUND,
  label: LABEL,
  body: `<svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="96" cy="3" class="low"/><circle r="96" class="disc"/><circle r="53" cy="3" class="low"/><circle r="53" class="face"/><circle r="37" class="low"/><circle r="36" cy="2" class="bore"/><g transform="translate(0 1)">${mark(34)}</g>${ORDER.map(
    (at) => {
      const [x, y] = on(73.5, at * 45 + 22.5).split(" ");
      return `<g class="seat" transform="translate(${x} ${y}) rotate(${at * 45 - 67.5 - 240})"><circle r="17.6" class="low"/><circle r="9" class="hole"/><g class="idle"><circle r="17.6" class="ripple"/><g class="on">${nut}</g></g><g class="known"><g class="at">${nut}</g></g></g>`;
    },
  ).join(
    "",
  )}</svg><div class="words"><p class="name">Paradise Perkasa</p><p class="says">%LABEL%…<b class="known pct" aria-hidden="true"><span class="num"></span>%</b></p></div>`,
  styles: `&{display:grid;place-content:center;justify-items:center;gap:min(5cqh,40px)}
& svg{width:min(84cqw,64cqh,540px);transition:transform .4s cubic-bezier(.5,0,.75,0) .2s}
& .disc{fill:${c("steel")}}
& .face{fill:${c("steel-high")}}
& .low{fill:${c("steel-low")}}
& .bore{fill:${c("ground")}}
& .mark,& .nut{fill:${c("red")}}
& .hole{fill:${c("hole")}}
& .stud{fill:${c("red-low")}}
& .seal{fill:none;stroke:${c("yellow")};stroke-width:3;stroke-linecap:round}
${times(BOLTS, (i) => `& .seat:nth-of-type(${i + 2}){--k:${i}}`).join("\n")}
& .on,& .ripple{animation:pm-bolts-on ${time(ROUND)} linear calc(var(--k)*${STEP}s/var(--pm-speed,1)) infinite backwards}
@keyframes pm-bolts-on{0%{opacity:0;transform:rotate(0deg) scale(1.6);animation-timing-function:cubic-bezier(.3,.6,.4,1)}3%{opacity:1}11%,56%{opacity:1;transform:rotate(240deg) scale(1);animation-timing-function:cubic-bezier(.6,0,.8,.5)}63%{opacity:0;transform:rotate(480deg) scale(1.6)}to{opacity:0;transform:rotate(480deg) scale(1.6)}}
& .ripple{fill:none;stroke:${c("red")};stroke-width:2.4;opacity:0;animation-name:pm-bolts-ripple}
@keyframes pm-bolts-ripple{0%,9%{opacity:0;transform:scale(.8)}10%{opacity:.7;animation-timing-function:cubic-bezier(.2,.7,.4,1)}20%{opacity:0;transform:scale(1.75)}to{opacity:0;transform:scale(1.75)}}
@media (prefers-reduced-motion:reduce){& .on{transform:rotate(240deg)}& .seat:nth-of-type(n+7) .on{opacity:0}}
& .at{--p:clamp(0,var(--pm-value)*${BOLTS} - var(--k),1);opacity:clamp(0,var(--p)*4,1);transform:rotate(calc(240deg*var(--p))) scale(calc(1.5 - .5*var(--p)));transition:transform .35s ${EASE},opacity .2s}
& .words{text-align:center}
& .name{font:800 24px/1.2 ${HEAD};letter-spacing:-.01em;word-spacing:.08em}
& .says{position:relative;margin-top:6px;color:${c("soft")}}
& .pct{position:absolute;left:0;right:0;top:100%;padding-top:8px;color:${c("ink")};font:800 28px/1 ${HEAD};letter-spacing:-.02em;font-variant-numeric:tabular-nums}
&[data-done] svg{transform:scale(1.12)}`,
});

// ----------------------------------------------------------------------------------------------------------- The tank
const LONG = 360;
/** One surface: a wave as wide as `LONG`, over and over, and what is under it. */
const wave = (up: number) => {
  const q = LONG / 4;
  return `M0 24${times(12, () => `q${q / 2}-${up} ${q} 0t${q} 0t${q} 0t${q} 0`).join("")}V2400H0z`;
};
const wheel = pathOf(SHAPES.wheel.map((o) => placed(o, 0, 0, 1.24)));
/**
 * The words stand still. They are there twice: dark above the water, and light as part of the water, which carries them
 * back as far as it moves. So one edge cuts both, and it cannot run late on a page that is busy.
 */
const TANK_WORDS = (where: "dry" | "in") =>
  `<div class="words ${where}"><p class="name">Paradise Perkasa</p><p class="says">%LABEL%…</p></div><p class="known read ${where}" aria-hidden="true"><b class="num"></b>%</p>`;
const tank = start({
  id: "tank",
  name: "Open the valve",
  about:
    "A valve is turned open and the page fills up, as high as the value says; ready, it runs full",
  seconds: 5.6,
  label: LABEL,
  body: `<svg class="valve" viewBox="-100 -100 200 200" aria-hidden="true"><path class="red" d="M-15 80H15V1600H-15z"/><path class="fall" d="M-6 70V1600M7 84V1600"/><path class="steel" d="M-23-1600H23V-52H-23zM-23 40H23V92H-23z"/><path class="low" d="M9-1600H23V-52H9zM9 40H23V92H9z"/><rect class="high" x="-36" y="-74" width="72" height="13" rx="3"/><rect class="low" x="-36" y="-60" width="72" height="11" rx="3"/><rect class="high" x="-36" y="50" width="72" height="13" rx="3"/><rect class="low" x="-36" y="64" width="72" height="11" rx="3"/><rect class="high" x="-31" y="88" width="62" height="12" rx="3"/><path class="steel" d="M-34-52H34L46-20V20L34 52H-34L-46 20V-20z"/><path class="low" d="M12-52H34L46-20V20L34 52H12z"/><g class="idle"><g transform="translate(0 6)"><g class="go"><path class="yellow-low" d="${wheel}"/></g></g><g class="go"><path class="yellow" d="${wheel}"/></g></g><g class="known"><g transform="translate(0 6)"><g class="at"><path class="yellow-low" d="${wheel}"/></g></g><g class="at"><path class="yellow" d="${wheel}"/></g></g><circle r="8.5" class="hole"/></svg><svg class="back" width="${LONG * 12}" height="2400" aria-hidden="true"><path d="${wave(26)}"/></svg>${TANK_WORDS("dry")}<div class="front" aria-hidden="true"><div class="wet">${TANK_WORDS("in")}</div></div>`,
  styles: `&{--d:min(56cqw,46cqh,400px);--x:70cqw;--y:32cqh;--side:clamp(24px,7cqw,96px)}
@container (max-aspect-ratio:1/1){.pm-tank>*{--x:76cqw;--y:38cqh}}
& .words{position:absolute;left:var(--side);top:clamp(32px,17cqh,140px);width:min(78cqw,520px)}
& .name{color:${c("soft")};font-weight:600;letter-spacing:-.02em}
& .says{margin-top:8px;font:800 clamp(34px,8.6cqmin,68px)/1.02 ${HEAD};letter-spacing:-.02em;word-spacing:.1em;text-wrap:balance}
@container (max-aspect-ratio:1/1){& .words{top:28px;width:calc(var(--x) - var(--d)*.12 - var(--side) - 8px)}}
& .valve{position:absolute;left:calc(var(--x) - var(--d)/2);top:calc(var(--y) - var(--d)/2);width:var(--d);height:var(--d)}
& .red{fill:${c("fluid")}}
& .fall{fill:none;stroke:${c("fluid-low")};stroke-width:3.4;stroke-linecap:round;stroke-dasharray:22 38;animation:pm-tank-fall ${time(0.56)} linear infinite}
@keyframes pm-tank-fall{from{stroke-dashoffset:60}to{stroke-dashoffset:0}}
& .steel{fill:${c("steel")}}
& .low{fill:${c("steel-low")}}
& .high{fill:${c("steel-high")}}
& .yellow{fill:${c("yellow")}}
& .yellow-low{fill:${c("yellow-low")}}
& .hole{fill:${c("hole")}}
& .go{animation:pm-tank-go ${time(2.8)} infinite}
@keyframes pm-tank-go{0%{transform:rotate(0deg);animation-timing-function:cubic-bezier(.5,0,.3,1)}46%,50%{transform:rotate(144deg);animation-timing-function:cubic-bezier(.5,0,.3,1)}96%,to{transform:rotate(288deg)}}
& .at{transform:rotate(calc(720deg*var(--pm-value)));transition:transform .5s ${EASE}}
& .back,& .front{position:absolute;left:0;top:0;translate:0 calc(var(--water) - 24px);transition:translate .5s ${EASE}}
&>*{--water:75cqh}
&[data-value]>*{--water:calc(100cqh - 100cqh*var(--pm-value))}
&[data-done]>*{--water:-40px}
&[data-done] .back,&[data-done] .front,&[data-done] .wet{transition:translate .38s cubic-bezier(.5,0,.4,1)}
& .back{margin-top:-12px;fill:${c("fluid-soft")};animation:pm-tank-wave ${time(5.6)} linear infinite}
& .front{width:${LONG * 12}px;height:2400px;background:${c("fluid")};clip-path:path("${wave(18)}");animation:pm-tank-wave ${time(2.8)} linear -1s infinite}
@keyframes pm-tank-wave{from{transform:translateX(-${LONG}px)}to{transform:translateX(0)}}
& .wet{position:absolute;left:0;top:0;width:100cqw;height:100cqh;translate:0 calc(24px - var(--water));transition:translate .5s ${EASE};animation:pm-tank-stay ${time(2.8)} linear -1s infinite}
@keyframes pm-tank-stay{from{transform:translateX(${LONG}px)}to{transform:translateX(0)}}
& .wet>*,& .wet .name{color:#fff8f6}
& .read{position:absolute;left:var(--side);bottom:max(16px,3cqh);font:800 clamp(28px,5cqh,40px)/1 ${HEAD};letter-spacing:-.03em;font-variant-numeric:tabular-nums}`,
});

// ------------------------------------------------------------------------------------------------------------ The run
/** The way of the pipe in a box of 480 by 320: straight lines and bends, as `x y` or a bend about `x y`. */
type Piece = { d: string; long: number; y: (q: number) => number };
const [HIGH, FLOOR, OUT, R, LOOP] = [54, 262, 142, 32, 76] as const;
const line = (d: string, long: number, from: number, to = from): Piece => ({
  d,
  long,
  y: (q) => from + (to - from) * q,
});
const quarter = Math.PI / 2;
/** A quarter bend: starting level or ending level, going down by R or up by it. */
const bend = (d: string, from: number, to: number, level: boolean): Piece => ({
  d,
  long: R * quarter,
  y: (q) => from + (to - from) * (level ? 1 - Math.cos(q * quarter) : Math.sin(q * quarter)),
});
const BEFORE = 420;
const WAY: Piece[] = [
  line(`H56`, 56, HIGH),
  bend(`a${R} ${R} 0 0 1 ${R} ${R}`, HIGH, HIGH + R, true),
  line(`V${FLOOR - R}`, FLOOR - HIGH - R * 2, HIGH + R, FLOOR - R),
  bend(`a${R} ${R} 0 0 0 ${R} ${R}`, FLOOR - R, FLOOR, false),
  line(`H244`, 244 - 56 - R * 2, FLOOR),
  {
    d: `a${LOOP} ${LOOP} 0 0 0 0-${LOOP * 2}a${LOOP} ${LOOP} 0 0 0 0 ${LOOP * 2}`,
    long: LOOP * quarter * 4,
    y: (q) => FLOOR - LOOP * (1 - Math.cos(q * quarter * 4)),
  },
  line(`H360`, 116, FLOOR),
  bend(`a${R} ${R} 0 0 0 ${R}-${R}`, FLOOR, FLOOR - R, true),
  line(`V${OUT + R}`, FLOOR - OUT - R * 2, FLOOR - R, OUT + R),
  bend(`a${R} ${R} 0 0 1 ${R}-${R}`, OUT + R, OUT, false),
  line(`H480`, 480 - 360 - R * 2, OUT),
];
const INSIDE = WAY.map((p) => p.d).join("");
const ball = {
  way: `M-${BEFORE} ${HIGH}${INSIDE}H${480 + BEFORE}`,
  /** Where a ball is all along: quick where it has come down, slow over the top of the loop. */
  frames() {
    const all = [line("", BEFORE, HIGH), ...WAY, line("", BEFORE, OUT)];
    const whole = all.reduce((s, p) => s + p.long, 0);
    const [N, seen] = [1200, [] as [number, number][]];
    let t = 0;
    for (let i = 0; i <= N; i++) {
      let s = (i / N) * whole;
      const p = all.find((p, k) => k === all.length - 1 || s <= p.long || ((s -= p.long), false))!;
      seen.push([t, i / N]);
      t += 1 / Math.sqrt(1 + 0.02 * (p.y(Math.min(1, s / p.long)) - HIGH));
    }
    const end = seen.at(-1)![0];
    return times(33, (k) => {
      const [, q] = seen.find(([u]) => u >= (k / 32) * end - 1e-9)!;
      return `${num((k / 32) * 100)}%{stroke-dashoffset:${num(-q, 4)}}`;
    }).join("");
  },
};
const joint = (x: number, y: number, up = false) =>
  `<rect x="${x - (up ? 27 : 6)}" y="${y - (up ? 6 : 27)}" width="${up ? 54 : 12}" height="${up ? 12 : 54}" rx="3.5"/>`;
const PIPE = `M-3000 ${HIGH}${INSIDE}H3480`;
const TURN = 7;
/** The colours of the balls, in the order they come. With eight, one is well out of the loop before the next goes in. */
const COME = ["yellow", "red", "teal", "yellow", "red", "teal", "yellow", "red"] as const;
const BALLS = COME.length;
const run = start({
  id: "run",
  name: "Loop the loop",
  about:
    "Balls rolling through a pipe with a loop in it, quick downhill and slow over the top; with a value one of them brings the red along",
  seconds: TURN,
  label: LABEL,
  body: `<svg viewBox="0 0 480 320" fill="none" aria-hidden="true"><path class="wall low" d="${PIPE}"/><path class="wall" d="${PIPE}"/><path class="bore" d="${PIPE}"/><g class="known"><path class="fill" d="M-3000 ${HIGH}H0"/><path class="fill to" ${DASH} d="M0 ${HIGH}${INSIDE}"/><path class="fill out" ${DASH} d="M430 ${OUT}H1480"/><path class="ball lead" pathLength="1" stroke-dasharray="0 2" d="M0 ${HIGH}${INSIDE}"/></g><g class="idle">${times(BALLS, () => `<path class="ball" pathLength="1" stroke-dasharray="0 2" d="${ball.way}"/>`).join("")}</g><g class="joints">${joint(20, HIGH)}${joint(88, 158, true)}${joint(180, FLOOR)}${joint(308, FLOOR)}${joint(392, 202, true)}${joint(460, OUT)}</g><g transform="translate(244 ${FLOOR - LOOP})">${mark(40)}</g></svg><div class="words"><p class="name">Paradise Perkasa</p><p class="says">%LABEL%…<b class="known pct" aria-hidden="true"><span class="num"></span>%</b></p></div>`,
  styles: `&{display:grid;place-content:center;justify-items:center;gap:min(5cqh,36px)}
& svg{width:min(100cqw,88cqh,860px)}
& .wall{stroke:${c("steel")};stroke-width:36}
& .wall.low{stroke:${c("steel-low")};transform:translateY(4px)}
& .bore{stroke:${c("ground")};stroke-width:24}
& .joints{fill:${c("steel-low")}}
& .mark{fill:${c("red")}}
& .fill{stroke:${c("red")};stroke-width:24}
& .to{stroke-dashoffset:calc(1 - var(--pm-value));transition:stroke-dashoffset .4s ${EASE}}
& .out{stroke-dashoffset:1.02;transition:stroke-dashoffset .3s cubic-bezier(.4,0,.8,.6) .22s}
&[data-done] .out{stroke-dashoffset:0}
& .ball{stroke:${c("yellow")};stroke-width:21;stroke-linecap:round}
& .lead{stroke-width:24.6;stroke-dashoffset:calc(-1*var(--pm-value));transition:stroke-dashoffset .4s ${EASE},opacity .06s .19s}
&[data-done] .lead{opacity:0}
& .idle .ball{animation:pm-run-ball ${time(TURN)} linear infinite}
${COME.map((tone, i) => `& .idle .ball:nth-child(${i + 1}){stroke:${c(tone)};stroke-dashoffset:-${num(0.26 + i * 0.066)};animation-delay:calc(-${num((TURN / BALLS) * i)}s/var(--pm-speed,1))}`).join("\n")}
@keyframes pm-run-ball{${ball.frames()}}
& .words{text-align:center}
& .name{font:800 24px/1.2 ${HEAD};letter-spacing:-.01em;word-spacing:.08em}
& .says{position:relative;margin-top:6px;color:${c("soft")}}
& .pct{position:absolute;left:0;right:0;top:100%;padding-top:8px;color:${c("ink")};font:800 28px/1 ${HEAD};letter-spacing:-.02em;font-variant-numeric:tabular-nums}`,
});
export const LIVELY_STARTS: readonly ScreenCode[] = [gauge, bolted, tank, run];
