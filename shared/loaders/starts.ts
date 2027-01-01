/**
 * The plain start screen, and what the screens drawn after it share: their colours, a
 * frame that measures itself, so a screen also fits a part of a page, and how it takes a value and leaves.
 */
import { MARK_PATH } from "../mark";
import type { ScreenCode } from "./screens";

/** Colours of the screens in light and dark. `red` is for lines and shapes that have to stand out in the dark too. */
const COLOURS = {
  ground: ["#fff1ee", "#281614"],
  rail: ["#f4d9d5", "#4f3734"],
  "rail-soft": ["#fce3e0", "#392422"],
  accent: ["#e40a1a", "#9b1f1d"],
  red: ["#e40a1a", "#ed1c24"],
  "red-low": ["#b80815", "#b3141b"],
  // What fills half a screen: deeper in the dark, where so much of it would glare.
  fluid: ["#e40a1a", "#bf121b"],
  "fluid-low": ["#b80815", "#8f0c13"],
  "fluid-soft": ["#f27a80", "#6e1c1c"],
  yellow: ["#f5c400", "#f5c400"],
  "yellow-low": ["#d29f00", "#c79600"],
  teal: ["#1fa3a0", "#1fa3a0"],
  steel: ["#cdbbb7", "#7a6561"],
  "steel-low": ["#ae9893", "#5d4a47"],
  "steel-high": ["#ddcdc9", "#8b7571"],
  hole: ["#5f4d4a", "#2b1a18"],
  ink: ["#261c1b", "#ebe4e3"],
  soft: ["#5c4e4c", "#d3cac9"],
} as const satisfies Record<string, readonly [string, string]>;
type Colour = keyof typeof COLOURS;
export const c = (t: Colour) => `var(--pm-${t})`;
export const time = (s: number) => `calc(${s}s/var(--pm-speed,1))`;
const TEXT = `"Plus Jakarta Sans","Plus Jakarta Sans Variable",system-ui,sans-serif`;
export const HEAD = `Archivo,"Archivo Variable",${TEXT}`;
const HIDDEN = `& .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}`;
/** The colours a style uses, set for light, for dark and for the device's own choice. */
function theme(css: string) {
  const used = (Object.keys(COLOURS) as Colour[]).filter((t) => css.includes(c(t)));
  const set = (i: 0 | 1) => used.map((t) => `--pm-${t}:${COLOURS[t][i]}`).join(";");
  return `&{${set(0)};color-scheme:light}
&[data-theme=dark]{${set(1)};color-scheme:dark}
@media (prefers-color-scheme:dark){&:not([data-theme=light]){${set(1)};color-scheme:dark}}`;
}
/** All the styles of a screen, with `&` as its own class: the page it covers, and stillness for who asked for it. */
const finish = (id: string, css: string) => {
  const whole = `&{position:fixed;inset:0;z-index:9999;overflow:hidden;background:${c("ground")};color:${c("ink")};font:400 16px/1.5 ${TEXT};-webkit-font-smoothing:antialiased}
&,& *{box-sizing:border-box;margin:0}
${css}
@media (prefers-reduced-motion:reduce){& *{animation:none!important;transition:none!important}}`;
  return `${theme(whole)}\n${whole}`.replace(/&/g, `.pm-${id}`);
};

export const mark = (size: number, cls = "mark") =>
  `<svg${cls && ` class="${cls}"`} viewBox="0 0 652 582" width="${size}" aria-hidden="true"><path fill="${c("red")}" fill-rule="evenodd" d="${MARK_PATH}"/></svg>`;
export type Drawn = Omit<ScreenCode, "css"> & { styles: string };
/**
 * A screen in the look of the two starts. What stands in `.idle` is there while nobody knows how long it takes, what
 * stands in `.known` from the first value on. Ready counts as a value of 1: everything runs to its end, then it goes.
 */
export const start = ({ styles, ...s }: Drawn): ScreenCode => ({
  ...s,
  css: finish(
    s.id,
    `&{--pm-value:0;container-type:size;transition:opacity .22s ease-out .38s,visibility 0s .6s}
&[data-done]{--pm-value:1!important;opacity:0;visibility:hidden;pointer-events:none}
& svg{display:block;overflow:visible}
& .idle,& .known{transition:opacity .25s,visibility .25s}
&:not([data-value],[data-done]) .known,&:is([data-value],[data-done]) .idle{opacity:0;visibility:hidden}
& .num::before{counter-reset:pm calc(var(--pm-value)*100);content:counter(pm)}
${styles}${s.body.includes('class="sr"') ? `\n${HIDDEN}` : ""}`,
  ),
});

// ------------------------------------------------------------------------------------------------ The plain one
const middle = (rail: Colour, ease: string) => `&{display:grid;place-items:center}
& .mid{position:relative;display:flex;flex-direction:column;align-items:center;gap:20px}
& .mark{display:block}
& .bar{width:112px;height:6px;overflow:hidden;border-radius:99px;background:${c(rail)}}
& .bar i{display:block;width:40%;height:100%;border-radius:99px;background:${c("accent")};transform:translateX(75%);animation:pm-flow ${time(1.4)} ${ease} infinite}
@keyframes pm-flow{from{transform:translateX(-100%)}to{transform:translateX(250%)}}
&:is([data-value],[data-done]) .bar i{width:100%;animation:none;transform:translateX(calc(-100% + 100%*var(--pm-value)));transition:transform .4s cubic-bezier(.22,1,.36,1)}
&[data-done]{--pm-value:1!important;opacity:0;visibility:hidden;pointer-events:none}`;
const HOUSE = `<svg class="mark" viewBox="0 0 512 512" width="44" height="44" aria-hidden="true"><path transform="translate(75 95) scale(.5537)" fill="${c("accent")}" fill-rule="evenodd" d="${MARK_PATH}"/></svg>`;
export const SPACE_START: ScreenCode = {
  id: "space-start",
  name: "Space start",
  about: "The start: the mark over a short bar. Ready, the mark comes towards you and dissolves",
  seconds: 1.4,
  css: finish(
    "space-start",
    `${middle("rail", "cubic-bezier(.45,0,.55,1)")}
& .mid{animation:pm-in .2s ease-out .12s backwards}
@keyframes pm-in{from{opacity:0}}
&{transition:opacity .34s ease-in-out,visibility 0s .34s}
& .mid{transition:transform .3s cubic-bezier(.4,0,.8,.5),opacity .3s cubic-bezier(.4,0,.8,.5)}
&[data-done] .mid{opacity:0;transform:scale(2.4)}
${HIDDEN}`,
  ),
  body: `<div class="mid">${HOUSE}<span class="sr">Paradise Perkasa, %LABEL%</span><div class="bar" aria-hidden="true"><i></i></div></div>`,
};
