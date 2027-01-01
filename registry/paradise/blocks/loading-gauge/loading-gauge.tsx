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
.pd-loading-gauge .pd-in{position:absolute;inset:0;overflow:hidden;font:400 16px/1.5 var(--font-sans,ui-sans-serif,system-ui,sans-serif);--l-value:calc(var(--p-value,0)/100);--l-rail:color-mix(in oklab,var(--p-foreground) 13%,var(--p-background));--l-rail-soft:color-mix(in oklab,var(--p-foreground) 7%,var(--p-background));--l-red:var(--p-primary);--l-yellow:var(--pd-yellow,#f5c400);--l-yellow-low:color-mix(in oklab,var(--pd-yellow,#f5c400) 82%,black);--l-ink:var(--p-foreground);--l-soft:var(--p-muted-foreground)}
.pd-loading-gauge[data-done]{transition-delay:.32s,.6s}
.pd-loading-gauge .pd-in,.pd-loading-gauge .pd-in *{box-sizing:border-box;margin:0}
.pd-loading-gauge .pd-in{container-type:size;transition:opacity .22s ease-out .38s,visibility 0s .6s}
.pd-loading-gauge[data-done] .pd-in{--l-value:1!important;opacity:0;visibility:hidden;pointer-events:none}
.pd-loading-gauge .pd-in svg{display:block;overflow:visible}
.pd-loading-gauge .pd-in .pd-idle,.pd-loading-gauge .pd-in .pd-known{transition:opacity .25s,visibility .25s}
.pd-loading-gauge:not([data-value],[data-done]) .pd-in .pd-known,.pd-loading-gauge:is([data-value],[data-done]) .pd-in .pd-idle{opacity:0;visibility:hidden}
.pd-loading-gauge .pd-in .pd-num::before{counter-reset:n calc(var(--l-value)*100);content:counter(n)}
.pd-loading-gauge .pd-in{--r:min(47cqw,82cqh);--mid:50cqw;--from:-90;--span:180;--part:.5}
@container (max-aspect-ratio:1/1){.pd-loading-gauge .pd-in>*{--r:min(90cqw,64cqh);--mid:0cqw;--from:0;--span:90;--part:.25}}
.pd-loading-gauge .pd-in .pd-words{position:absolute;left:clamp(24px,4.5cqw,64px);top:clamp(28px,7cqh,64px);width:min(330px,80cqw)}
.pd-loading-gauge .pd-in .pd-name{color:var(--l-soft);font-weight:600;letter-spacing:-.02em}
.pd-loading-gauge .pd-in .pd-text{margin-top:6px;font:800 clamp(32px,5.4cqmin,46px)/1.04 var(--font-heading,var(--font-sans,ui-sans-serif,system-ui,sans-serif));letter-spacing:-.015em;}
.pd-loading-gauge .pd-in .pd-dial{position:absolute;left:calc(var(--mid) - var(--r));top:calc(100cqh - var(--r));width:calc(var(--r)*2);height:calc(var(--r)*2);transition:transform .45s cubic-bezier(.5,0,.75,0) .15s}
.pd-loading-gauge .pd-in .pd-plate{fill:var(--l-rail-soft)}
.pd-loading-gauge .pd-in .pd-rail,.pd-loading-gauge .pd-in .pd-to,.pd-loading-gauge .pd-in .pd-lit path{fill:none;stroke-width:13}
.pd-loading-gauge .pd-in .pd-rail{stroke:var(--l-rail)}
.pd-loading-gauge .pd-in .pd-to,.pd-loading-gauge .pd-in .pd-lit path{stroke:var(--l-red)}
.pd-loading-gauge .pd-in .pd-gaps{stroke:var(--l-rail-soft);stroke-width:1.5}
.pd-loading-gauge .pd-in .pd-ticks{stroke:var(--l-soft);stroke-width:.7}
.pd-loading-gauge .pd-in .pd-marks{fill:var(--l-soft);font:800 7.8px var(--font-heading,var(--font-sans,ui-sans-serif,system-ui,sans-serif))}
.pd-loading-gauge .pd-in .pd-marks text{transform:rotate(calc((var(--from) + var(--span)*var(--n)/5)*1deg))}
.pd-loading-gauge .pd-in .pd-marks text:nth-child(1){--n:1}
.pd-loading-gauge .pd-in .pd-marks text:nth-child(2){--n:2}
.pd-loading-gauge .pd-in .pd-marks text:nth-child(3){--n:3}
.pd-loading-gauge .pd-in .pd-marks text:nth-child(4){--n:4}
.pd-loading-gauge .pd-in .pd-from{transform:rotate(calc(var(--from)*1deg))}
.pd-loading-gauge .pd-in .pd-to{stroke-dashoffset:calc(1 - var(--l-value)*var(--part));transition:stroke-dashoffset .4s cubic-bezier(.22,1,.36,1)}
.pd-loading-gauge .pd-in .pd-needle{fill:var(--l-ink)}
.pd-loading-gauge .pd-in .pd-shade{fill:var(--l-soft)}
.pd-loading-gauge .pd-in .pd-at{transform:rotate(calc((var(--from) + var(--span)*var(--l-value))*1deg));transition:transform .4s cubic-bezier(.22,1,.36,1)}
.pd-loading-gauge .pd-in .pd-go{transform:rotate(38deg);animation:pd-loading-gauge-go calc(2.4s/var(--l-speed,1)) cubic-bezier(.35,.5,.65,.5) infinite}
@keyframes pd-loading-gauge-go{from{transform:rotate(-90deg)}to{transform:rotate(90deg)}}
.pd-loading-gauge .pd-in .pd-hub{fill:var(--l-yellow)}
.pd-loading-gauge .pd-in .pd-hub-low{fill:var(--l-yellow-low)}
.pd-loading-gauge .pd-in .pd-read{position:absolute;left:var(--mid);bottom:0;width:calc(var(--r)*.76);height:calc(var(--r)*.38);margin-left:calc(var(--r)*-.38);color:#261c1b;transition:transform .45s cubic-bezier(.5,0,.75,0) .15s}
.pd-loading-gauge .pd-in .pd-read>*{position:absolute;inset:0;display:grid;place-content:center}
.pd-loading-gauge .pd-in .pd-read .pd-logo{height:calc(var(--r)*.19);margin-top:calc(var(--r)*.05)}
.pd-loading-gauge .pd-in .pd-read b{grid-auto-flow:column;align-items:start;padding-top:calc(var(--r)*.05);font:800 calc(var(--r)*.19)/1 var(--font-heading,var(--font-sans,ui-sans-serif,system-ui,sans-serif));letter-spacing:-.05em;font-variant-numeric:tabular-nums}
.pd-loading-gauge .pd-in small{font-size:.42em;letter-spacing:0;padding:.14em 0 0 .1em}
.pd-loading-gauge .pd-in .pd-more{display:none}
@container (max-aspect-ratio:1/1){.pd-loading-gauge .pd-in .pd-more{display:inline}.pd-loading-gauge .pd-in .pd-read{left:0;margin:0;width:calc(var(--r)*.36)}.pd-loading-gauge .pd-in .pd-read b{font-size:calc(var(--r)*.155)}}
.pd-loading-gauge[data-done] .pd-in .pd-dial,.pd-loading-gauge[data-done] .pd-in .pd-read{transform:translateY(calc(var(--r)*1.1))}
@media (prefers-reduced-motion:reduce){.pd-loading-gauge .pd-in *{animation:none!important;transition:none!important}}
.pd-loading-gauge .pd-in .pd-logo>*{height:100%;width:auto;max-width:100%;min-height:0}
.pd-loading-gauge .pd-in .pd-name:empty{display:none}
`;
/**
 * A gauge as wide as the screen that points at the value. On a phone a quarter of it stands in the corner.
 * Drawn by a server, it is there before any script has loaded: `loadingDone()` from lib/loading.ts takes it away.
 */
export function LoadingGauge({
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
      className={cn("pd-loading pd-loading-gauge", className)}
      role={done ? undefined : "status"}
      aria-hidden={done || undefined}
      data-done={done ? "" : undefined}
      data-value={value}
      style={{ "--p-value": value === undefined ? undefined : Math.round(value), ...style } as React.CSSProperties}
      suppressHydrationWarning
    >
      <style href="pd-loading-gauge" precedence="paradise">
        {CSS}
      </style>
      <div className="pd-in pd-loading-in">
      <div className="pd-words">
      <p className="pd-name">{name}</p>
      <p className="pd-text">
      <span className="pd-says">{label}</span>
      </p>
      </div>
      <svg className="pd-dial" viewBox="-100 -100 200 200" aria-hidden="true">
      <circle r="98" className="pd-plate"/>
      <circle r="66" className="pd-rail"/>
      <g className="pd-known pd-from">
      <path className="pd-to" pathLength="1" strokeDasharray="1 1" d="M0-66A66 66 0 1 1-.01-66"/>
      </g>
      <g className="pd-idle">
      <g className="pd-go">
      <g className="pd-lit">
      <path d="M-10.32 -65.19A66 66 0 0 1 0 -66" opacity="1"/>
      <path d="M-20.4 -62.77A66 66 0 0 1 -10.32 -65.19" opacity=".9"/>
      <path d="M-29.96 -58.81A66 66 0 0 1 -20.4 -62.77" opacity=".8"/>
      <path d="M-38.79 -53.4A66 66 0 0 1 -29.96 -58.81" opacity=".7"/>
      <path d="M-46.67 -46.67A66 66 0 0 1 -38.79 -53.4" opacity=".6"/>
      <path d="M-53.4 -38.79A66 66 0 0 1 -46.67 -46.67" opacity=".5"/>
      <path d="M-58.81 -29.96A66 66 0 0 1 -53.4 -38.79" opacity=".4"/>
      <path d="M-62.77 -20.4A66 66 0 0 1 -58.81 -29.96" opacity=".3"/>
      <path d="M-65.19 -10.32A66 66 0 0 1 -62.77 -20.4" opacity=".2"/>
      <path d="M-66 0A66 66 0 0 1 -65.19 -10.32" opacity=".1"/>
      </g>
      <g transform="rotate(180)">
      <g className="pd-lit">
      <path d="M-10.32 -65.19A66 66 0 0 1 0 -66" opacity="1"/>
      <path d="M-20.4 -62.77A66 66 0 0 1 -10.32 -65.19" opacity=".9"/>
      <path d="M-29.96 -58.81A66 66 0 0 1 -20.4 -62.77" opacity=".8"/>
      <path d="M-38.79 -53.4A66 66 0 0 1 -29.96 -58.81" opacity=".7"/>
      <path d="M-46.67 -46.67A66 66 0 0 1 -38.79 -53.4" opacity=".6"/>
      <path d="M-53.4 -38.79A66 66 0 0 1 -46.67 -46.67" opacity=".5"/>
      <path d="M-58.81 -29.96A66 66 0 0 1 -53.4 -38.79" opacity=".4"/>
      <path d="M-62.77 -20.4A66 66 0 0 1 -58.81 -29.96" opacity=".3"/>
      <path d="M-65.19 -10.32A66 66 0 0 1 -62.77 -20.4" opacity=".2"/>
      <path d="M-66 0A66 66 0 0 1 -65.19 -10.32" opacity=".1"/>
      </g>
      </g>
      <g className="pd-more" transform="rotate(90)">
      <g className="pd-lit">
      <path d="M-10.32 -65.19A66 66 0 0 1 0 -66" opacity="1"/>
      <path d="M-20.4 -62.77A66 66 0 0 1 -10.32 -65.19" opacity=".9"/>
      <path d="M-29.96 -58.81A66 66 0 0 1 -20.4 -62.77" opacity=".8"/>
      <path d="M-38.79 -53.4A66 66 0 0 1 -29.96 -58.81" opacity=".7"/>
      <path d="M-46.67 -46.67A66 66 0 0 1 -38.79 -53.4" opacity=".6"/>
      <path d="M-53.4 -38.79A66 66 0 0 1 -46.67 -46.67" opacity=".5"/>
      <path d="M-58.81 -29.96A66 66 0 0 1 -53.4 -38.79" opacity=".4"/>
      <path d="M-62.77 -20.4A66 66 0 0 1 -58.81 -29.96" opacity=".3"/>
      <path d="M-65.19 -10.32A66 66 0 0 1 -62.77 -20.4" opacity=".2"/>
      <path d="M-66 0A66 66 0 0 1 -65.19 -10.32" opacity=".1"/>
      </g>
      <g transform="rotate(180)">
      <g className="pd-lit">
      <path d="M-10.32 -65.19A66 66 0 0 1 0 -66" opacity="1"/>
      <path d="M-20.4 -62.77A66 66 0 0 1 -10.32 -65.19" opacity=".9"/>
      <path d="M-29.96 -58.81A66 66 0 0 1 -20.4 -62.77" opacity=".8"/>
      <path d="M-38.79 -53.4A66 66 0 0 1 -29.96 -58.81" opacity=".7"/>
      <path d="M-46.67 -46.67A66 66 0 0 1 -38.79 -53.4" opacity=".6"/>
      <path d="M-53.4 -38.79A66 66 0 0 1 -46.67 -46.67" opacity=".5"/>
      <path d="M-58.81 -29.96A66 66 0 0 1 -53.4 -38.79" opacity=".4"/>
      <path d="M-62.77 -20.4A66 66 0 0 1 -58.81 -29.96" opacity=".3"/>
      <path d="M-65.19 -10.32A66 66 0 0 1 -62.77 -20.4" opacity=".2"/>
      <path d="M-66 0A66 66 0 0 1 -65.19 -10.32" opacity=".1"/>
      </g>
      </g>
      </g>
      </g>
      </g>
      <path className="pd-gaps" d="M0 -58L0 -74M9.07 -57.29L11.58 -73.09M17.92 -55.16L22.87 -70.38M26.33 -51.68L33.6 -65.93M34.09 -46.92L43.5 -59.87M41.01 -41.01L52.33 -52.33M46.92 -34.09L59.87 -43.5M51.68 -26.33L65.93 -33.6M55.16 -17.92L70.38 -22.87M57.29 -9.07L73.09 -11.58M58 0L74 0M57.29 9.07L73.09 11.58M55.16 17.92L70.38 22.87M51.68 26.33L65.93 33.6M46.92 34.09L59.87 43.5M41.01 41.01L52.33 52.33M34.09 46.92L43.5 59.87M26.33 51.68L33.6 65.93M17.92 55.16L22.87 70.38M9.07 57.29L11.58 73.09M0 58L0 74M-9.07 57.29L-11.58 73.09M-17.92 55.16L-22.87 70.38M-26.33 51.68L-33.6 65.93M-34.09 46.92L-43.5 59.87M-41.01 41.01L-52.33 52.33M-46.92 34.09L-59.87 43.5M-51.68 26.33L-65.93 33.6M-55.16 17.92L-70.38 22.87M-57.29 9.07L-73.09 11.58M-58 0L-74 0M-57.29 -9.07L-73.09 -11.58M-55.16 -17.92L-70.38 -22.87M-51.68 -26.33L-65.93 -33.6M-46.92 -34.09L-59.87 -43.5M-41.01 -41.01L-52.33 -52.33M-34.09 -46.92L-43.5 -59.87M-26.33 -51.68L-33.6 -65.93M-17.92 -55.16L-22.87 -70.38M-9.07 -57.29L-11.58 -73.09"/>
      <path className="pd-ticks" d="M0 -76.5L0 -80.5M11.97 -75.56L12.59 -79.51M23.64 -72.76L24.88 -76.56M34.73 -68.16L36.55 -71.73M44.97 -61.89L47.32 -65.13M54.09 -54.09L56.92 -56.92M61.89 -44.97L65.13 -47.32M68.16 -34.73L71.73 -36.55M72.76 -23.64L76.56 -24.88M75.56 -11.97L79.51 -12.59M76.5 0L80.5 0M75.56 11.97L79.51 12.59M72.76 23.64L76.56 24.88M68.16 34.73L71.73 36.55M61.89 44.97L65.13 47.32M54.09 54.09L56.92 56.92M44.97 61.89L47.32 65.13M34.73 68.16L36.55 71.73M23.64 72.76L24.88 76.56M11.97 75.56L12.59 79.51M0 76.5L0 80.5M-11.97 75.56L-12.59 79.51M-23.64 72.76L-24.88 76.56M-34.73 68.16L-36.55 71.73M-44.97 61.89L-47.32 65.13M-54.09 54.09L-56.92 56.92M-61.89 44.97L-65.13 47.32M-68.16 34.73L-71.73 36.55M-72.76 23.64L-76.56 24.88M-75.56 11.97L-79.51 12.59M-76.5 0L-80.5 0M-75.56 -11.97L-79.51 -12.59M-72.76 -23.64L-76.56 -24.88M-68.16 -34.73L-71.73 -36.55M-61.89 -44.97L-65.13 -47.32M-54.09 -54.09L-56.92 -56.92M-44.97 -61.89L-47.32 -65.13M-34.73 -68.16L-36.55 -71.73M-23.64 -72.76L-24.88 -76.56M-11.97 -75.56L-12.59 -79.51"/>
      <g className="pd-marks">
      <text y="-84.5" textAnchor="middle">20</text>
      <text y="-84.5" textAnchor="middle">40</text>
      <text y="-84.5" textAnchor="middle">60</text>
      <text y="-84.5" textAnchor="middle">80</text>
      </g>
      <g className="pd-idle">
      <g className="pd-go">
      <path className="pd-needle" d="M-2.6-34 0-75 2.6-34z"/>
      <path className="pd-shade" d="M0-34V-75L2.6-34z"/>
      <g transform="rotate(180)">
      <path className="pd-needle" d="M-2.6-34 0-75 2.6-34z"/>
      <path className="pd-shade" d="M0-34V-75L2.6-34z"/>
      </g>
      <g className="pd-more" transform="rotate(90)">
      <path className="pd-needle" d="M-2.6-34 0-75 2.6-34z"/>
      <path className="pd-shade" d="M0-34V-75L2.6-34z"/>
      <g transform="rotate(180)">
      <path className="pd-needle" d="M-2.6-34 0-75 2.6-34z"/>
      <path className="pd-shade" d="M0-34V-75L2.6-34z"/>
      </g>
      </g>
      </g>
      </g>
      <g className="pd-known">
      <g className="pd-at">
      <path className="pd-needle" d="M-2.6-34 0-75 2.6-34z"/>
      <path className="pd-shade" d="M0-34V-75L2.6-34z"/>
      </g>
      </g>
      <circle r="41" className="pd-hub-low"/>
      <circle r="38" className="pd-hub"/>
      </svg>
      <div className="pd-read" aria-hidden="true">
      <span className="pd-idle">
      <div className="pd-logo">{logo}</div>
      </span>
      <b className="pd-known">
      <span className="pd-num" />
      <small>%</small>
      </b>
      </div>
      </div>
    </div>
  );
}
