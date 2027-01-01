// Written by tools/loading.ts from loading/screens.ts and shared/loaders.
import { cn } from "cn";
import type * as React from "react";

const CSS = `
.pd-loading{--p-background:var(--background,#FBF6EC);--p-foreground:var(--foreground,#15181E);--p-muted-foreground:var(--muted-foreground,#5B616B);--p-border:var(--border,#E6DCC9);--p-card:var(--card,#FFFFFF);--p-sidebar:var(--sidebar,#22426F);--p-sidebar-accent:var(--sidebar-accent,#2E5285);--p-primary:var(--primary,#D8141C);--p-primary-foreground:var(--primary-foreground,#FFFFFF);position:fixed;inset:0;z-index:100;overflow:hidden;background:var(--p-background);color:var(--p-foreground);font:500 14px/20px var(--font-sans,ui-sans-serif,system-ui,sans-serif);transition:opacity .28s ease-out .12s,visibility 0s .4s}
@media (prefers-color-scheme:dark){:root:not(.light) .pd-loading{--p-background:var(--background,#15181E);--p-foreground:var(--foreground,#F7F3EA);--p-muted-foreground:var(--muted-foreground,#B4BAC3);--p-border:var(--border,#343B47);--p-card:var(--card,#1F242D);--p-sidebar:var(--sidebar,#1A2638);--p-sidebar-accent:var(--sidebar-accent,#27374F);--p-primary:var(--primary,#FF5A55);--p-primary-foreground:var(--primary-foreground,#15181E)}}
.dark .pd-loading{--p-background:var(--background,#15181E);--p-foreground:var(--foreground,#F7F3EA);--p-muted-foreground:var(--muted-foreground,#B4BAC3);--p-border:var(--border,#343B47);--p-card:var(--card,#1F242D);--p-sidebar:var(--sidebar,#1A2638);--p-sidebar-accent:var(--sidebar-accent,#27374F);--p-primary:var(--primary,#FF5A55);--p-primary-foreground:var(--primary-foreground,#15181E)}
.pd-loading *{box-sizing:border-box;margin:0}
.pd-loading[data-done]{opacity:0;visibility:hidden;pointer-events:none}
.pd-loading[hidden]{display:none}
.pd-loading-in{animation:pd-loading-in .25s ease-out .15s backwards}
@keyframes pd-loading-in{from{opacity:0}}
@media (prefers-reduced-motion:reduce){.pd-loading-in{animation-duration:1ms}}
.pd-loading-bolts .pd-in{position:absolute;inset:0;overflow:hidden;font:400 16px/1.5 var(--font-sans,ui-sans-serif,system-ui,sans-serif);--l-value:calc(var(--p-value,0)/100);--l-ground:var(--p-background);--l-red:var(--p-primary);--l-red-low:color-mix(in oklab,var(--p-primary) 78%,black);--l-yellow:var(--pd-yellow,#f5c400);--l-steel:color-mix(in oklab,var(--p-muted-foreground) 48%,var(--p-background));--l-steel-low:color-mix(in oklab,var(--p-muted-foreground) 68%,var(--p-background));--l-steel-high:color-mix(in oklab,var(--p-muted-foreground) 34%,var(--p-background));--l-hole:color-mix(in oklab,var(--p-muted-foreground) 55%,black);--l-ink:var(--p-foreground);--l-soft:var(--p-muted-foreground)}
.pd-loading-bolts[data-done]{transition-delay:.32s,.6s}
.pd-loading-bolts .pd-in,.pd-loading-bolts .pd-in *{box-sizing:border-box;margin:0}
.pd-loading-bolts .pd-in{container-type:size;transition:opacity .22s ease-out .38s,visibility 0s .6s}
.pd-loading-bolts[data-done] .pd-in{--l-value:1!important;opacity:0;visibility:hidden;pointer-events:none}
.pd-loading-bolts .pd-in svg{display:block;overflow:visible}
.pd-loading-bolts .pd-in .pd-idle,.pd-loading-bolts .pd-in .pd-known{transition:opacity .25s,visibility .25s}
.pd-loading-bolts:not([data-value],[data-done]) .pd-in .pd-known,.pd-loading-bolts:is([data-value],[data-done]) .pd-in .pd-idle{opacity:0;visibility:hidden}
.pd-loading-bolts .pd-in .pd-num::before{counter-reset:n calc(var(--l-value)*100);content:counter(n)}
.pd-loading-bolts .pd-in{display:grid;place-content:center;justify-items:center;gap:min(5cqh,40px)}
.pd-loading-bolts .pd-in .pd-pic{position:relative;width:min(84cqw,64cqh,540px);transition:transform .4s cubic-bezier(.5,0,.75,0) .2s}
.pd-loading-bolts .pd-in .pd-disc{fill:var(--l-steel)}
.pd-loading-bolts .pd-in .pd-face{fill:var(--l-steel-high)}
.pd-loading-bolts .pd-in .pd-low{fill:var(--l-steel-low)}
.pd-loading-bolts .pd-in .pd-bore{fill:var(--l-ground)}
.pd-loading-bolts .pd-in .pd-nut{fill:var(--l-red)}
.pd-loading-bolts .pd-in .pd-hole{fill:var(--l-hole)}
.pd-loading-bolts .pd-in .pd-stud{fill:var(--l-red-low)}
.pd-loading-bolts .pd-in .pd-seal{fill:none;stroke:var(--l-yellow);stroke-width:3;stroke-linecap:round}
.pd-loading-bolts .pd-in .pd-seat:nth-of-type(2){--k:0}
.pd-loading-bolts .pd-in .pd-seat:nth-of-type(3){--k:1}
.pd-loading-bolts .pd-in .pd-seat:nth-of-type(4){--k:2}
.pd-loading-bolts .pd-in .pd-seat:nth-of-type(5){--k:3}
.pd-loading-bolts .pd-in .pd-seat:nth-of-type(6){--k:4}
.pd-loading-bolts .pd-in .pd-seat:nth-of-type(7){--k:5}
.pd-loading-bolts .pd-in .pd-seat:nth-of-type(8){--k:6}
.pd-loading-bolts .pd-in .pd-seat:nth-of-type(9){--k:7}
.pd-loading-bolts .pd-in .pd-on,.pd-loading-bolts .pd-in .pd-ripple{animation:pd-loading-bolts-on calc(5.4s/var(--l-speed,1)) linear calc(var(--k)*0.27s/var(--l-speed,1)) infinite backwards}
@keyframes pd-loading-bolts-on{0%{opacity:0;transform:rotate(0deg) scale(1.6);animation-timing-function:cubic-bezier(.3,.6,.4,1)}3%{opacity:1}11%,56%{opacity:1;transform:rotate(240deg) scale(1);animation-timing-function:cubic-bezier(.6,0,.8,.5)}63%{opacity:0;transform:rotate(480deg) scale(1.6)}to{opacity:0;transform:rotate(480deg) scale(1.6)}}
.pd-loading-bolts .pd-in .pd-ripple{fill:none;stroke:var(--l-red);stroke-width:2.4;opacity:0;animation-name:pd-loading-bolts-ripple}
@keyframes pd-loading-bolts-ripple{0%,9%{opacity:0;transform:scale(.8)}10%{opacity:.7;animation-timing-function:cubic-bezier(.2,.7,.4,1)}20%{opacity:0;transform:scale(1.75)}to{opacity:0;transform:scale(1.75)}}
@media (prefers-reduced-motion:reduce){.pd-loading-bolts .pd-in .pd-on{transform:rotate(240deg)}.pd-loading-bolts .pd-in .pd-seat:nth-of-type(n+7) .pd-on{opacity:0}}
.pd-loading-bolts .pd-in .pd-at{--p:clamp(0,var(--l-value)*8 - var(--k),1);opacity:clamp(0,var(--p)*4,1);transform:rotate(calc(240deg*var(--p))) scale(calc(1.5 - .5*var(--p)));transition:transform .35s cubic-bezier(.22,1,.36,1),opacity .2s}
.pd-loading-bolts .pd-in .pd-words{text-align:center}
.pd-loading-bolts .pd-in .pd-name{font:800 24px/1.2 var(--font-heading,var(--font-sans,ui-sans-serif,system-ui,sans-serif));letter-spacing:-.01em;}
.pd-loading-bolts .pd-in .pd-text{position:relative;margin-top:6px;color:var(--l-soft)}
.pd-loading-bolts .pd-in .pd-pct{position:absolute;left:0;right:0;top:100%;padding-top:8px;color:var(--l-ink);font:800 28px/1 var(--font-heading,var(--font-sans,ui-sans-serif,system-ui,sans-serif));letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.pd-loading-bolts[data-done] .pd-in .pd-pic{transform:scale(1.12)}
@media (prefers-reduced-motion:reduce){.pd-loading-bolts .pd-in *{animation:none!important;transition:none!important}}
.pd-loading-bolts .pd-in .pd-logo{display:grid;place-items:center;position:absolute;inset:39%}
.pd-loading-bolts .pd-in .pd-logo>*{height:100%;width:auto;max-width:100%;min-height:0}
.pd-loading-bolts .pd-in .pd-name:empty{display:none}
`;
/**
 * A flange whose eight nuts are run on crosswise, one after another.
 * Drawn by a server, it is there before any script has loaded: `loadingDone()` from lib/loading.ts takes it away.
 */
export function LoadingBolts({
  logo,
  name,
  label = "Getting things ready",
  value,
  done,
  className,
  style,
}: {
  /** Your logo. It takes the height of its place. */
  logo?: React.ReactNode;
  /** What the app is called. */
  name?: string;
  /** What is being done. A screen reader says it. */
  label?: string;
  /** How far it is, 0 to 100. Leave it out while nobody knows. */
  value?: number;
  /** The app is ready: the screen fades into it and lets clicks through. */
  done?: boolean;
  className?: string;
  /** For a part of the page: `{ position: "absolute" }` in a parent that is relative. */
  style?: React.CSSProperties;
}) {
  return (
    <div
      id="pd-loading"
      className={cn("pd-loading pd-loading-bolts", className)}
      role={done ? undefined : "status"}
      aria-hidden={done || undefined}
      data-done={done ? "" : undefined}
      data-value={value}
      style={{ "--p-value": value === undefined ? undefined : Math.round(value), ...style } as React.CSSProperties}
      suppressHydrationWarning
    >
      <style href="pd-loading-bolts" precedence="paradise">
        {CSS}
      </style>
      <div className="pd-in pd-loading-in">
      <div className="pd-pic">
      <svg viewBox="-100 -100 200 200" aria-hidden="true">
      <circle r="96" cy="3" className="pd-low"/>
      <circle r="96" className="pd-disc"/>
      <circle r="53" cy="3" className="pd-low"/>
      <circle r="53" className="pd-face"/>
      <circle r="37" className="pd-low"/>
      <circle r="36" cy="2" className="pd-bore"/>
      <g className="pd-seat" transform="translate(28.13 -67.91) rotate(-307.5)">
      <circle r="17.6" className="pd-low"/>
      <circle r="9" className="pd-hole"/>
      <g className="pd-idle">
      <circle r="17.6" className="pd-ripple"/>
      <g className="pd-on">
      <path className="pd-nut" d="M14.71-1.2L14.71-1.2A2.4 2.4 0 0 1 14.71 1.2L8.39 12.14A2.4 2.4 0 0 1 6.31 13.34L-6.31 13.34A2.4 2.4 0 0 1-8.39 12.14L-14.71 1.2A2.4 2.4 0 0 1-14.71-1.2L-8.39-12.14A2.4 2.4 0 0 1-6.31-13.34L6.31-13.34A2.4 2.4 0 0 1 8.39-12.14Z"/>
      <circle r="7" className="pd-stud"/>
      <path className="pd-seal" d="M2.4 0H13"/>
      </g>
      </g>
      <g className="pd-known">
      <g className="pd-at">
      <path className="pd-nut" d="M14.71-1.2L14.71-1.2A2.4 2.4 0 0 1 14.71 1.2L8.39 12.14A2.4 2.4 0 0 1 6.31 13.34L-6.31 13.34A2.4 2.4 0 0 1-8.39 12.14L-14.71 1.2A2.4 2.4 0 0 1-14.71-1.2L-8.39-12.14A2.4 2.4 0 0 1-6.31-13.34L6.31-13.34A2.4 2.4 0 0 1 8.39-12.14Z"/>
      <circle r="7" className="pd-stud"/>
      <path className="pd-seal" d="M2.4 0H13"/>
      </g>
      </g>
      </g>
      <g className="pd-seat" transform="translate(-28.13 67.91) rotate(-127.5)">
      <circle r="17.6" className="pd-low"/>
      <circle r="9" className="pd-hole"/>
      <g className="pd-idle">
      <circle r="17.6" className="pd-ripple"/>
      <g className="pd-on">
      <path className="pd-nut" d="M14.71-1.2L14.71-1.2A2.4 2.4 0 0 1 14.71 1.2L8.39 12.14A2.4 2.4 0 0 1 6.31 13.34L-6.31 13.34A2.4 2.4 0 0 1-8.39 12.14L-14.71 1.2A2.4 2.4 0 0 1-14.71-1.2L-8.39-12.14A2.4 2.4 0 0 1-6.31-13.34L6.31-13.34A2.4 2.4 0 0 1 8.39-12.14Z"/>
      <circle r="7" className="pd-stud"/>
      <path className="pd-seal" d="M2.4 0H13"/>
      </g>
      </g>
      <g className="pd-known">
      <g className="pd-at">
      <path className="pd-nut" d="M14.71-1.2L14.71-1.2A2.4 2.4 0 0 1 14.71 1.2L8.39 12.14A2.4 2.4 0 0 1 6.31 13.34L-6.31 13.34A2.4 2.4 0 0 1-8.39 12.14L-14.71 1.2A2.4 2.4 0 0 1-14.71-1.2L-8.39-12.14A2.4 2.4 0 0 1-6.31-13.34L6.31-13.34A2.4 2.4 0 0 1 8.39-12.14Z"/>
      <circle r="7" className="pd-stud"/>
      <path className="pd-seal" d="M2.4 0H13"/>
      </g>
      </g>
      </g>
      <g className="pd-seat" transform="translate(67.91 28.13) rotate(-217.5)">
      <circle r="17.6" className="pd-low"/>
      <circle r="9" className="pd-hole"/>
      <g className="pd-idle">
      <circle r="17.6" className="pd-ripple"/>
      <g className="pd-on">
      <path className="pd-nut" d="M14.71-1.2L14.71-1.2A2.4 2.4 0 0 1 14.71 1.2L8.39 12.14A2.4 2.4 0 0 1 6.31 13.34L-6.31 13.34A2.4 2.4 0 0 1-8.39 12.14L-14.71 1.2A2.4 2.4 0 0 1-14.71-1.2L-8.39-12.14A2.4 2.4 0 0 1-6.31-13.34L6.31-13.34A2.4 2.4 0 0 1 8.39-12.14Z"/>
      <circle r="7" className="pd-stud"/>
      <path className="pd-seal" d="M2.4 0H13"/>
      </g>
      </g>
      <g className="pd-known">
      <g className="pd-at">
      <path className="pd-nut" d="M14.71-1.2L14.71-1.2A2.4 2.4 0 0 1 14.71 1.2L8.39 12.14A2.4 2.4 0 0 1 6.31 13.34L-6.31 13.34A2.4 2.4 0 0 1-8.39 12.14L-14.71 1.2A2.4 2.4 0 0 1-14.71-1.2L-8.39-12.14A2.4 2.4 0 0 1-6.31-13.34L6.31-13.34A2.4 2.4 0 0 1 8.39-12.14Z"/>
      <circle r="7" className="pd-stud"/>
      <path className="pd-seal" d="M2.4 0H13"/>
      </g>
      </g>
      </g>
      <g className="pd-seat" transform="translate(-67.91 -28.13) rotate(-37.5)">
      <circle r="17.6" className="pd-low"/>
      <circle r="9" className="pd-hole"/>
      <g className="pd-idle">
      <circle r="17.6" className="pd-ripple"/>
      <g className="pd-on">
      <path className="pd-nut" d="M14.71-1.2L14.71-1.2A2.4 2.4 0 0 1 14.71 1.2L8.39 12.14A2.4 2.4 0 0 1 6.31 13.34L-6.31 13.34A2.4 2.4 0 0 1-8.39 12.14L-14.71 1.2A2.4 2.4 0 0 1-14.71-1.2L-8.39-12.14A2.4 2.4 0 0 1-6.31-13.34L6.31-13.34A2.4 2.4 0 0 1 8.39-12.14Z"/>
      <circle r="7" className="pd-stud"/>
      <path className="pd-seal" d="M2.4 0H13"/>
      </g>
      </g>
      <g className="pd-known">
      <g className="pd-at">
      <path className="pd-nut" d="M14.71-1.2L14.71-1.2A2.4 2.4 0 0 1 14.71 1.2L8.39 12.14A2.4 2.4 0 0 1 6.31 13.34L-6.31 13.34A2.4 2.4 0 0 1-8.39 12.14L-14.71 1.2A2.4 2.4 0 0 1-14.71-1.2L-8.39-12.14A2.4 2.4 0 0 1-6.31-13.34L6.31-13.34A2.4 2.4 0 0 1 8.39-12.14Z"/>
      <circle r="7" className="pd-stud"/>
      <path className="pd-seal" d="M2.4 0H13"/>
      </g>
      </g>
      </g>
      <g className="pd-seat" transform="translate(67.91 -28.13) rotate(-262.5)">
      <circle r="17.6" className="pd-low"/>
      <circle r="9" className="pd-hole"/>
      <g className="pd-idle">
      <circle r="17.6" className="pd-ripple"/>
      <g className="pd-on">
      <path className="pd-nut" d="M14.71-1.2L14.71-1.2A2.4 2.4 0 0 1 14.71 1.2L8.39 12.14A2.4 2.4 0 0 1 6.31 13.34L-6.31 13.34A2.4 2.4 0 0 1-8.39 12.14L-14.71 1.2A2.4 2.4 0 0 1-14.71-1.2L-8.39-12.14A2.4 2.4 0 0 1-6.31-13.34L6.31-13.34A2.4 2.4 0 0 1 8.39-12.14Z"/>
      <circle r="7" className="pd-stud"/>
      <path className="pd-seal" d="M2.4 0H13"/>
      </g>
      </g>
      <g className="pd-known">
      <g className="pd-at">
      <path className="pd-nut" d="M14.71-1.2L14.71-1.2A2.4 2.4 0 0 1 14.71 1.2L8.39 12.14A2.4 2.4 0 0 1 6.31 13.34L-6.31 13.34A2.4 2.4 0 0 1-8.39 12.14L-14.71 1.2A2.4 2.4 0 0 1-14.71-1.2L-8.39-12.14A2.4 2.4 0 0 1-6.31-13.34L6.31-13.34A2.4 2.4 0 0 1 8.39-12.14Z"/>
      <circle r="7" className="pd-stud"/>
      <path className="pd-seal" d="M2.4 0H13"/>
      </g>
      </g>
      </g>
      <g className="pd-seat" transform="translate(-67.91 28.13) rotate(-82.5)">
      <circle r="17.6" className="pd-low"/>
      <circle r="9" className="pd-hole"/>
      <g className="pd-idle">
      <circle r="17.6" className="pd-ripple"/>
      <g className="pd-on">
      <path className="pd-nut" d="M14.71-1.2L14.71-1.2A2.4 2.4 0 0 1 14.71 1.2L8.39 12.14A2.4 2.4 0 0 1 6.31 13.34L-6.31 13.34A2.4 2.4 0 0 1-8.39 12.14L-14.71 1.2A2.4 2.4 0 0 1-14.71-1.2L-8.39-12.14A2.4 2.4 0 0 1-6.31-13.34L6.31-13.34A2.4 2.4 0 0 1 8.39-12.14Z"/>
      <circle r="7" className="pd-stud"/>
      <path className="pd-seal" d="M2.4 0H13"/>
      </g>
      </g>
      <g className="pd-known">
      <g className="pd-at">
      <path className="pd-nut" d="M14.71-1.2L14.71-1.2A2.4 2.4 0 0 1 14.71 1.2L8.39 12.14A2.4 2.4 0 0 1 6.31 13.34L-6.31 13.34A2.4 2.4 0 0 1-8.39 12.14L-14.71 1.2A2.4 2.4 0 0 1-14.71-1.2L-8.39-12.14A2.4 2.4 0 0 1-6.31-13.34L6.31-13.34A2.4 2.4 0 0 1 8.39-12.14Z"/>
      <circle r="7" className="pd-stud"/>
      <path className="pd-seal" d="M2.4 0H13"/>
      </g>
      </g>
      </g>
      <g className="pd-seat" transform="translate(28.13 67.91) rotate(-172.5)">
      <circle r="17.6" className="pd-low"/>
      <circle r="9" className="pd-hole"/>
      <g className="pd-idle">
      <circle r="17.6" className="pd-ripple"/>
      <g className="pd-on">
      <path className="pd-nut" d="M14.71-1.2L14.71-1.2A2.4 2.4 0 0 1 14.71 1.2L8.39 12.14A2.4 2.4 0 0 1 6.31 13.34L-6.31 13.34A2.4 2.4 0 0 1-8.39 12.14L-14.71 1.2A2.4 2.4 0 0 1-14.71-1.2L-8.39-12.14A2.4 2.4 0 0 1-6.31-13.34L6.31-13.34A2.4 2.4 0 0 1 8.39-12.14Z"/>
      <circle r="7" className="pd-stud"/>
      <path className="pd-seal" d="M2.4 0H13"/>
      </g>
      </g>
      <g className="pd-known">
      <g className="pd-at">
      <path className="pd-nut" d="M14.71-1.2L14.71-1.2A2.4 2.4 0 0 1 14.71 1.2L8.39 12.14A2.4 2.4 0 0 1 6.31 13.34L-6.31 13.34A2.4 2.4 0 0 1-8.39 12.14L-14.71 1.2A2.4 2.4 0 0 1-14.71-1.2L-8.39-12.14A2.4 2.4 0 0 1-6.31-13.34L6.31-13.34A2.4 2.4 0 0 1 8.39-12.14Z"/>
      <circle r="7" className="pd-stud"/>
      <path className="pd-seal" d="M2.4 0H13"/>
      </g>
      </g>
      </g>
      <g className="pd-seat" transform="translate(-28.13 -67.91) rotate(7.5)">
      <circle r="17.6" className="pd-low"/>
      <circle r="9" className="pd-hole"/>
      <g className="pd-idle">
      <circle r="17.6" className="pd-ripple"/>
      <g className="pd-on">
      <path className="pd-nut" d="M14.71-1.2L14.71-1.2A2.4 2.4 0 0 1 14.71 1.2L8.39 12.14A2.4 2.4 0 0 1 6.31 13.34L-6.31 13.34A2.4 2.4 0 0 1-8.39 12.14L-14.71 1.2A2.4 2.4 0 0 1-14.71-1.2L-8.39-12.14A2.4 2.4 0 0 1-6.31-13.34L6.31-13.34A2.4 2.4 0 0 1 8.39-12.14Z"/>
      <circle r="7" className="pd-stud"/>
      <path className="pd-seal" d="M2.4 0H13"/>
      </g>
      </g>
      <g className="pd-known">
      <g className="pd-at">
      <path className="pd-nut" d="M14.71-1.2L14.71-1.2A2.4 2.4 0 0 1 14.71 1.2L8.39 12.14A2.4 2.4 0 0 1 6.31 13.34L-6.31 13.34A2.4 2.4 0 0 1-8.39 12.14L-14.71 1.2A2.4 2.4 0 0 1-14.71-1.2L-8.39-12.14A2.4 2.4 0 0 1-6.31-13.34L6.31-13.34A2.4 2.4 0 0 1 8.39-12.14Z"/>
      <circle r="7" className="pd-stud"/>
      <path className="pd-seal" d="M2.4 0H13"/>
      </g>
      </g>
      </g>
      </svg>
      <div className="pd-logo">{logo}</div>
      </div>
      <div className="pd-words">
      <p className="pd-name">{name}</p>
      <p className="pd-text">
      <span className="pd-says">{label}</span>
      <b className="pd-known pd-pct" aria-hidden="true">
      <span className="pd-num" />%</b>
      </p>
      </div>
      </div>
    </div>
  );
}
