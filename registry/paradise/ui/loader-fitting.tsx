// Drawn once, in src/loaders. Written by tools/loaders.ts.
import * as React from "react";
import { Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const CSS = `
.pd-loader-fitting .m{transform-origin:0 0;will-change:transform,opacity}
.pd-loader-fitting .a1{transform:rotate(0deg);animation:pd-loader-fitting-1 calc(3s/var(--l-speed,1)) linear infinite}
.pd-loader-fitting .a2{transform:scaleY(1);animation:pd-loader-fitting-2 calc(3s/var(--l-speed,1)) linear infinite}
.pd-loader-fitting .a3{transform:translateX(0px);animation:pd-loader-fitting-3 calc(3s/var(--l-speed,1)) linear infinite}
.pd-loader-fitting .a4{transform:scaleX(1);animation:pd-loader-fitting-4 calc(3s/var(--l-speed,1)) linear infinite}
.pd-loader-fitting .a5{opacity:1;animation:pd-loader-fitting-5 calc(3s/var(--l-speed,1)) linear infinite}
.pd-loader-fitting .a6{transform:translateY(0px);animation:pd-loader-fitting-6 calc(3s/var(--l-speed,1)) linear infinite}
.pd-loader-fitting .a7{transform:translateY(0px);animation:pd-loader-fitting-7 calc(3s/var(--l-speed,1)) linear infinite}
.pd-loader-fitting .a8{transform:translateX(0px);animation:pd-loader-fitting-8 calc(3s/var(--l-speed,1)) linear infinite}
.pd-loader-fitting .a9{opacity:1;animation:pd-loader-fitting-9 calc(3s/var(--l-speed,1)) linear infinite}
@keyframes pd-loader-fitting-1{0%{transform:rotate(0deg);animation-timing-function:linear}8%{transform:rotate(0deg);animation-timing-function:cubic-bezier(.65,0,.35,1)}22%{transform:rotate(-90deg);animation-timing-function:linear}86%{transform:rotate(-90deg);animation-timing-function:linear}95%{transform:rotate(-90deg);animation-timing-function:linear}95.1%{transform:rotate(0deg);animation-timing-function:linear}100%{transform:rotate(0deg)}}
@keyframes pd-loader-fitting-2{0%{transform:scaleY(.5);animation-timing-function:linear}41%{transform:scaleY(.5);animation-timing-function:cubic-bezier(.65,0,.35,1)}50%{transform:scaleY(1);animation-timing-function:linear}100%{transform:scaleY(1)}}
@keyframes pd-loader-fitting-3{0%{transform:translateX(-48px);animation-timing-function:linear}36%{transform:translateX(-48px);animation-timing-function:cubic-bezier(.65,0,.35,1)}48%{transform:translateX(0px);animation-timing-function:linear}100%{transform:translateX(0px)}}
@keyframes pd-loader-fitting-4{0%{transform:scaleX(.4);animation-timing-function:linear}58%{transform:scaleX(.4);animation-timing-function:cubic-bezier(.34,1.45,.64,1)}72%{transform:scaleX(1);animation-timing-function:linear}80%{transform:scaleX(1);animation-timing-function:linear}95%{transform:scaleX(1);animation-timing-function:linear}95.1%{transform:scaleX(.4);animation-timing-function:linear}100%{transform:scaleX(.4)}}
@keyframes pd-loader-fitting-5{0%{opacity:0;animation-timing-function:linear}50%{opacity:0;animation-timing-function:linear}52%{opacity:1;animation-timing-function:linear}86%{opacity:1;animation-timing-function:linear}95%{opacity:1;animation-timing-function:linear}95.1%{opacity:0;animation-timing-function:linear}100%{opacity:0}}
@keyframes pd-loader-fitting-6{0%{transform:translateY(18px);animation-timing-function:linear}58%{transform:translateY(18px);animation-timing-function:cubic-bezier(.34,1.45,.64,1)}70%{transform:translateY(0px);animation-timing-function:linear}80%{transform:translateY(0px);animation-timing-function:linear}95%{transform:translateY(0px);animation-timing-function:linear}95.1%{transform:translateY(18px);animation-timing-function:linear}100%{transform:translateY(18px)}}
@keyframes pd-loader-fitting-7{0%{transform:translateY(0px);animation-timing-function:linear}8%{transform:translateY(0px);animation-timing-function:cubic-bezier(.65,0,.35,1)}22%{transform:translateY(17px);animation-timing-function:linear}86%{transform:translateY(17px);animation-timing-function:linear}95%{transform:translateY(17px);animation-timing-function:linear}95.1%{transform:translateY(0px);animation-timing-function:linear}100%{transform:translateY(0px)}}
@keyframes pd-loader-fitting-8{0%{transform:translateX(0px);animation-timing-function:linear}8%{transform:translateX(0px);animation-timing-function:cubic-bezier(.65,0,.35,1)}22%{transform:translateX(17px);animation-timing-function:linear}36%{transform:translateX(17px);animation-timing-function:cubic-bezier(.65,0,.35,1)}48%{transform:translateX(0px);animation-timing-function:linear}100%{transform:translateX(0px)}}
@keyframes pd-loader-fitting-9{0%{opacity:1;animation-timing-function:linear}87%{opacity:1;animation-timing-function:cubic-bezier(.65,0,.35,1)}94%{opacity:0;animation-timing-function:linear}95.5%{opacity:0;animation-timing-function:cubic-bezier(.65,0,.35,1)}100%{opacity:1}}
@media (prefers-reduced-motion:reduce){.pd-loader-fitting .m{animation:none}}
`;
/** A straight pipe that becomes an elbow, a tee and a valve. */
export function LoaderFitting(props: Omit<LoaderProps, "value">) {
  const own = `${React.useId().replaceAll(/\W/g, "")}-loader`;
  return (
    <Loader
      name="fitting"
      css={CSS}
      box="-53 -53 106 106"
      tones={["var(--primary)", "var(--primary)", "var(--primary)"]}
      {...props}
    >
      <g className="m a9">
      <g className="m a8">
      <g className="m a7">
      <g transform="rotate(180)">
      <path d="M-10-.1L-10-.1A9.9 9.9 0 0 1-.1-10L30.1-10A9.9 9.9 0 0 1 40-.1L40 .1A9.9 9.9 0 0 1 30.1 10L-.1 10A9.9 9.9 0 0 1-10 .1Z"/>
      </g>
      <g transform="rotate(180)">
      <path d="M35-15L35-15A4 4 0 0 1 39-19L43-19A4 4 0 0 1 47-15L47 15A4 4 0 0 1 43 19L39 19A4 4 0 0 1 35 15Z"/>
      </g>
      <g className="m a1">
      <path d="M-10-.1L-10-.1A9.9 9.9 0 0 1-.1-10L30.1-10A9.9 9.9 0 0 1 40-.1L40 .1A9.9 9.9 0 0 1 30.1 10L-.1 10A9.9 9.9 0 0 1-10 .1Z"/>
      <path d="M35-15L35-15A4 4 0 0 1 39-19L43-19A4 4 0 0 1 47-15L47 15A4 4 0 0 1 43 19L39 19A4 4 0 0 1 35 15Z"/>
      </g>
      <clipPath id={`${own}-c1`}>
      <path d="M-10-30L-10-30L60-30L60 30L-10 30Z"/>
      </clipPath>
      <g clipPath={`url(#${own}-c1)`}>
      <g className="m a3">
      <path d="M-10-.1L-10-.1A9.9 9.9 0 0 1-.1-10L30.1-10A9.9 9.9 0 0 1 40-.1L40 .1A9.9 9.9 0 0 1 30.1 10L-.1 10A9.9 9.9 0 0 1-10 .1Z"/>
      <g transform="translate(41 0)">
      <g className="m a2">
      <g transform="translate(-41 0)">
      <path d="M35-15L35-15A4 4 0 0 1 39-19L43-19A4 4 0 0 1 47-15L47 15A4 4 0 0 1 43 19L39 19A4 4 0 0 1 35 15Z"/>
      </g>
      </g>
      </g>
      </g>
      </g>
      <g className="m a6">
      <g className="m a5">
      <path d="M-4.4-55L-4.4-55A1 1 0 0 1-3.4-56L3.4-56A1 1 0 0 1 4.4-55L4.4-35A1 1 0 0 1 3.4-34L-3.4-34A1 1 0 0 1-4.4-35Z"/>
      <g transform="translate(0 -60)">
      <g className="m a4">
      <g transform="translate(0 60)">
      <path d="M-28-59.6L-28-59.6A5.4 5.4 0 0 1-22.6-65L22.6-65A5.4 5.4 0 0 1 28-59.6L28-59.4A5.4 5.4 0 0 1 22.6-54L-22.6-54A5.4 5.4 0 0 1-28-59.4Z"/>
      </g>
      </g>
      </g>
      </g>
      </g>
      </g>
      </g>
      </g>
    </Loader>
  );
}
