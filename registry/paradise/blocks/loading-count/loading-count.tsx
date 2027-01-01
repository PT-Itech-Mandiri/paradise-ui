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
.pd-loading-count .pd-in{position:absolute;inset:0;overflow:hidden;font:400 16px/1.5 var(--font-sans,ui-sans-serif,system-ui,sans-serif);--l-value:calc(var(--p-value,0)/100);--l-rail:color-mix(in oklab,var(--p-foreground) 13%,var(--p-background));--l-red:var(--p-primary);--l-soft:var(--p-muted-foreground)}
.pd-loading-count[data-done]{transition-delay:.32s,.6s}
.pd-loading-count .pd-in,.pd-loading-count .pd-in *{box-sizing:border-box;margin:0}
.pd-loading-count .pd-in{container-type:size;transition:opacity .22s ease-out .38s,visibility 0s .6s}
.pd-loading-count[data-done] .pd-in{--l-value:1!important;opacity:0;visibility:hidden;pointer-events:none}
.pd-loading-count .pd-in svg{display:block;overflow:visible}
.pd-loading-count .pd-in .pd-idle,.pd-loading-count .pd-in .pd-known{transition:opacity .25s,visibility .25s}
.pd-loading-count:not([data-value],[data-done]) .pd-in .pd-known,.pd-loading-count:is([data-value],[data-done]) .pd-in .pd-idle{opacity:0;visibility:hidden}
.pd-loading-count .pd-in .pd-num::before{counter-reset:n calc(var(--l-value)*100);content:counter(n)}
.pd-loading-count .pd-in{--side:clamp(24px,4.5cqw,64px);--low:max(84px,15cqh)}
.pd-loading-count .pd-in .pd-logo{height:40px;position:absolute;left:var(--side);top:var(--side)}
.pd-loading-count .pd-in .pd-line{position:absolute;left:0;right:0;bottom:var(--low);height:8px;overflow:hidden;background:var(--l-rail)}
.pd-loading-count .pd-in .pd-line i{position:absolute;inset:0;background:var(--l-red)}
.pd-loading-count .pd-in .pd-line .pd-flow{right:-60cqw;background:repeating-linear-gradient(90deg,var(--l-red) 0 22cqw,transparent 0 60cqw);animation:pd-loading-count-flow calc(2.6s/var(--l-speed,1)) linear infinite;transform:translateX(-30cqw)}
@keyframes pd-loading-count-flow{from{transform:translateX(-60cqw)}to{transform:translateX(0)}}
.pd-loading-count .pd-in .pd-to{transform:translateX(calc(-100% + 100%*var(--l-value)));transition:transform .4s cubic-bezier(.22,1,.36,1)}
.pd-loading-count .pd-in .pd-walk,.pd-loading-count .pd-in .pd-word{position:absolute;bottom:calc(var(--low) + 8px);font-family:var(--font-heading,var(--font-sans,ui-sans-serif,system-ui,sans-serif));font-weight:800}
.pd-loading-count .pd-in .pd-walk{left:var(--side);width:max-content;margin-left:-.03em;font-size:min(45cqw,58cqh,480px);line-height:.74;letter-spacing:-.045em;font-variant-numeric:tabular-nums;transform:translateX(calc((100cqw - 2*var(--side) - 100%)*var(--l-value)));transition:transform .4s cubic-bezier(.22,1,.36,1)}
.pd-loading-count .pd-in .pd-num{font-weight:inherit;transition:opacity .16s .12s}
.pd-loading-count:not([data-value],[data-done]) .pd-in .pd-num{opacity:0;transition-delay:0s}
.pd-loading-count .pd-in .pd-word{transition-delay:.12s}
.pd-loading-count:is([data-value],[data-done]) .pd-in .pd-word{transition:opacity .12s,visibility .12s}
.pd-loading-count .pd-in .pd-word{left:0;padding:0 var(--side) 30px;font-size:clamp(52px,17cqmin,150px);line-height:.94;letter-spacing:-.04em;text-wrap:balance}
.pd-loading-count .pd-in .pd-text{position:absolute;left:var(--side);right:var(--side);top:calc(100% - var(--low) + 18px);color:var(--l-soft)}
.pd-loading-count:not([data-value],[data-done]) .pd-in .pd-text{clip-path:inset(50%)}
@media (prefers-reduced-motion:reduce){.pd-loading-count .pd-in *{animation:none!important;transition:none!important}}
.pd-loading-count .pd-in .pd-logo>*{height:100%;width:auto;max-width:100%;min-height:0}
.pd-loading-count .pd-in .pd-name:empty{display:none}
`;
/**
 * A large number that walks across the screen on the line it fills.
 * Drawn by a server, it is there before any script has loaded: `loadingDone()` from lib/loading.ts takes it away.
 */
export function LoadingCount({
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
      className={cn("pd-loading pd-loading-count", className)}
      role={done ? undefined : "status"}
      aria-hidden={done || undefined}
      data-done={done ? "" : undefined}
      data-value={value}
      style={{ "--p-value": value === undefined ? undefined : Math.round(value), ...style } as React.CSSProperties}
      suppressHydrationWarning
    >
      <style href="pd-loading-count" precedence="paradise">
        {CSS}
      </style>
      <div className="pd-in pd-loading-in">
      <div className="pd-logo">{logo}</div>
      <p className="pd-idle pd-word" aria-hidden="true">
      <span className="pd-says">{label}</span>
      </p>
      <div className="pd-known">
      <div className="pd-walk" aria-hidden="true">
      <b className="pd-num" />
      </div>
      </div>
      <div className="pd-line" aria-hidden="true">
      <i className="pd-idle pd-flow" />
      <div className="pd-known">
      <i className="pd-to" />
      </div>
      </div>
      <p className="pd-text">
      <span className="pd-says">{label}</span>
      </p>
      </div>
    </div>
  );
}
