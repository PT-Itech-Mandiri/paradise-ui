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
.pd-loading-bar{display:grid;place-items:center;padding:24px}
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
.pd-loading-bar .pd-to{transform:translateX(calc(-100% + 1%*var(--p-value,0)));transition:transform .45s cubic-bezier(.22,1,.36,1)}
.pd-loading-bar .pd-words{display:flex;justify-content:space-between;gap:16px;min-height:20px;margin-top:12px;color:var(--p-muted-foreground)}
.pd-loading-bar .pd-num{font-variant-numeric:tabular-nums;color:var(--p-foreground);font-weight:600}
.pd-loading-bar .pd-num::after{counter-reset:n var(--p-value,0);content:counter(n) "%"}
.pd-loading-bar:not([data-value]) :is(.pd-to,.pd-num),.pd-loading-bar[data-value] .pd-run{display:none}
@media (prefers-reduced-motion:reduce){.pd-loading-bar .pd-run{width:100%;animation:pd-loading-bar-calm 3s ease-in-out infinite}.pd-loading-bar .pd-to{transition:none}}
@keyframes pd-loading-bar-calm{0%,to{opacity:.35}50%{opacity:.8}}
`;
/**
 * Your logo and name over one bar that runs, or fills up to a value.
 * Drawn by a server, it is there before any script has loaded: `loadingDone()` from lib/loading.ts takes it away.
 */
export function LoadingBar({
  logo,
  name,
  label = "Loading",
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
      className={cn("pd-loading pd-loading-bar", className)}
      role={done ? undefined : "status"}
      aria-hidden={done || undefined}
      data-done={done ? "" : undefined}
      data-value={value}
      style={{ "--p-value": value === undefined ? undefined : Math.round(value), ...style } as React.CSSProperties}
      suppressHydrationWarning
    >
      <style href="pd-loading-bar" precedence="paradise">
        {CSS}
      </style>
      <div className="pd-in pd-loading-in">
      <div className="pd-logo">{logo}</div>
      <p className="pd-name">{name}</p>
      <div className="pd-rail" aria-hidden="true">
      <i className="pd-run" />
      <i className="pd-to" />
      </div>
      <p className="pd-words">
      <span className="pd-says">{label}</span>
      <span className="pd-num" aria-hidden="true" />
      </p>
      </div>
    </div>
  );
}
