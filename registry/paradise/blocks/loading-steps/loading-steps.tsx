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
.pd-loading-steps .pd-in{position:absolute;inset:0;overflow:hidden;font:400 16px/1.5 var(--font-sans,ui-sans-serif,system-ui,sans-serif);--l-value:calc(var(--p-value,0)/100);--l-rail:color-mix(in oklab,var(--p-foreground) 13%,var(--p-background));--l-red:var(--p-primary);--l-steel:color-mix(in oklab,var(--p-muted-foreground) 48%,var(--p-background));--l-ink:var(--p-foreground);--l-soft:var(--p-muted-foreground)}
.pd-loading-steps[data-done]{transition-delay:.32s,.6s}
.pd-loading-steps .pd-in,.pd-loading-steps .pd-in *{box-sizing:border-box;margin:0}
.pd-loading-steps .pd-in{container-type:size;transition:opacity .22s ease-out .38s,visibility 0s .6s}
.pd-loading-steps[data-done] .pd-in{--l-value:1!important;opacity:0;visibility:hidden;pointer-events:none}
.pd-loading-steps .pd-in svg{display:block;overflow:visible}
.pd-loading-steps .pd-in .pd-idle,.pd-loading-steps .pd-in .pd-known{transition:opacity .25s,visibility .25s}
.pd-loading-steps:not([data-value],[data-done]) .pd-in .pd-known,.pd-loading-steps:is([data-value],[data-done]) .pd-in .pd-idle{opacity:0;visibility:hidden}
.pd-loading-steps .pd-in .pd-num::before{counter-reset:n calc(var(--l-value)*100);content:counter(n)}
.pd-loading-steps .pd-in{--x:max(68px,50cqw - 118px);--long:76cqh}
.pd-loading-steps .pd-in .pd-pipe{position:absolute;left:var(--x);top:0;width:8px;height:var(--long);margin-left:-4px;overflow:hidden;background:var(--l-rail)}
.pd-loading-steps .pd-in .pd-pipe i{position:absolute;inset:0;background:var(--l-red)}
.pd-loading-steps .pd-in .pd-pipe .pd-flow{bottom:-50%;background:repeating-linear-gradient(180deg,var(--l-red) 0 calc(var(--long)*0.19),transparent 0 calc(var(--long)*0.5));transform:translateY(calc(var(--long)*-.2));animation:pd-loading-steps-flow calc(3.2s/var(--l-speed,1)) linear infinite}
@keyframes pd-loading-steps-flow{from{transform:translateY(calc(var(--long)*-0.5))}to{transform:translateY(0)}}
.pd-loading-steps .pd-in .pd-to{transform:translateY(calc(-100% + 100%*var(--l-value)));transition:transform .4s cubic-bezier(.22,1,.36,1)}
.pd-loading-steps .pd-in ol{padding:0;list-style:none}
.pd-loading-steps .pd-in li{position:absolute;left:var(--x);display:flex;align-items:center;height:32px;margin-top:-16px;font:700 clamp(20px,3.2cqh,26px)/1.2 var(--font-heading,var(--font-sans,ui-sans-serif,system-ui,sans-serif));}
.pd-loading-steps .pd-in li:nth-child(1){--at:0.36;top:calc(var(--long)*0.36)}
.pd-loading-steps .pd-in li:nth-child(2){--at:0.58;top:calc(var(--long)*0.58)}
.pd-loading-steps .pd-in li:nth-child(3){--at:0.8;top:calc(var(--long)*0.8)}
.pd-loading-steps .pd-in .pd-joint{position:relative;flex:none;width:34px;height:12px;margin:0 24px 0 -17px;border-radius:4px;background:var(--l-steel)}
.pd-loading-steps .pd-in .pd-joint i{position:absolute;inset:0;border-radius:4px;background:var(--l-red)}
.pd-loading-steps .pd-in .pd-joint .pd-idle{opacity:0;animation:pd-loading-steps-joint calc(3.2s/var(--l-speed,1)) linear infinite}
.pd-loading-steps .pd-in li:nth-child(1) .pd-joint .pd-idle{animation-delay:calc(-2.112s/var(--l-speed,1))}
.pd-loading-steps .pd-in li:nth-child(2) .pd-joint .pd-idle{animation-delay:calc(-.704s/var(--l-speed,1))}
.pd-loading-steps .pd-in li:nth-child(3) .pd-joint .pd-idle{animation-delay:calc(-2.496s/var(--l-speed,1))}
@keyframes pd-loading-steps-joint{0%{opacity:0}8%,38%{opacity:1}62%,to{opacity:0}}
@media (prefers-reduced-motion:reduce){.pd-loading-steps:not([data-value],[data-done]) .pd-in li:first-child .pd-joint .pd-idle{opacity:1}}
.pd-loading-steps:is([data-value],[data-done]) .pd-in .pd-lit{opacity:clamp(0,(var(--l-value) - var(--at))*60,1)}
.pd-loading-steps .pd-in .pd-step{transition:opacity .3s}
.pd-loading-steps:is([data-value],[data-done]) .pd-in .pd-step{opacity:clamp(.62,(var(--l-value) - var(--at))*60,1)}
.pd-loading-steps .pd-in .pd-end{position:absolute;left:var(--x);top:var(--long);display:flex;align-items:center;gap:20px;margin-left:-38px}
.pd-loading-steps .pd-in .pd-logo{flex:none;width:76px;height:68px;margin-top:-1px;transform-origin:50% 0;transition:transform .4s cubic-bezier(.5,0,.75,0) .2s}
.pd-loading-steps .pd-in .pd-end p{position:relative;color:var(--l-soft)}
.pd-loading-steps .pd-in .pd-pct{position:absolute;left:0;top:50%;translate:0 -50%;color:var(--l-ink);font:800 40px/1 var(--font-heading,var(--font-sans,ui-sans-serif,system-ui,sans-serif));letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.pd-loading-steps[data-done] .pd-in .pd-mark{transform:scale(1.5)}
@media (prefers-reduced-motion:reduce){.pd-loading-steps .pd-in *{animation:none!important;transition:none!important}}
.pd-loading-steps .pd-in .pd-logo{display:grid;place-items:center}
.pd-loading-steps .pd-in li{right:16px}
.pd-loading-steps .pd-in .pd-step{min-width:0}
.pd-loading-steps .pd-in .pd-logo>*{height:100%;width:auto;max-width:100%;min-height:0}
.pd-loading-steps .pd-in .pd-name:empty{display:none}
`;
/**
 * A line comes down past three steps of the work and into your logo.
 * Drawn by a server, it is there before any script has loaded: `loadingDone()` from lib/loading.ts takes it away.
 */
export function LoadingSteps({
  logo,
  steps = ["Signing you in","Fetching your work","Opening the page"],
  label = "Loading",
  value,
  done,
  className,
  style,
}: {
  /** Your logo. It takes the height of its place. */
  logo?: React.ReactNode;
  /** What is done on the way, at 36, 58 and 80 of 100. */
  steps?: readonly [string, string, string];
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
      className={cn("pd-loading pd-loading-steps", className)}
      role={done ? undefined : "status"}
      aria-hidden={done || undefined}
      data-done={done ? "" : undefined}
      data-value={value}
      style={{ "--p-value": value === undefined ? undefined : Math.round(value), ...style } as React.CSSProperties}
      suppressHydrationWarning
    >
      <style href="pd-loading-steps" precedence="paradise">
        {CSS}
      </style>
      <div className="pd-in pd-loading-in">
      <div className="pd-pipe" aria-hidden="true">
      <i className="pd-idle pd-flow" />
      <div className="pd-known">
      <i className="pd-to" />
      </div>
      </div>
      <ol>
      <li>
      <span className="pd-joint" aria-hidden="true">
      <i className="pd-idle" />
      <i className="pd-known pd-lit" />
      </span>
      <span className="pd-step">{steps[0]}</span>
      </li>
      <li>
      <span className="pd-joint" aria-hidden="true">
      <i className="pd-idle" />
      <i className="pd-known pd-lit" />
      </span>
      <span className="pd-step">{steps[1]}</span>
      </li>
      <li>
      <span className="pd-joint" aria-hidden="true">
      <i className="pd-idle" />
      <i className="pd-known pd-lit" />
      </span>
      <span className="pd-step">{steps[2]}</span>
      </li>
      </ol>
      <div className="pd-end">
      <div className="pd-logo">{logo}</div>
      <p>
      <span className="pd-idle">
      <span className="pd-says">{label}</span>
      </span>
      <b className="pd-known pd-pct" aria-hidden="true">
      <span className="pd-num" />%</b>
      </p>
      </div>
      </div>
    </div>
  );
}
