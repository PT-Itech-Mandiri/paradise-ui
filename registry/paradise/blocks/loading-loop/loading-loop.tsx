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
.pd-loading-loop .pd-in{position:absolute;inset:0;overflow:hidden;font:400 16px/1.5 var(--font-sans,ui-sans-serif,system-ui,sans-serif);--l-value:calc(var(--p-value,0)/100);--l-ground:var(--p-background);--l-red:var(--p-primary);--l-yellow:var(--pd-yellow,#f5c400);--l-teal:var(--success,#1fa3a0);--l-steel:color-mix(in oklab,var(--p-muted-foreground) 48%,var(--p-background));--l-steel-low:color-mix(in oklab,var(--p-muted-foreground) 68%,var(--p-background));--l-ink:var(--p-foreground);--l-soft:var(--p-muted-foreground)}
.pd-loading-loop[data-done]{transition-delay:.32s,.6s}
.pd-loading-loop .pd-in,.pd-loading-loop .pd-in *{box-sizing:border-box;margin:0}
.pd-loading-loop .pd-in{container-type:size;transition:opacity .22s ease-out .38s,visibility 0s .6s}
.pd-loading-loop[data-done] .pd-in{--l-value:1!important;opacity:0;visibility:hidden;pointer-events:none}
.pd-loading-loop .pd-in svg{display:block;overflow:visible}
.pd-loading-loop .pd-in .pd-idle,.pd-loading-loop .pd-in .pd-known{transition:opacity .25s,visibility .25s}
.pd-loading-loop:not([data-value],[data-done]) .pd-in .pd-known,.pd-loading-loop:is([data-value],[data-done]) .pd-in .pd-idle{opacity:0;visibility:hidden}
.pd-loading-loop .pd-in .pd-num::before{counter-reset:n calc(var(--l-value)*100);content:counter(n)}
.pd-loading-loop .pd-in{display:grid;place-content:center;justify-items:center;gap:min(5cqh,36px)}
.pd-loading-loop .pd-in .pd-pic{position:relative;width:min(100cqw,88cqh,860px)}
.pd-loading-loop .pd-in .pd-wall{stroke:var(--l-steel);stroke-width:36}
.pd-loading-loop .pd-in .pd-wall.pd-low{stroke:var(--l-steel-low);transform:translateY(4px)}
.pd-loading-loop .pd-in .pd-bore{stroke:var(--l-ground);stroke-width:24}
.pd-loading-loop .pd-in .pd-joints{fill:var(--l-steel-low)}
.pd-loading-loop .pd-in .pd-fill{stroke:var(--l-red);stroke-width:24}
.pd-loading-loop .pd-in .pd-to{stroke-dashoffset:calc(1 - var(--l-value));transition:stroke-dashoffset .4s cubic-bezier(.22,1,.36,1)}
.pd-loading-loop .pd-in .pd-out{stroke-dashoffset:1.02;transition:stroke-dashoffset .3s cubic-bezier(.4,0,.8,.6) .22s}
.pd-loading-loop[data-done] .pd-in .pd-out{stroke-dashoffset:0}
.pd-loading-loop .pd-in .pd-ball{stroke:var(--l-yellow);stroke-width:21;stroke-linecap:round}
.pd-loading-loop .pd-in .pd-lead{stroke-width:24.6;stroke-dashoffset:calc(-1*var(--l-value));transition:stroke-dashoffset .4s cubic-bezier(.22,1,.36,1),opacity .06s .19s}
.pd-loading-loop[data-done] .pd-in .pd-lead{opacity:0}
.pd-loading-loop .pd-in .pd-idle .pd-ball{animation:pd-loading-loop-ball calc(7s/var(--l-speed,1)) linear infinite}
.pd-loading-loop .pd-in .pd-idle .pd-ball:nth-child(1){stroke:var(--l-yellow);stroke-dashoffset:-.26;animation-delay:calc(-0s/var(--l-speed,1))}
.pd-loading-loop .pd-in .pd-idle .pd-ball:nth-child(2){stroke:var(--l-red);stroke-dashoffset:-.33;animation-delay:calc(-.88s/var(--l-speed,1))}
.pd-loading-loop .pd-in .pd-idle .pd-ball:nth-child(3){stroke:var(--l-teal);stroke-dashoffset:-.39;animation-delay:calc(-1.75s/var(--l-speed,1))}
.pd-loading-loop .pd-in .pd-idle .pd-ball:nth-child(4){stroke:var(--l-yellow);stroke-dashoffset:-.46;animation-delay:calc(-2.63s/var(--l-speed,1))}
.pd-loading-loop .pd-in .pd-idle .pd-ball:nth-child(5){stroke:var(--l-red);stroke-dashoffset:-.52;animation-delay:calc(-3.5s/var(--l-speed,1))}
.pd-loading-loop .pd-in .pd-idle .pd-ball:nth-child(6){stroke:var(--l-teal);stroke-dashoffset:-.59;animation-delay:calc(-4.38s/var(--l-speed,1))}
.pd-loading-loop .pd-in .pd-idle .pd-ball:nth-child(7){stroke:var(--l-yellow);stroke-dashoffset:-.66;animation-delay:calc(-5.25s/var(--l-speed,1))}
.pd-loading-loop .pd-in .pd-idle .pd-ball:nth-child(8){stroke:var(--l-red);stroke-dashoffset:-.72;animation-delay:calc(-6.13s/var(--l-speed,1))}
@keyframes pd-loading-loop-ball{0%{stroke-dashoffset:0}3.13%{stroke-dashoffset:-.0208}6.25%{stroke-dashoffset:-.0417}9.38%{stroke-dashoffset:-.0617}12.5%{stroke-dashoffset:-.0825}15.63%{stroke-dashoffset:-.1033}18.75%{stroke-dashoffset:-.1233}21.88%{stroke-dashoffset:-.1442}25%{stroke-dashoffset:-.165}28.13%{stroke-dashoffset:-.185}31.25%{stroke-dashoffset:-.2058}34.38%{stroke-dashoffset:-.2267}37.5%{stroke-dashoffset:-.2475}40.63%{stroke-dashoffset:-.2758}43.75%{stroke-dashoffset:-.3125}46.88%{stroke-dashoffset:-.3575}50%{stroke-dashoffset:-.4042}53.13%{stroke-dashoffset:-.45}56.25%{stroke-dashoffset:-.4883}59.38%{stroke-dashoffset:-.52}62.5%{stroke-dashoffset:-.55}65.63%{stroke-dashoffset:-.5867}68.75%{stroke-dashoffset:-.63}71.88%{stroke-dashoffset:-.6767}75%{stroke-dashoffset:-.7225}78.13%{stroke-dashoffset:-.7617}81.25%{stroke-dashoffset:-.7958}84.38%{stroke-dashoffset:-.83}87.5%{stroke-dashoffset:-.8642}90.63%{stroke-dashoffset:-.8983}93.75%{stroke-dashoffset:-.9325}96.88%{stroke-dashoffset:-.9667}100%{stroke-dashoffset:-1}}
.pd-loading-loop .pd-in .pd-words{text-align:center}
.pd-loading-loop .pd-in .pd-name{font:800 24px/1.2 var(--font-heading,var(--font-sans,ui-sans-serif,system-ui,sans-serif));letter-spacing:-.01em;}
.pd-loading-loop .pd-in .pd-text{position:relative;margin-top:6px;color:var(--l-soft)}
.pd-loading-loop .pd-in .pd-pct{position:absolute;left:0;right:0;top:100%;padding-top:8px;color:var(--l-ink);font:800 28px/1 var(--font-heading,var(--font-sans,ui-sans-serif,system-ui,sans-serif));letter-spacing:-.02em;font-variant-numeric:tabular-nums}
@media (prefers-reduced-motion:reduce){.pd-loading-loop .pd-in *{animation:none!important;transition:none!important}}
.pd-loading-loop .pd-in .pd-logo{display:grid;place-items:center;position:absolute;left:46.2%;top:51.2%;width:9.2%;height:13.8%}
.pd-loading-loop .pd-in .pd-logo>*{height:100%;width:auto;max-width:100%;min-height:0}
.pd-loading-loop .pd-in .pd-name:empty{display:none}
`;
/**
 * Balls roll through a pipe with a loop in it, quick downhill and slow over the top.
 * Drawn by a server, it is there before any script has loaded: `loadingDone()` from lib/loading.ts takes it away.
 */
export function LoadingLoop({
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
      className={cn("pd-loading pd-loading-loop", className)}
      role={done ? undefined : "status"}
      aria-hidden={done || undefined}
      data-done={done ? "" : undefined}
      data-value={value}
      style={{ "--p-value": value === undefined ? undefined : Math.round(value), ...style } as React.CSSProperties}
      suppressHydrationWarning
    >
      <style href="pd-loading-loop" precedence="paradise">
        {CSS}
      </style>
      <div className="pd-in pd-loading-in">
      <div className="pd-pic">
      <svg viewBox="0 0 480 320" fill="none" aria-hidden="true">
      <path className="pd-wall pd-low" d="M-3000 54H56a32 32 0 0 1 32 32V230a32 32 0 0 0 32 32H244a76 76 0 0 0 0-152a76 76 0 0 0 0 152H360a32 32 0 0 0 32-32V174a32 32 0 0 1 32-32H480H3480"/>
      <path className="pd-wall" d="M-3000 54H56a32 32 0 0 1 32 32V230a32 32 0 0 0 32 32H244a76 76 0 0 0 0-152a76 76 0 0 0 0 152H360a32 32 0 0 0 32-32V174a32 32 0 0 1 32-32H480H3480"/>
      <path className="pd-bore" d="M-3000 54H56a32 32 0 0 1 32 32V230a32 32 0 0 0 32 32H244a76 76 0 0 0 0-152a76 76 0 0 0 0 152H360a32 32 0 0 0 32-32V174a32 32 0 0 1 32-32H480H3480"/>
      <g className="pd-known">
      <path className="pd-fill" d="M-3000 54H0"/>
      <path className="pd-fill pd-to" pathLength="1" strokeDasharray="1 1" d="M0 54H56a32 32 0 0 1 32 32V230a32 32 0 0 0 32 32H244a76 76 0 0 0 0-152a76 76 0 0 0 0 152H360a32 32 0 0 0 32-32V174a32 32 0 0 1 32-32H480"/>
      <path className="pd-fill pd-out" pathLength="1" strokeDasharray="1 1" d="M430 142H1480"/>
      <path className="pd-ball pd-lead" pathLength="1" strokeDasharray="0 2" d="M0 54H56a32 32 0 0 1 32 32V230a32 32 0 0 0 32 32H244a76 76 0 0 0 0-152a76 76 0 0 0 0 152H360a32 32 0 0 0 32-32V174a32 32 0 0 1 32-32H480"/>
      </g>
      <g className="pd-idle">
      <path className="pd-ball" pathLength="1" strokeDasharray="0 2" d="M-420 54H56a32 32 0 0 1 32 32V230a32 32 0 0 0 32 32H244a76 76 0 0 0 0-152a76 76 0 0 0 0 152H360a32 32 0 0 0 32-32V174a32 32 0 0 1 32-32H480H900"/>
      <path className="pd-ball" pathLength="1" strokeDasharray="0 2" d="M-420 54H56a32 32 0 0 1 32 32V230a32 32 0 0 0 32 32H244a76 76 0 0 0 0-152a76 76 0 0 0 0 152H360a32 32 0 0 0 32-32V174a32 32 0 0 1 32-32H480H900"/>
      <path className="pd-ball" pathLength="1" strokeDasharray="0 2" d="M-420 54H56a32 32 0 0 1 32 32V230a32 32 0 0 0 32 32H244a76 76 0 0 0 0-152a76 76 0 0 0 0 152H360a32 32 0 0 0 32-32V174a32 32 0 0 1 32-32H480H900"/>
      <path className="pd-ball" pathLength="1" strokeDasharray="0 2" d="M-420 54H56a32 32 0 0 1 32 32V230a32 32 0 0 0 32 32H244a76 76 0 0 0 0-152a76 76 0 0 0 0 152H360a32 32 0 0 0 32-32V174a32 32 0 0 1 32-32H480H900"/>
      <path className="pd-ball" pathLength="1" strokeDasharray="0 2" d="M-420 54H56a32 32 0 0 1 32 32V230a32 32 0 0 0 32 32H244a76 76 0 0 0 0-152a76 76 0 0 0 0 152H360a32 32 0 0 0 32-32V174a32 32 0 0 1 32-32H480H900"/>
      <path className="pd-ball" pathLength="1" strokeDasharray="0 2" d="M-420 54H56a32 32 0 0 1 32 32V230a32 32 0 0 0 32 32H244a76 76 0 0 0 0-152a76 76 0 0 0 0 152H360a32 32 0 0 0 32-32V174a32 32 0 0 1 32-32H480H900"/>
      <path className="pd-ball" pathLength="1" strokeDasharray="0 2" d="M-420 54H56a32 32 0 0 1 32 32V230a32 32 0 0 0 32 32H244a76 76 0 0 0 0-152a76 76 0 0 0 0 152H360a32 32 0 0 0 32-32V174a32 32 0 0 1 32-32H480H900"/>
      <path className="pd-ball" pathLength="1" strokeDasharray="0 2" d="M-420 54H56a32 32 0 0 1 32 32V230a32 32 0 0 0 32 32H244a76 76 0 0 0 0-152a76 76 0 0 0 0 152H360a32 32 0 0 0 32-32V174a32 32 0 0 1 32-32H480H900"/>
      </g>
      <g className="pd-joints">
      <rect x="14" y="27" width="12" height="54" rx="3.5"/>
      <rect x="61" y="152" width="54" height="12" rx="3.5"/>
      <rect x="174" y="235" width="12" height="54" rx="3.5"/>
      <rect x="302" y="235" width="12" height="54" rx="3.5"/>
      <rect x="365" y="196" width="54" height="12" rx="3.5"/>
      <rect x="454" y="115" width="12" height="54" rx="3.5"/>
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
