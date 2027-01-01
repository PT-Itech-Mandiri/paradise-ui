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
.pd-loading-circle .pd-in{position:absolute;inset:0;overflow:hidden;font:400 16px/1.5 var(--font-sans,ui-sans-serif,system-ui,sans-serif);--l-value:calc(var(--p-value,0)/100);--l-ground:var(--p-background);--l-rail:color-mix(in oklab,var(--p-foreground) 13%,var(--p-background));--l-red:var(--p-primary);--l-soft:var(--p-muted-foreground)}
.pd-loading-circle[data-done]{transition-delay:.32s,.6s}
.pd-loading-circle .pd-in,.pd-loading-circle .pd-in *{box-sizing:border-box;margin:0}
.pd-loading-circle .pd-in{container-type:size;transition:opacity .22s ease-out .38s,visibility 0s .6s}
.pd-loading-circle[data-done] .pd-in{--l-value:1!important;opacity:0;visibility:hidden;pointer-events:none}
.pd-loading-circle .pd-in svg{display:block;overflow:visible}
.pd-loading-circle .pd-in .pd-idle,.pd-loading-circle .pd-in .pd-known{transition:opacity .25s,visibility .25s}
.pd-loading-circle:not([data-value],[data-done]) .pd-in .pd-known,.pd-loading-circle:is([data-value],[data-done]) .pd-in .pd-idle{opacity:0;visibility:hidden}
.pd-loading-circle .pd-in .pd-num::before{counter-reset:n calc(var(--l-value)*100);content:counter(n)}
.pd-loading-circle .pd-in{display:grid;place-items:center}
.pd-loading-circle .pd-in .pd-ring{position:relative;width:min(74cqw,58cqh,460px);aspect-ratio:1;transition:transform .5s cubic-bezier(.5,0,.75,0) .1s}
.pd-loading-circle .pd-in .pd-rail{stroke:var(--l-rail);stroke-width:3.2}
.pd-loading-circle .pd-in path{stroke-linecap:round}
.pd-loading-circle .pd-in .pd-go,.pd-loading-circle .pd-in .pd-to{stroke:var(--l-red);stroke-width:3.2}
.pd-loading-circle .pd-in .pd-go{stroke-dashoffset:.68;animation:pd-loading-circle-go calc(2.8s/var(--l-speed,1)) infinite}
@keyframes pd-loading-circle-go{0%{stroke-dashoffset:1;animation-timing-function:cubic-bezier(.65,0,.35,1)}50%,56%{stroke-dashoffset:0;animation-timing-function:cubic-bezier(.65,0,.35,1)}to{stroke-dashoffset:-1}}
.pd-loading-circle .pd-in .pd-to{stroke-dashoffset:calc(1 - var(--l-value));transition:stroke-dashoffset .4s cubic-bezier(.22,1,.36,1)}
.pd-loading-circle .pd-in .pd-head{position:absolute;inset:0;transform:rotate(calc(360deg*var(--l-value)));transition:transform .4s cubic-bezier(.22,1,.36,1),opacity .25s,visibility .25s}
.pd-loading-circle .pd-in .pd-num{position:absolute;left:50%;top:3%;width:72px;height:72px;margin:-36px;border-radius:50%;display:grid;place-items:center;background:var(--l-ground);font:800 26px/1 var(--font-heading,var(--font-sans,ui-sans-serif,system-ui,sans-serif));letter-spacing:-.02em;font-variant-numeric:tabular-nums;transform:rotate(calc(-360deg*var(--l-value)));transition:transform .4s cubic-bezier(.22,1,.36,1),opacity .16s .18s}
.pd-loading-circle .pd-in .pd-inside{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;padding:0 18%;text-align:center;color:var(--l-soft);font-size:15px}
.pd-loading-circle[data-done] .pd-in .pd-num{opacity:0}
.pd-loading-circle[data-done] .pd-in .pd-ring{transform:scale(1.14)}
@media (prefers-reduced-motion:reduce){.pd-loading-circle .pd-in *{animation:none!important;transition:none!important}}
.pd-loading-circle .pd-in .pd-logo{display:grid;place-items:center;height:76px}
.pd-loading-circle .pd-in .pd-logo>*{height:100%;width:auto;max-width:100%;min-height:0}
.pd-loading-circle .pd-in .pd-name:empty{display:none}
`;
/**
 * A wide circle round your logo. With a value, the number travels along with its end.
 * Drawn by a server, it is there before any script has loaded: `loadingDone()` from lib/loading.ts takes it away.
 */
export function LoadingCircle({
  logo,
  label = "Loading",
  value,
  done,
  className,
  style,
}: {
  /** Your logo. It takes the height of its place. */
  logo?: React.ReactNode;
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
      className={cn("pd-loading pd-loading-circle", className)}
      role={done ? undefined : "status"}
      aria-hidden={done || undefined}
      data-done={done ? "" : undefined}
      data-value={value}
      style={{ "--p-value": value === undefined ? undefined : Math.round(value), ...style } as React.CSSProperties}
      suppressHydrationWarning
    >
      <style href="pd-loading-circle" precedence="paradise">
        {CSS}
      </style>
      <div className="pd-in pd-loading-in">
      <div className="pd-ring">
      <svg viewBox="-100 -100 200 200" fill="none" aria-hidden="true">
      <circle r="94" className="pd-rail"/>
      <path className="pd-idle pd-go" pathLength="1" strokeDasharray="1 1" d="M0-94A94 94 0 1 1-.01-94"/>
      <g className="pd-known">
      <path className="pd-to" pathLength="1" strokeDasharray="1 1" d="M0-94A94 94 0 1 1-.01-94"/>
      </g>
      </svg>
      <div className="pd-known pd-head" aria-hidden="true">
      <b className="pd-num" />
      </div>
      <div className="pd-inside">
      <div className="pd-logo">{logo}</div>
      <p>
      <span className="pd-says">{label}</span>
      </p>
      </div>
      </div>
      </div>
    </div>
  );
}
