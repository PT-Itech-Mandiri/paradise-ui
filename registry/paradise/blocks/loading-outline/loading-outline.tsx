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
.pd-loading-outline .pd-in{position:absolute;inset:0;overflow:hidden;font:400 16px/1.5 var(--font-sans,ui-sans-serif,system-ui,sans-serif);--l-value:calc(var(--p-value,0)/100);--l-rail:color-mix(in oklab,var(--p-foreground) 13%,var(--p-background));--l-red:var(--p-primary);--l-ink:var(--p-foreground);--l-soft:var(--p-muted-foreground)}
.pd-loading-outline[data-done]{transition-delay:.32s,.6s}
.pd-loading-outline .pd-in,.pd-loading-outline .pd-in *{box-sizing:border-box;margin:0}
.pd-loading-outline .pd-in{container-type:size;transition:opacity .22s ease-out .38s,visibility 0s .6s}
.pd-loading-outline[data-done] .pd-in{--l-value:1!important;opacity:0;visibility:hidden;pointer-events:none}
.pd-loading-outline .pd-in svg{display:block;overflow:visible}
.pd-loading-outline .pd-in .pd-idle,.pd-loading-outline .pd-in .pd-known{transition:opacity .25s,visibility .25s}
.pd-loading-outline:not([data-value],[data-done]) .pd-in .pd-known,.pd-loading-outline:is([data-value],[data-done]) .pd-in .pd-idle{opacity:0;visibility:hidden}
.pd-loading-outline .pd-in .pd-num::before{counter-reset:n calc(var(--l-value)*100);content:counter(n)}
.pd-loading-outline .pd-in{display:grid;place-items:center}
.pd-loading-outline .pd-in .pd-mid{display:grid;justify-items:center;gap:30px}
.pd-loading-outline .pd-in svg{width:min(60cqw,40cqh,340px);transition:transform .4s cubic-bezier(.5,0,.75,0) .2s}
.pd-loading-outline .pd-in .pd-rail{stroke:var(--l-rail);stroke-width:7}
.pd-loading-outline .pd-in .pd-go,.pd-loading-outline .pd-in .pd-to{stroke:var(--l-red);stroke-width:7}
.pd-loading-outline .pd-in .pd-go use{stroke-dashoffset:.4;animation:pd-loading-outline-go calc(3s/var(--l-speed,1)) linear infinite}
@keyframes pd-loading-outline-go{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.pd-loading-outline .pd-in .pd-to use{stroke-dashoffset:calc(1 - var(--l-value))}
.pd-loading-outline .pd-in .pd-to use{transition:stroke-dashoffset .4s cubic-bezier(.22,1,.36,1)}
.pd-loading-outline .pd-in .pd-full{fill:var(--l-red);opacity:0;transition:opacity .2s .2s}
.pd-loading-outline .pd-in .pd-text{position:relative;color:var(--l-soft);text-align:center}
.pd-loading-outline .pd-in .pd-pct{position:absolute;left:0;right:0;top:100%;padding-top:8px;color:var(--l-ink);font:800 28px/1 var(--font-heading,var(--font-sans,ui-sans-serif,system-ui,sans-serif));letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.pd-loading-outline .pd-in .pd-name{position:absolute;bottom:max(28px,6cqh);display:grid;gap:2px;text-align:center;font:800 20px/1.3 var(--font-heading,var(--font-sans,ui-sans-serif,system-ui,sans-serif));}
.pd-loading-outline[data-done] .pd-in .pd-full{opacity:1}
.pd-loading-outline[data-done] .pd-in svg{transform:scale(1.3)}
@media (prefers-reduced-motion:reduce){.pd-loading-outline .pd-in *{animation:none!important;transition:none!important}}
.pd-loading-outline .pd-in .pd-logo>*{height:100%;width:auto;max-width:100%;min-height:0}
.pd-loading-outline .pd-in .pd-name:empty{display:none}
`;
/**
 * A line runs round the outline of your logo. With a value it draws it, and when the app is ready it is filled.
 * Drawn by a server, it is there before any script has loaded: `loadingDone()` from lib/loading.ts takes it away.
 */
export function LoadingOutline({
  outline = "M63.28-43.46L63.28-43.46A12 12 0 0 1 69.28-33.07L69.28 33.07A12 12 0 0 1 63.28 43.46L6 76.54A12 12 0 0 1-6 76.54L-63.28 43.46A12 12 0 0 1-69.28 33.07L-69.28-33.07A12 12 0 0 1-63.28-43.46L-6-76.54A12 12 0 0 1 6-76.54ZM34 0L34 0A34 34 0 0 0-17-29.45A34 34 0 0 0-17 29.45A34 34 0 0 0 34 0Z",
  name,
  label = "Loading",
  value,
  done,
  className,
  style,
}: {
  /** The outline of your logo as SVG path data, in a square of 160 about 0, 0. */
  outline?: string;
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
      className={cn("pd-loading pd-loading-outline", className)}
      role={done ? undefined : "status"}
      aria-hidden={done || undefined}
      data-done={done ? "" : undefined}
      data-value={value}
      style={{ "--p-value": value === undefined ? undefined : Math.round(value), ...style } as React.CSSProperties}
      suppressHydrationWarning
    >
      <style href="pd-loading-outline" precedence="paradise">
        {CSS}
      </style>
      <div className="pd-in pd-loading-in">
      <div className="pd-mid">
      <svg viewBox="-94 -94 188 188" fill="none" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <defs>
      <path id="pd-outline" d={outline} pathLength="1" fillRule="evenodd"/>
      </defs>
      <g className="pd-rail">
      <use href="#pd-outline"/>
      </g>
      <g className="pd-idle pd-go">
      <use href="#pd-outline" strokeDasharray=".28 .72"/>
      </g>
      <g className="pd-known pd-to">
      <use href="#pd-outline" strokeDasharray="1 1"/>
      </g>
      <g className="pd-full">
      <use href="#pd-outline"/>
      </g>
      </svg>
      <p className="pd-text">
      <span className="pd-says">{label}</span>
      <span className="pd-known pd-pct" aria-hidden="true">
      <b className="pd-num" />%</span>
      </p>
      </div>
      <p className="pd-name">{name}</p>
      </div>
    </div>
  );
}
