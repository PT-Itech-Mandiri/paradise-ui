/** Four screens after Space's start: its pale ground, its thin bar and its mark, much room and few words. */
import { markCorners } from "../mark";
import { corners } from "../shape";
import { num, pathOf } from "./kit";
import type { ScreenCode } from "./screens";
import { c, HEAD, mark, start, time } from "./starts";

const EASE = "cubic-bezier(.22,1,.36,1)";
/** A line that fills from its beginning and then empties from its beginning: neither end ever goes back. */
const DASH = `pathLength="1" stroke-dasharray="1 1"`;

const circle = start({
  id: "circle",
  name: "Full circle",
  about: "The bar bent into a wide circle round the mark, its number travelling along with the end",
  seconds: 2.8,
  body: `<div class="ring"><svg viewBox="-100 -100 200 200" fill="none" aria-hidden="true"><circle r="94" class="rail"/><path class="idle go" ${DASH} d="M0-94A94 94 0 1 1-.01-94"/><g class="known"><path class="to" ${DASH} d="M0-94A94 94 0 1 1-.01-94"/></g></svg><div class="known head" aria-hidden="true"><b class="num"></b></div><div class="in">${mark(92, "")}<p>%LABEL%</p></div></div>`,
  styles: `&{display:grid;place-items:center}
& .ring{position:relative;width:min(74cqw,58cqh,460px);aspect-ratio:1;transition:transform .5s cubic-bezier(.5,0,.75,0) .1s}
& .rail{stroke:${c("rail")};stroke-width:3.2}
& path{stroke-linecap:round}
& .go,& .to{stroke:${c("red")};stroke-width:3.2}
& .go{stroke-dashoffset:.68;animation:pm-circle-go ${time(2.8)} infinite}
@keyframes pm-circle-go{0%{stroke-dashoffset:1;animation-timing-function:cubic-bezier(.65,0,.35,1)}50%,56%{stroke-dashoffset:0;animation-timing-function:cubic-bezier(.65,0,.35,1)}to{stroke-dashoffset:-1}}
& .to{stroke-dashoffset:calc(1 - var(--pm-value));transition:stroke-dashoffset .4s ${EASE}}
& .head{position:absolute;inset:0;transform:rotate(calc(360deg*var(--pm-value)));transition:transform .4s ${EASE},opacity .25s,visibility .25s}
& .num{position:absolute;left:50%;top:3%;width:72px;height:72px;margin:-36px;border-radius:50%;display:grid;place-items:center;background:${c("ground")};font:800 26px/1 ${HEAD};letter-spacing:-.02em;font-variant-numeric:tabular-nums;transform:rotate(calc(-360deg*var(--pm-value)));transition:transform .4s ${EASE},opacity .16s .18s}
& .in{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;padding:0 18%;text-align:center;color:${c("soft")};font-size:15px}
&[data-done] .num{opacity:0}
&[data-done] .ring{transform:scale(1.14)}`,
});

const count = start({
  id: "count",
  name: "Count",
  about: "A large number walking across the screen on the line it fills",
  seconds: 2.6,
  body: `${mark(44)}<p class="idle word" aria-hidden="true">%LABEL%</p><div class="known"><div class="walk" aria-hidden="true"><b class="num"></b></div></div><div class="line" aria-hidden="true"><i class="idle flow"></i><div class="known"><i class="to"></i></div></div><p class="says">%LABEL%</p>`,
  styles: `&{--side:clamp(24px,4.5cqw,64px);--low:max(84px,15cqh)}
& .mark{position:absolute;left:var(--side);top:var(--side)}
& .line{position:absolute;left:0;right:0;bottom:var(--low);height:8px;overflow:hidden;background:${c("rail")}}
& .line i{position:absolute;inset:0;background:${c("red")}}
& .line .flow{right:-60cqw;background:repeating-linear-gradient(90deg,${c("red")} 0 22cqw,transparent 0 60cqw);animation:pm-count-flow ${time(2.6)} linear infinite;transform:translateX(-30cqw)}
@keyframes pm-count-flow{from{transform:translateX(-60cqw)}to{transform:translateX(0)}}
& .to{transform:translateX(calc(-100% + 100%*var(--pm-value)));transition:transform .4s ${EASE}}
& .walk,& .word{position:absolute;bottom:calc(var(--low) + 8px);font-family:${HEAD};font-weight:800}
& .walk{left:var(--side);width:max-content;margin-left:-.03em;font-size:min(45cqw,58cqh,480px);line-height:.74;letter-spacing:-.045em;font-variant-numeric:tabular-nums;transform:translateX(calc((100cqw - 2*var(--side) - 100%)*var(--pm-value)));transition:transform .4s ${EASE}}
& .num{font-weight:inherit;transition:opacity .16s .12s}
&:not([data-value],[data-done]) .num{opacity:0;transition-delay:0s}
& .word{transition-delay:.12s}
&:is([data-value],[data-done]) .word{transition:opacity .12s,visibility .12s}
& .word{left:0;padding:0 var(--side) 30px;font-size:clamp(52px,17cqmin,150px);line-height:.94;letter-spacing:-.04em;text-wrap:balance}
& .says{position:absolute;left:var(--side);right:var(--side);top:calc(100% - var(--low) + 18px);color:${c("soft")}}
&:not([data-value],[data-done]) .says{clip-path:inset(50%)}`,
});

const MARK = markCorners(160).map((p) => corners(...p));
/** The outline first, then the roof and the door: what part of the way each of them takes. */
const WAYS = [
  [0, 0.62],
  [0.62, 0.14],
  [0.76, 0.24],
] as const;
const outline = start({
  id: "outline",
  name: "Outline",
  about:
    "Red running round the outline of the mark; with a value it draws the mark, and ready fills it",
  seconds: 3,
  body: `<div class="mid"><svg viewBox="-94 -84 188 168" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${(
    [
      ["rail", ""],
      ["idle go", ` pathLength="1" stroke-dasharray=".28 .72"`],
      ["known to", ` ${DASH}`],
    ] as const
  )
    .map(
      ([cls, more]) =>
        `<g class="${cls}">${MARK.map((o) => `<path${more} d="${pathOf([[...o, o[0]!]], true)}"/>`).join("")}</g>`,
    )
    .join(
      "",
    )}<path class="full" d="${pathOf(MARK)}"/></svg><p class="says">%LABEL%<span class="known pct" aria-hidden="true"><b class="num"></b>%</span></p></div><p class="name">Paradise Perkasa<span>One Stop Piping Solution</span></p>`,
  styles: `&{display:grid;place-items:center}
& .mid{display:grid;justify-items:center;gap:30px}
& svg{width:min(60cqw,40cqh,340px);transition:transform .4s cubic-bezier(.5,0,.75,0) .2s}
& .rail{stroke:${c("rail")};stroke-width:7}
& .go,& .to{stroke:${c("red")};stroke-width:7}
& .go path{stroke-dashoffset:.4;animation:pm-outline-go ${time(3)} linear infinite}
@keyframes pm-outline-go{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
${WAYS.map(([from, long], i) => `& .to path:nth-child(${i + 1}){stroke-dashoffset:calc(1 - clamp(0,(var(--pm-value) - ${num(from)})/${num(long)},1))}`).join("\n")}
& .to path{transition:stroke-dashoffset .4s ${EASE}}
& .full{fill:${c("red")};opacity:0;transition:opacity .2s .2s}
& .says{position:relative;color:${c("soft")};text-align:center}
& .pct{position:absolute;left:0;right:0;top:100%;padding-top:8px;color:${c("ink")};font:800 28px/1 ${HEAD};letter-spacing:-.02em;font-variant-numeric:tabular-nums}
& .name{position:absolute;bottom:max(28px,6cqh);display:grid;gap:2px;text-align:center;font:800 20px/1.3 ${HEAD};word-spacing:.06em}
& .name span{font:400 14px/1.5 "Plus Jakarta Sans",system-ui,sans-serif;word-spacing:0;color:${c("soft")}}
&[data-done] .full{opacity:1}
&[data-done] svg{transform:scale(1.3)}`,
});

/** Where the joints sit on the way down, as a part of the pipe, and how far apart the lengths of flow are. */
const [JOINTS, EVERY, LONG] = [[0.36, 0.58, 0.8], 0.5, 0.19] as const;
const DOWN = 3.2;
const drop = start({
  id: "drop",
  name: "Down the line",
  about: "A pipe coming down past each step of the work and into the mark",
  seconds: DOWN,
  steps: ["Signing you in", "Fetching your work", "Opening the page"],
  body: `<div class="pipe" aria-hidden="true"><i class="idle flow"></i><div class="known"><i class="to"></i></div></div><ol>${JOINTS.map((_, i) => `<li><span class="joint" aria-hidden="true"><i class="idle"></i><i class="known lit"></i></span><span class="step">%STEP${i + 1}%</span></li>`).join("")}</ol><div class="end">${mark(76)}<p><span class="idle">%LABEL%</span><b class="known pct" aria-hidden="true"><span class="num"></span>%</b></p></div>`,
  styles: `&{--x:max(68px,50cqw - 118px);--long:76cqh}
& .pipe{position:absolute;left:var(--x);top:0;width:8px;height:var(--long);margin-left:-4px;overflow:hidden;background:${c("rail")}}
& .pipe i{position:absolute;inset:0;background:${c("red")}}
& .pipe .flow{bottom:-${EVERY * 100}%;background:repeating-linear-gradient(180deg,${c("red")} 0 calc(var(--long)*${LONG}),transparent 0 calc(var(--long)*${EVERY}));transform:translateY(calc(var(--long)*-.2));animation:pm-drop-flow ${time(DOWN)} linear infinite}
@keyframes pm-drop-flow{from{transform:translateY(calc(var(--long)*-${EVERY}))}to{transform:translateY(0)}}
& .to{transform:translateY(calc(-100% + 100%*var(--pm-value)));transition:transform .4s ${EASE}}
& ol{padding:0;list-style:none}
& li{position:absolute;left:var(--x);display:flex;align-items:center;height:32px;margin-top:-16px;font:700 clamp(20px,3.2cqh,26px)/1.2 ${HEAD};word-spacing:.14em}
${JOINTS.map((at, i) => `& li:nth-child(${i + 1}){--at:${at};top:calc(var(--long)*${at})}`).join("\n")}
& .joint{position:relative;flex:none;width:34px;height:12px;margin:0 24px 0 -17px;border-radius:4px;background:${c("steel")}}
& .joint i{position:absolute;inset:0;border-radius:4px;background:${c("red")}}
& .joint .idle{opacity:0;animation:pm-drop-joint ${time(DOWN)} linear infinite}
${JOINTS.map((at, i) => `& li:nth-child(${i + 1}) .joint .idle{animation-delay:calc(${num((((at - LONG) / EVERY) % 1) * DOWN - DOWN, 3)}s/var(--pm-speed,1))}`).join("\n")}
@keyframes pm-drop-joint{0%{opacity:0}8%,${num((LONG / EVERY) * 100)}%{opacity:1}${num((LONG / EVERY) * 100 + 24)}%,to{opacity:0}}
@media (prefers-reduced-motion:reduce){&:not([data-value],[data-done]) li:first-child .joint .idle{opacity:1}}
&:is([data-value],[data-done]) .lit{opacity:clamp(0,(var(--pm-value) - var(--at))*60,1)}
& .step{transition:opacity .3s}
&:is([data-value],[data-done]) .step{opacity:clamp(.62,(var(--pm-value) - var(--at))*60,1)}
& .end{position:absolute;left:var(--x);top:var(--long);display:flex;align-items:center;gap:20px;margin-left:-38px}
& .mark{flex:none;margin-top:-1px;transform-origin:50% 0;transition:transform .4s cubic-bezier(.5,0,.75,0) .2s}
& .end p{position:relative;color:${c("soft")}}
& .pct{position:absolute;left:0;top:50%;translate:0 -50%;color:${c("ink")};font:800 40px/1 ${HEAD};letter-spacing:-.03em;font-variant-numeric:tabular-nums}
&[data-done] .mark{transform:scale(1.5)}`,
});
export const CALM_STARTS: readonly ScreenCode[] = [circle, count, outline, drop];
