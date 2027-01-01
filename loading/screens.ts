import { styleColours, accentColours } from "../themes/colours.ts";
/**
 * The loading screens, once. tools/loading.ts writes two forms of each: HTML that stands in the page before any script has
 * loaded, and a React component. Both have the same id and classes, so either can be taken over by lib/loading.ts.
 *
 * In `body`: %LOGO% and %NAME% are the places for the person's own mark and name, %LABEL% the line that says what is happening.
 */
export type LoadingScreen = {
  id: string;
  title: string;
  about: string;
  /** Shows how far it is. */
  value: boolean;
  /** Has a place for a logo and a name. */
  logo: boolean;
  css: string;
  body: string;
};
const NAMES = [
  "background",
  "foreground",
  "muted-foreground",
  "border",
  "card",
  "sidebar",
  "sidebar-accent",
];
const colours = (mode: "light" | "dark") => {
  const all = { ...styleColours("lobby", mode), ...accentColours("red", mode) };
  return [...NAMES, "primary", "primary-foreground"]
    .map((n) => `--p-${n}:var(--${n},${all[n]})`)
    .join(";");
};
/**
 * What all of them do. The colours are those of the app; until its CSS is there, those of the first style, dark when
 * the device is, unless `<html>` already says `light`. Nothing shows in the
 * first 150 ms, so a page that opens at once does not flash. `data-done` fades it away and lets clicks through.
 */
export const BASE = `.pd-loading{${colours("light")};position:fixed;inset:0;z-index:100;overflow:hidden;background:var(--p-background);color:var(--p-foreground);font:500 14px/20px var(--font-sans,ui-sans-serif,system-ui,sans-serif);transition:opacity .28s ease-out .12s,visibility 0s .4s}
@media (prefers-color-scheme:dark){:root:not(.light) .pd-loading{${colours("dark")}}}
.dark .pd-loading{${colours("dark")}}
.pd-loading *{box-sizing:border-box;margin:0}
.pd-loading[data-done]{opacity:0;visibility:hidden;pointer-events:none}
.pd-loading[hidden]{display:none}
.pd-loading-in{animation:pd-loading-in .25s ease-out .15s backwards}
@keyframes pd-loading-in{from{opacity:0}}
@media (prefers-reduced-motion:reduce){.pd-loading-in{animation-duration:1ms}}`;
const EASE = "cubic-bezier(.22,1,.36,1)";

const bar: LoadingScreen = {
  id: "loading-bar",
  title: "Loading bar",
  about: "Your logo and name over one bar that runs, or fills up to a value.",
  value: true,
  logo: true,
  css: `.pd-loading-bar{display:grid;place-items:center;padding:24px}
.pd-loading-bar .pd-in{width:min(300px,100%);transition:opacity .14s ease-out .22s}
.pd-loading-bar[data-done]{transition-delay:.3s,.58s}
.pd-loading-bar[data-done] .pd-in{opacity:0}
.pd-loading-bar .pd-logo{display:flex;height:56px;align-items:center}
.pd-loading-bar .pd-logo>*{height:100%;width:auto;max-width:100%}
.pd-loading-bar .pd-name{margin-top:20px;font:800 28px/34px var(--font-heading,var(--font-sans,ui-sans-serif,system-ui,sans-serif));letter-spacing:-.02em}
.pd-loading-bar :is(.pd-logo,.pd-name):empty{display:none}
.pd-loading-bar .pd-rail{position:relative;height:6px;margin-top:22px;overflow:hidden;border-radius:var(--r-bar,999px);background:color-mix(in oklab,var(--p-foreground) 13%,transparent)}
.pd-loading-bar .pd-rail i{position:absolute;inset:0;border-radius:inherit;background:var(--p-primary)}
.pd-loading-bar .pd-run{width:45%;animation:pd-loading-bar-run 1.5s cubic-bezier(.45,.1,.4,.95) infinite}
@keyframes pd-loading-bar-run{from{transform:translateX(-101%)}to{transform:translateX(223%)}}
.pd-loading-bar .pd-to{transform:translateX(calc(-100% + 1%*var(--p-value,0)));transition:transform .45s ${EASE}}
.pd-loading-bar .pd-words{display:flex;justify-content:space-between;gap:16px;min-height:20px;margin-top:12px;color:var(--p-muted-foreground)}
.pd-loading-bar .pd-num{font-variant-numeric:tabular-nums;color:var(--p-foreground);font-weight:600}
.pd-loading-bar .pd-num::after{counter-reset:n var(--p-value,0);content:counter(n) "%"}
.pd-loading-bar:not([data-value]) :is(.pd-to,.pd-num),.pd-loading-bar[data-value] .pd-run{display:none}
@media (prefers-reduced-motion:reduce){.pd-loading-bar .pd-run{width:100%;animation:pd-loading-bar-calm 3s ease-in-out infinite}.pd-loading-bar .pd-to{transition:none}}
@keyframes pd-loading-bar-calm{0%,to{opacity:.35}50%{opacity:.8}}`,
  body: `<div class="pd-in pd-loading-in"><div class="pd-logo">%LOGO%</div><p class="pd-name">%NAME%</p><div class="pd-rail" aria-hidden="true"><i class="pd-run"></i><i class="pd-to"></i></div><p class="pd-words"><span class="pd-says">%LABEL%</span><span class="pd-num" aria-hidden="true"></span></p></div>`,
};
const line = (w: string, more = "") => `<b style="width:${w}${more}"></b>`;
const ROWS = [
  ["46%", "62%"],
  ["58%", "48%"],
  ["38%", "70%"],
  ["52%", "56%"],
  ["44%", "40%"],
  ["60%", "64%"],
  ["36%", "52%"],
] as const;
const app: LoadingScreen = {
  id: "loading-app",
  title: "Loading app",
  about:
    "The frame of the app in grey, in the sizes of the sidebar and the top bar. When the app is ready it fades into it, and nothing moves.",
  value: false,
  logo: false,
  // Widths and heights are those of components/app-shell.tsx: ui/sidebar.tsx, ui/top-bar.tsx and a ui/table.tsx in a card.
  css: `.pd-loading-app{--h:var(--h-md,40px);--tone:color-mix(in oklab,var(--p-foreground) 11%,transparent)}
.pd-loading-app .pd-in{display:flex;height:100%}
.pd-loading-app b{display:block;height:12px;border-radius:var(--r-item,8px);background:var(--tone)}
.pd-loading-app .pd-side{--tone:color-mix(in oklab,var(--sidebar-foreground,#E6ECF5) 20%,transparent);display:none;flex:none;width:240px;padding:12px;border-right:1px solid var(--sidebar-border,transparent);background:var(--p-sidebar)}
.pd-loading-app .pd-head{display:flex;align-items:center;gap:10px;height:var(--h);padding:0 6px;margin-bottom:24px}
.pd-loading-app .pd-head b:first-child{width:32px;height:32px}
.pd-loading-app .pd-item{display:flex;align-items:center;gap:10px;height:var(--h-item,36px);margin-top:2px;padding:0 10px;border-radius:min(var(--r-control,12px),12px)}
.pd-loading-app .pd-item b:first-child{width:20px;height:20px;border-radius:5px}
.pd-loading-app .pd-item:nth-child(3){background:var(--p-sidebar-accent)}
.pd-loading-app .pd-main{flex:1;min-width:0}
.pd-loading-app .pd-top{display:flex;align-items:center;gap:12px;height:calc(var(--h) + 20px);padding:0 16px;border-bottom:1px solid var(--p-border)}
.pd-loading-app .pd-top b{height:28px}
.pd-loading-app .pd-page{display:grid;gap:var(--gap-box,20px);max-width:1280px;margin:0 auto;padding:24px 16px}
.pd-loading-app .pd-title{display:grid;align-content:space-between;height:calc(clamp(1.4rem,1.1rem + 1.2vw,1.85rem)*1.25 + 23px);padding:2px 0 4px}
.pd-loading-app .pd-title b:first-child{height:26px}
.pd-loading-app .pd-list{overflow:hidden;border:var(--bw-box,1px) solid var(--p-border);border-radius:var(--r-box,20px);background:var(--p-card);box-shadow:var(--sh-box,none)}
.pd-loading-app .pd-row{display:grid;grid-template-columns:1fr 1.4fr;align-items:center;gap:24px;height:var(--h-row,48px);padding:0 16px}
.pd-loading-app .pd-row:first-child{height:calc(var(--h-row,48px)*.88);background:color-mix(in oklab,var(--p-foreground) 4%,transparent)}
.pd-loading-app .pd-row+.pd-row{border-top:1px solid var(--p-border)}
@media (min-width:640px){.pd-loading-app .pd-top{padding:0 24px}.pd-loading-app .pd-page{padding:24px}.pd-loading-app .pd-row{grid-template-columns:1fr 1.6fr 90px 70px}}
@media (max-width:639.9px){.pd-loading-app .pd-row b:nth-child(n+3){display:none}}
@media (min-width:768px){.pd-loading-app .pd-side{display:block}}
.pd-loading-app .pd-breath{animation:pd-loading-app-breath 1.9s ease-in-out infinite}
@keyframes pd-loading-app-breath{50%{opacity:.5}}
@media (prefers-reduced-motion:reduce){.pd-loading-app .pd-breath{animation-duration:4s}}
.pd-loading-app .pd-says{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}`,
  body: `<p class="pd-says">%LABEL%</p><div class="pd-in pd-loading-in" aria-hidden="true"><div class="pd-side"><div class="pd-head pd-breath">${line("32px")}${line("112px")}</div>${["84px", "64px", "104px", "72px", "92px"].map((w) => `<div class="pd-item">${line("20px", ";flex:none")}${line(w)}</div>`).join("")}</div><div class="pd-main"><div class="pd-top pd-breath">${line("28px")}${line("140px")}${line("28px", ";margin-left:auto")}</div><div class="pd-page"><div class="pd-title pd-breath">${line("min(220px,60%)")}${line("min(320px,80%)")}</div><div class="pd-list">${ROWS.map(([a, b]) => `<div class="pd-row"><b class="pd-breath" style="width:${a}"></b><b class="pd-breath" style="width:${b}"></b><b class="pd-breath"></b><b class="pd-breath"></b></div>`).join("")}</div></div></div></div>`,
};
export const LOADING: readonly LoadingScreen[] = [bar, app];
