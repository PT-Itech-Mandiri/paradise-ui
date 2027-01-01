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
.pd-loading-fill .pd-in{position:absolute;inset:0;overflow:hidden;font:400 16px/1.5 var(--font-sans,ui-sans-serif,system-ui,sans-serif);--l-value:calc(var(--p-value,0)/100);--l-fluid:var(--p-primary);--l-fluid-low:color-mix(in oklab,var(--p-primary) 78%,black);--l-fluid-soft:color-mix(in oklab,var(--p-primary) 55%,var(--p-background));--l-yellow:var(--pd-yellow,#f5c400);--l-yellow-low:color-mix(in oklab,var(--pd-yellow,#f5c400) 82%,black);--l-steel:color-mix(in oklab,var(--p-muted-foreground) 48%,var(--p-background));--l-steel-low:color-mix(in oklab,var(--p-muted-foreground) 68%,var(--p-background));--l-steel-high:color-mix(in oklab,var(--p-muted-foreground) 34%,var(--p-background));--l-hole:color-mix(in oklab,var(--p-muted-foreground) 55%,black);--l-soft:var(--p-muted-foreground)}
.pd-loading-fill[data-done]{transition-delay:.32s,.6s}
.pd-loading-fill .pd-in,.pd-loading-fill .pd-in *{box-sizing:border-box;margin:0}
.pd-loading-fill .pd-in{container-type:size;transition:opacity .22s ease-out .38s,visibility 0s .6s}
.pd-loading-fill[data-done] .pd-in{--l-value:1!important;opacity:0;visibility:hidden;pointer-events:none}
.pd-loading-fill .pd-in svg{display:block;overflow:visible}
.pd-loading-fill .pd-in .pd-idle,.pd-loading-fill .pd-in .pd-known{transition:opacity .25s,visibility .25s}
.pd-loading-fill:not([data-value],[data-done]) .pd-in .pd-known,.pd-loading-fill:is([data-value],[data-done]) .pd-in .pd-idle{opacity:0;visibility:hidden}
.pd-loading-fill .pd-in .pd-num::before{counter-reset:n calc(var(--l-value)*100);content:counter(n)}
.pd-loading-fill .pd-in{--d:min(56cqw,46cqh,400px);--x:70cqw;--y:32cqh;--side:clamp(24px,7cqw,96px)}
@container (max-aspect-ratio:1/1){.pd-loading-fill .pd-in>*{--x:76cqw;--y:38cqh}}
.pd-loading-fill .pd-in .pd-words{position:absolute;left:var(--side);top:clamp(32px,17cqh,140px);width:min(78cqw,520px)}
.pd-loading-fill .pd-in .pd-name{color:var(--l-soft);font-weight:600;letter-spacing:-.02em}
.pd-loading-fill .pd-in .pd-text{margin-top:8px;font:800 clamp(34px,8.6cqmin,68px)/1.02 var(--font-heading,var(--font-sans,ui-sans-serif,system-ui,sans-serif));letter-spacing:-.02em;text-wrap:balance}
@container (max-aspect-ratio:1/1){.pd-loading-fill .pd-in .pd-words{top:28px;width:calc(var(--x) - var(--d)*.12 - var(--side) - 8px)}}
.pd-loading-fill .pd-in .pd-valve{position:absolute;left:calc(var(--x) - var(--d)/2);top:calc(var(--y) - var(--d)/2);width:var(--d);height:var(--d)}
.pd-loading-fill .pd-in .pd-red{fill:var(--l-fluid)}
.pd-loading-fill .pd-in .pd-fall{fill:none;stroke:var(--l-fluid-low);stroke-width:3.4;stroke-linecap:round;stroke-dasharray:22 38;animation:pd-loading-fill-fall calc(0.56s/var(--l-speed,1)) linear infinite}
@keyframes pd-loading-fill-fall{from{stroke-dashoffset:60}to{stroke-dashoffset:0}}
.pd-loading-fill .pd-in .pd-steel{fill:var(--l-steel)}
.pd-loading-fill .pd-in .pd-low{fill:var(--l-steel-low)}
.pd-loading-fill .pd-in .pd-high{fill:var(--l-steel-high)}
.pd-loading-fill .pd-in .pd-yellow{fill:var(--l-yellow)}
.pd-loading-fill .pd-in .pd-yellow-low{fill:var(--l-yellow-low)}
.pd-loading-fill .pd-in .pd-hole{fill:var(--l-hole)}
.pd-loading-fill .pd-in .pd-go{animation:pd-loading-fill-go calc(2.8s/var(--l-speed,1)) infinite}
@keyframes pd-loading-fill-go{0%{transform:rotate(0deg);animation-timing-function:cubic-bezier(.5,0,.3,1)}46%,50%{transform:rotate(144deg);animation-timing-function:cubic-bezier(.5,0,.3,1)}96%,to{transform:rotate(288deg)}}
.pd-loading-fill .pd-in .pd-at{transform:rotate(calc(720deg*var(--l-value)));transition:transform .5s cubic-bezier(.22,1,.36,1)}
.pd-loading-fill .pd-in .pd-back,.pd-loading-fill .pd-in .pd-front{position:absolute;left:0;top:0;translate:0 calc(var(--water) - 24px);transition:translate .5s cubic-bezier(.22,1,.36,1)}
.pd-loading-fill .pd-in>*{--water:75cqh}
.pd-loading-fill[data-value] .pd-in>*{--water:calc(100cqh - 100cqh*var(--l-value))}
.pd-loading-fill[data-done] .pd-in>*{--water:-40px}
.pd-loading-fill[data-done] .pd-in .pd-back,.pd-loading-fill[data-done] .pd-in .pd-front,.pd-loading-fill[data-done] .pd-in .pd-wet{transition:translate .38s cubic-bezier(.5,0,.4,1)}
.pd-loading-fill .pd-in .pd-back{margin-top:-12px;fill:var(--l-fluid-soft);animation:pd-loading-fill-wave calc(5.6s/var(--l-speed,1)) linear infinite}
.pd-loading-fill .pd-in .pd-front{width:4320px;height:2400px;background:var(--l-fluid);clip-path:path("M0 24q45-18 90 0t90 0t90 0t90 0q45-18 90 0t90 0t90 0t90 0q45-18 90 0t90 0t90 0t90 0q45-18 90 0t90 0t90 0t90 0q45-18 90 0t90 0t90 0t90 0q45-18 90 0t90 0t90 0t90 0q45-18 90 0t90 0t90 0t90 0q45-18 90 0t90 0t90 0t90 0q45-18 90 0t90 0t90 0t90 0q45-18 90 0t90 0t90 0t90 0q45-18 90 0t90 0t90 0t90 0q45-18 90 0t90 0t90 0t90 0V2400H0z");animation:pd-loading-fill-wave calc(2.8s/var(--l-speed,1)) linear -1s infinite}
@keyframes pd-loading-fill-wave{from{transform:translateX(-360px)}to{transform:translateX(0)}}
.pd-loading-fill .pd-in .pd-wet{position:absolute;left:0;top:0;width:100cqw;height:100cqh;translate:0 calc(24px - var(--water));transition:translate .5s cubic-bezier(.22,1,.36,1);animation:pd-loading-fill-stay calc(2.8s/var(--l-speed,1)) linear -1s infinite}
@keyframes pd-loading-fill-stay{from{transform:translateX(360px)}to{transform:translateX(0)}}
.pd-loading-fill .pd-in .pd-wet>*,.pd-loading-fill .pd-in .pd-wet .pd-name{color:var(--p-primary-foreground)}
.pd-loading-fill .pd-in .pd-read{position:absolute;left:var(--side);bottom:max(16px,3cqh);font:800 clamp(28px,5cqh,40px)/1 var(--font-heading,var(--font-sans,ui-sans-serif,system-ui,sans-serif));letter-spacing:-.03em;font-variant-numeric:tabular-nums}
@media (prefers-reduced-motion:reduce){.pd-loading-fill .pd-in *{animation:none!important;transition:none!important}}
.pd-loading-fill .pd-in .pd-logo>*{height:100%;width:auto;max-width:100%;min-height:0}
.pd-loading-fill .pd-in .pd-name:empty{display:none}
`;
/**
 * A valve is turned open and the page fills up, as high as the value says.
 * Drawn by a server, it is there before any script has loaded: `loadingDone()` from lib/loading.ts takes it away.
 */
export function LoadingFill({
  name,
  label = "Getting things ready",
  value,
  done,
  className,
  style,
}: {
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
      className={cn("pd-loading pd-loading-fill", className)}
      role={done ? undefined : "status"}
      aria-hidden={done || undefined}
      data-done={done ? "" : undefined}
      data-value={value}
      style={{ "--p-value": value === undefined ? undefined : Math.round(value), ...style } as React.CSSProperties}
      suppressHydrationWarning
    >
      <style href="pd-loading-fill" precedence="paradise">
        {CSS}
      </style>
      <div className="pd-in pd-loading-in">
      <svg className="pd-valve" viewBox="-100 -100 200 200" aria-hidden="true">
      <path className="pd-red" d="M-15 80H15V1600H-15z"/>
      <path className="pd-fall" d="M-6 70V1600M7 84V1600"/>
      <path className="pd-steel" d="M-23-1600H23V-52H-23zM-23 40H23V92H-23z"/>
      <path className="pd-low" d="M9-1600H23V-52H9zM9 40H23V92H9z"/>
      <rect className="pd-high" x="-36" y="-74" width="72" height="13" rx="3"/>
      <rect className="pd-low" x="-36" y="-60" width="72" height="11" rx="3"/>
      <rect className="pd-high" x="-36" y="50" width="72" height="13" rx="3"/>
      <rect className="pd-low" x="-36" y="64" width="72" height="11" rx="3"/>
      <rect className="pd-high" x="-31" y="88" width="62" height="12" rx="3"/>
      <path className="pd-steel" d="M-34-52H34L46-20V20L34 52H-34L-46 20V-20z"/>
      <path className="pd-low" d="M12-52H34L46-20V20L34 52H12z"/>
      <g className="pd-idle">
      <g transform="translate(0 6)">
      <g className="pd-go">
      <path className="pd-yellow-low" d="M57.04 0L57.04 0A57.04 57.04 0 0 1-28.52 49.4A57.04 57.04 0 0 1-28.52-49.4A57.04 57.04 0 0 1 57.04 0ZM6.7 0L6.7 0A6.7 6.7 0 0 0-3.35-5.8A6.7 6.7 0 0 0-3.35 5.8A6.7 6.7 0 0 0 6.7 0ZM5.46-19.74L5.46-19.74A4.96 4.96 0 0 0 8.1-15.35L8.1-15.35A17.36 17.36 0 0 1 12.1-12.45L12.1-12.45A4.96 4.96 0 0 0 17.09-11.29L33.51-16.62A4.96 4.96 0 0 0 36.1-24.09L36.1-24.09A43.4 43.4 0 0 0 11.76-41.78L11.76-41.78A4.96 4.96 0 0 0 5.46-37ZM20.46-.91L20.46-.91A4.96 4.96 0 0 0 17.11 2.96L17.11 2.96A17.36 17.36 0 0 1 15.58 7.66L15.58 7.66A4.96 4.96 0 0 0 16.02 12.76L26.16 26.73A4.96 4.96 0 0 0 34.07 26.89L34.07 26.89A43.4 43.4 0 0 0 43.37-1.73L43.37-1.73A4.96 4.96 0 0 0 36.88-6.25ZM7.19 19.18L7.19 19.18A4.96 4.96 0 0 0 2.47 17.18L2.47 17.18A17.36 17.36 0 0 1-2.47 17.18L-2.47 17.18A4.96 4.96 0 0 0-7.19 19.18L-17.34 33.14A4.96 4.96 0 0 0-15.04 40.71L-15.04 40.71A43.4 43.4 0 0 0 15.04 40.71L15.04 40.71A4.96 4.96 0 0 0 17.34 33.14ZM-16.02 12.76L-16.02 12.76A4.96 4.96 0 0 0-15.58 7.66L-15.58 7.66A17.36 17.36 0 0 1-17.11 2.96L-17.11 2.96A4.96 4.96 0 0 0-20.46-.91L-36.88-6.25A4.96 4.96 0 0 0-43.37-1.73L-43.37-1.73A43.4 43.4 0 0 0-34.07 26.89L-34.07 26.89A4.96 4.96 0 0 0-26.16 26.73ZM-17.09-11.29L-17.09-11.29A4.96 4.96 0 0 0-12.1-12.45L-12.1-12.45A17.36 17.36 0 0 1-8.1-15.35L-8.1-15.35A4.96 4.96 0 0 0-5.46-19.74L-5.46-37A4.96 4.96 0 0 0-11.76-41.78L-11.76-41.78A43.4 43.4 0 0 0-36.1-24.09L-36.1-24.09A4.96 4.96 0 0 0-33.51-16.62Z"/>
      </g>
      </g>
      <g className="pd-go">
      <path className="pd-yellow" d="M57.04 0L57.04 0A57.04 57.04 0 0 1-28.52 49.4A57.04 57.04 0 0 1-28.52-49.4A57.04 57.04 0 0 1 57.04 0ZM6.7 0L6.7 0A6.7 6.7 0 0 0-3.35-5.8A6.7 6.7 0 0 0-3.35 5.8A6.7 6.7 0 0 0 6.7 0ZM5.46-19.74L5.46-19.74A4.96 4.96 0 0 0 8.1-15.35L8.1-15.35A17.36 17.36 0 0 1 12.1-12.45L12.1-12.45A4.96 4.96 0 0 0 17.09-11.29L33.51-16.62A4.96 4.96 0 0 0 36.1-24.09L36.1-24.09A43.4 43.4 0 0 0 11.76-41.78L11.76-41.78A4.96 4.96 0 0 0 5.46-37ZM20.46-.91L20.46-.91A4.96 4.96 0 0 0 17.11 2.96L17.11 2.96A17.36 17.36 0 0 1 15.58 7.66L15.58 7.66A4.96 4.96 0 0 0 16.02 12.76L26.16 26.73A4.96 4.96 0 0 0 34.07 26.89L34.07 26.89A43.4 43.4 0 0 0 43.37-1.73L43.37-1.73A4.96 4.96 0 0 0 36.88-6.25ZM7.19 19.18L7.19 19.18A4.96 4.96 0 0 0 2.47 17.18L2.47 17.18A17.36 17.36 0 0 1-2.47 17.18L-2.47 17.18A4.96 4.96 0 0 0-7.19 19.18L-17.34 33.14A4.96 4.96 0 0 0-15.04 40.71L-15.04 40.71A43.4 43.4 0 0 0 15.04 40.71L15.04 40.71A4.96 4.96 0 0 0 17.34 33.14ZM-16.02 12.76L-16.02 12.76A4.96 4.96 0 0 0-15.58 7.66L-15.58 7.66A17.36 17.36 0 0 1-17.11 2.96L-17.11 2.96A4.96 4.96 0 0 0-20.46-.91L-36.88-6.25A4.96 4.96 0 0 0-43.37-1.73L-43.37-1.73A43.4 43.4 0 0 0-34.07 26.89L-34.07 26.89A4.96 4.96 0 0 0-26.16 26.73ZM-17.09-11.29L-17.09-11.29A4.96 4.96 0 0 0-12.1-12.45L-12.1-12.45A17.36 17.36 0 0 1-8.1-15.35L-8.1-15.35A4.96 4.96 0 0 0-5.46-19.74L-5.46-37A4.96 4.96 0 0 0-11.76-41.78L-11.76-41.78A43.4 43.4 0 0 0-36.1-24.09L-36.1-24.09A4.96 4.96 0 0 0-33.51-16.62Z"/>
      </g>
      </g>
      <g className="pd-known">
      <g transform="translate(0 6)">
      <g className="pd-at">
      <path className="pd-yellow-low" d="M57.04 0L57.04 0A57.04 57.04 0 0 1-28.52 49.4A57.04 57.04 0 0 1-28.52-49.4A57.04 57.04 0 0 1 57.04 0ZM6.7 0L6.7 0A6.7 6.7 0 0 0-3.35-5.8A6.7 6.7 0 0 0-3.35 5.8A6.7 6.7 0 0 0 6.7 0ZM5.46-19.74L5.46-19.74A4.96 4.96 0 0 0 8.1-15.35L8.1-15.35A17.36 17.36 0 0 1 12.1-12.45L12.1-12.45A4.96 4.96 0 0 0 17.09-11.29L33.51-16.62A4.96 4.96 0 0 0 36.1-24.09L36.1-24.09A43.4 43.4 0 0 0 11.76-41.78L11.76-41.78A4.96 4.96 0 0 0 5.46-37ZM20.46-.91L20.46-.91A4.96 4.96 0 0 0 17.11 2.96L17.11 2.96A17.36 17.36 0 0 1 15.58 7.66L15.58 7.66A4.96 4.96 0 0 0 16.02 12.76L26.16 26.73A4.96 4.96 0 0 0 34.07 26.89L34.07 26.89A43.4 43.4 0 0 0 43.37-1.73L43.37-1.73A4.96 4.96 0 0 0 36.88-6.25ZM7.19 19.18L7.19 19.18A4.96 4.96 0 0 0 2.47 17.18L2.47 17.18A17.36 17.36 0 0 1-2.47 17.18L-2.47 17.18A4.96 4.96 0 0 0-7.19 19.18L-17.34 33.14A4.96 4.96 0 0 0-15.04 40.71L-15.04 40.71A43.4 43.4 0 0 0 15.04 40.71L15.04 40.71A4.96 4.96 0 0 0 17.34 33.14ZM-16.02 12.76L-16.02 12.76A4.96 4.96 0 0 0-15.58 7.66L-15.58 7.66A17.36 17.36 0 0 1-17.11 2.96L-17.11 2.96A4.96 4.96 0 0 0-20.46-.91L-36.88-6.25A4.96 4.96 0 0 0-43.37-1.73L-43.37-1.73A43.4 43.4 0 0 0-34.07 26.89L-34.07 26.89A4.96 4.96 0 0 0-26.16 26.73ZM-17.09-11.29L-17.09-11.29A4.96 4.96 0 0 0-12.1-12.45L-12.1-12.45A17.36 17.36 0 0 1-8.1-15.35L-8.1-15.35A4.96 4.96 0 0 0-5.46-19.74L-5.46-37A4.96 4.96 0 0 0-11.76-41.78L-11.76-41.78A43.4 43.4 0 0 0-36.1-24.09L-36.1-24.09A4.96 4.96 0 0 0-33.51-16.62Z"/>
      </g>
      </g>
      <g className="pd-at">
      <path className="pd-yellow" d="M57.04 0L57.04 0A57.04 57.04 0 0 1-28.52 49.4A57.04 57.04 0 0 1-28.52-49.4A57.04 57.04 0 0 1 57.04 0ZM6.7 0L6.7 0A6.7 6.7 0 0 0-3.35-5.8A6.7 6.7 0 0 0-3.35 5.8A6.7 6.7 0 0 0 6.7 0ZM5.46-19.74L5.46-19.74A4.96 4.96 0 0 0 8.1-15.35L8.1-15.35A17.36 17.36 0 0 1 12.1-12.45L12.1-12.45A4.96 4.96 0 0 0 17.09-11.29L33.51-16.62A4.96 4.96 0 0 0 36.1-24.09L36.1-24.09A43.4 43.4 0 0 0 11.76-41.78L11.76-41.78A4.96 4.96 0 0 0 5.46-37ZM20.46-.91L20.46-.91A4.96 4.96 0 0 0 17.11 2.96L17.11 2.96A17.36 17.36 0 0 1 15.58 7.66L15.58 7.66A4.96 4.96 0 0 0 16.02 12.76L26.16 26.73A4.96 4.96 0 0 0 34.07 26.89L34.07 26.89A43.4 43.4 0 0 0 43.37-1.73L43.37-1.73A4.96 4.96 0 0 0 36.88-6.25ZM7.19 19.18L7.19 19.18A4.96 4.96 0 0 0 2.47 17.18L2.47 17.18A17.36 17.36 0 0 1-2.47 17.18L-2.47 17.18A4.96 4.96 0 0 0-7.19 19.18L-17.34 33.14A4.96 4.96 0 0 0-15.04 40.71L-15.04 40.71A43.4 43.4 0 0 0 15.04 40.71L15.04 40.71A4.96 4.96 0 0 0 17.34 33.14ZM-16.02 12.76L-16.02 12.76A4.96 4.96 0 0 0-15.58 7.66L-15.58 7.66A17.36 17.36 0 0 1-17.11 2.96L-17.11 2.96A4.96 4.96 0 0 0-20.46-.91L-36.88-6.25A4.96 4.96 0 0 0-43.37-1.73L-43.37-1.73A43.4 43.4 0 0 0-34.07 26.89L-34.07 26.89A4.96 4.96 0 0 0-26.16 26.73ZM-17.09-11.29L-17.09-11.29A4.96 4.96 0 0 0-12.1-12.45L-12.1-12.45A17.36 17.36 0 0 1-8.1-15.35L-8.1-15.35A4.96 4.96 0 0 0-5.46-19.74L-5.46-37A4.96 4.96 0 0 0-11.76-41.78L-11.76-41.78A43.4 43.4 0 0 0-36.1-24.09L-36.1-24.09A4.96 4.96 0 0 0-33.51-16.62Z"/>
      </g>
      </g>
      <circle r="8.5" className="pd-hole"/>
      </svg>
      <svg className="pd-back" width="4320" height="2400" aria-hidden="true">
      <path d="M0 24q45-26 90 0t90 0t90 0t90 0q45-26 90 0t90 0t90 0t90 0q45-26 90 0t90 0t90 0t90 0q45-26 90 0t90 0t90 0t90 0q45-26 90 0t90 0t90 0t90 0q45-26 90 0t90 0t90 0t90 0q45-26 90 0t90 0t90 0t90 0q45-26 90 0t90 0t90 0t90 0q45-26 90 0t90 0t90 0t90 0q45-26 90 0t90 0t90 0t90 0q45-26 90 0t90 0t90 0t90 0q45-26 90 0t90 0t90 0t90 0V2400H0z"/>
      </svg>
      <div className="pd-words pd-dry">
      <p className="pd-name">{name}</p>
      <p className="pd-text">
      <span className="pd-says">{label}</span>
      </p>
      </div>
      <p className="pd-known pd-read pd-dry" aria-hidden="true">
      <b className="pd-num" />%</p>
      <div className="pd-front" aria-hidden="true">
      <div className="pd-wet">
      <div className="pd-words pd-inside">
      <p className="pd-name">{name}</p>
      <p className="pd-text">
      <span className="pd-says">{label}</span>
      </p>
      </div>
      <p className="pd-known pd-read pd-inside" aria-hidden="true">
      <b className="pd-num" />%</p>
      </div>
      </div>
      </div>
    </div>
  );
}
