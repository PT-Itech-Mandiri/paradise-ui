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
.pd-loading-welcome .pd-in{position:absolute;inset:0;overflow:hidden;font:400 16px/1.5 var(--font-sans,ui-sans-serif,system-ui,sans-serif);--l-value:calc(var(--p-value,0)/100);--l-rail:color-mix(in oklab,var(--p-foreground) 13%,var(--p-background));--l-accent:var(--p-primary);--l-soft:var(--p-muted-foreground)}
.pd-loading-welcome .pd-in,.pd-loading-welcome .pd-in *{box-sizing:border-box;margin:0}
.pd-loading-welcome .pd-in{display:grid;place-items:center}
.pd-loading-welcome .pd-in .pd-mid{position:relative;display:flex;flex-direction:column;align-items:center;gap:20px}

.pd-loading-welcome .pd-in .pd-bar{width:112px;height:6px;overflow:hidden;border-radius:99px;background:var(--l-rail)}
.pd-loading-welcome .pd-in .pd-bar i{display:block;width:40%;height:100%;border-radius:99px;background:var(--l-accent);transform:translateX(75%);animation:pd-loading-welcome-flow calc(1.4s/var(--l-speed,1)) cubic-bezier(.45,0,.55,1) infinite}
@keyframes pd-loading-welcome-flow{from{transform:translateX(-100%)}to{transform:translateX(250%)}}
.pd-loading-welcome:is([data-value],[data-done]) .pd-in .pd-bar i{width:100%;animation:none;transform:translateX(calc(-100% + 100%*var(--l-value)));transition:transform .4s cubic-bezier(.22,1,.36,1)}
.pd-loading-welcome[data-done] .pd-in{--l-value:1!important;opacity:0;visibility:hidden;pointer-events:none}
.pd-loading-welcome .pd-in .pd-mid{animation:pd-loading-welcome-in .2s ease-out .12s backwards}
@keyframes pd-loading-welcome-in{from{opacity:0}}
.pd-loading-welcome .pd-in{transition:opacity .34s ease-in-out,visibility 0s .34s}
.pd-loading-welcome .pd-in .pd-mid{transition:transform .3s cubic-bezier(.4,0,.8,.5),opacity .3s cubic-bezier(.4,0,.8,.5)}
.pd-loading-welcome[data-done] .pd-in .pd-mid{opacity:0;transform:scale(2.4)}
.pd-loading-welcome .pd-in .pd-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media (prefers-reduced-motion:reduce){.pd-loading-welcome .pd-in *{animation:none!important;transition:none!important}}
.pd-loading-welcome .pd-in .pd-logo{display:grid;place-items:center;height:48px}
.pd-loading-welcome .pd-in .pd-picture{position:absolute;bottom:100%;left:50%;display:grid;place-items:end center;width:160px;height:160px;margin:0 0 12px -80px}
.pd-loading-welcome .pd-in .pd-words{position:absolute;top:100%;left:50%;display:grid;gap:6px;width:min(288px,86cqw);padding-top:18px;text-align:center;transform:translateX(-50%)}
.pd-loading-welcome .pd-in .pd-name{font:700 16px/1.4 var(--font-heading,var(--font-sans,ui-sans-serif,system-ui,sans-serif))}
.pd-loading-welcome .pd-in .pd-text{font-size:14px;line-height:21px;color:var(--l-soft)}
.pd-loading-welcome .pd-in .pd-logo>*{height:100%;width:auto;max-width:100%;min-height:0}
.pd-loading-welcome .pd-in .pd-name:empty{display:none}
`;
/**
 * A picture of yours over the logo, a bar, the name and what is being done.
 * Drawn by a server, it is there before any script has loaded: `loadingDone()` from lib/loading.ts takes it away.
 */
export function LoadingWelcome({
  logo,
  picture,
  name,
  label = "Signing you in",
  value,
  done,
  className,
  style,
}: {
  /** Your logo. It takes the height of its place. */
  logo?: React.ReactNode;
  /** At most 160 pixels high. */
  picture?: React.ReactNode;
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
      className={cn("pd-loading pd-loading-welcome", className)}
      role={done ? undefined : "status"}
      aria-hidden={done || undefined}
      data-done={done ? "" : undefined}
      data-value={value}
      style={{ "--p-value": value === undefined ? undefined : Math.round(value), ...style } as React.CSSProperties}
      suppressHydrationWarning
    >
      <style href="pd-loading-welcome" precedence="paradise">
        {CSS}
      </style>
      <div className="pd-in pd-loading-in">
      <div className="pd-mid">
      <div className="pd-picture">{picture}</div>
      <div className="pd-logo">{logo}</div>
      <div className="pd-bar" aria-hidden="true">
      <i />
      </div>
      <div className="pd-words">
      <p className="pd-name">{name}</p>
      <p className="pd-text">
      <span className="pd-says">{label}</span>
      </p>
      </div>
      </div>
      </div>
    </div>
  );
}
