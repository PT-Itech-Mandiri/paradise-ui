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
.pd-loading-app{--h:var(--h-md,40px);--tone:color-mix(in oklab,var(--p-foreground) 11%,transparent)}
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
.pd-loading-app .pd-says{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
`;
/**
 * The frame of the app in grey, in the sizes of the sidebar and the top bar. When the app is ready it fades into it, and nothing moves.
 * Drawn by a server, it is there before any script has loaded: `loadingDone()` from lib/loading.ts takes it away.
 */
export function LoadingApp({
  label = "Loading",
  done,
  className,
  style,
}: {
  /** What is being done. A screen reader says it. */
  label?: string;
  /** The app is ready: the screen fades into it and lets clicks through. */
  done?: boolean;
  className?: string;
  /** For a part of the page: `{ position: "absolute" }` in a parent that is relative. */
  style?: React.CSSProperties;
}) {
  return (
    <div
      id="pd-loading"
      className={cn("pd-loading pd-loading-app", className)}
      role={done ? undefined : "status"}
      aria-hidden={done || undefined}
      data-done={done ? "" : undefined}
      style={style}
      suppressHydrationWarning
    >
      <style href="pd-loading-app" precedence="paradise">
        {CSS}
      </style>
      <p className="pd-says">{label}</p>
      <div className="pd-in pd-loading-in" aria-hidden="true">
      <div className="pd-side">
      <div className="pd-head pd-breath">
      <b style={{ width: "32px" }} />
      <b style={{ width: "112px" }} />
      </div>
      <div className="pd-item">
      <b style={{ width: "20px", flex: "none" }} />
      <b style={{ width: "84px" }} />
      </div>
      <div className="pd-item">
      <b style={{ width: "20px", flex: "none" }} />
      <b style={{ width: "64px" }} />
      </div>
      <div className="pd-item">
      <b style={{ width: "20px", flex: "none" }} />
      <b style={{ width: "104px" }} />
      </div>
      <div className="pd-item">
      <b style={{ width: "20px", flex: "none" }} />
      <b style={{ width: "72px" }} />
      </div>
      <div className="pd-item">
      <b style={{ width: "20px", flex: "none" }} />
      <b style={{ width: "92px" }} />
      </div>
      </div>
      <div className="pd-main">
      <div className="pd-top pd-breath">
      <b style={{ width: "28px" }} />
      <b style={{ width: "140px" }} />
      <b style={{ width: "28px", marginLeft: "auto" }} />
      </div>
      <div className="pd-page">
      <div className="pd-title pd-breath">
      <b style={{ width: "min(220px,60%)" }} />
      <b style={{ width: "min(320px,80%)" }} />
      </div>
      <div className="pd-list">
      <div className="pd-row">
      <b className="pd-breath" style={{ width: "46%" }} />
      <b className="pd-breath" style={{ width: "62%" }} />
      <b className="pd-breath" />
      <b className="pd-breath" />
      </div>
      <div className="pd-row">
      <b className="pd-breath" style={{ width: "58%" }} />
      <b className="pd-breath" style={{ width: "48%" }} />
      <b className="pd-breath" />
      <b className="pd-breath" />
      </div>
      <div className="pd-row">
      <b className="pd-breath" style={{ width: "38%" }} />
      <b className="pd-breath" style={{ width: "70%" }} />
      <b className="pd-breath" />
      <b className="pd-breath" />
      </div>
      <div className="pd-row">
      <b className="pd-breath" style={{ width: "52%" }} />
      <b className="pd-breath" style={{ width: "56%" }} />
      <b className="pd-breath" />
      <b className="pd-breath" />
      </div>
      <div className="pd-row">
      <b className="pd-breath" style={{ width: "44%" }} />
      <b className="pd-breath" style={{ width: "40%" }} />
      <b className="pd-breath" />
      <b className="pd-breath" />
      </div>
      <div className="pd-row">
      <b className="pd-breath" style={{ width: "60%" }} />
      <b className="pd-breath" style={{ width: "64%" }} />
      <b className="pd-breath" />
      <b className="pd-breath" />
      </div>
      <div className="pd-row">
      <b className="pd-breath" style={{ width: "36%" }} />
      <b className="pd-breath" style={{ width: "52%" }} />
      <b className="pd-breath" />
      <b className="pd-breath" />
      </div>
      </div>
      </div>
      </div>
      </div>
    </div>
  );
}
