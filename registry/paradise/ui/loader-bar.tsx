// Drawn once, in shared/loaders. Written by tools/loaders.ts.
import * as React from "react";
import { Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const CSS = `
.pd-loader-bar .m{transform-origin:0 0;will-change:transform,opacity}
.pd-loader-bar .a1{transform:translateX(-30px);animation:pd-loader-bar-1 calc(1.6s/var(--l-speed,1)) linear infinite}
@keyframes pd-loader-bar-1{0%{transform:translateX(-82px);animation-timing-function:cubic-bezier(.65,0,.35,1)}100%{transform:translateX(82px)}}
@media (prefers-reduced-motion:reduce){.pd-loader-bar .m{animation:none}}
.pd-loader-bar[data-value] .flow{animation:none;transform:translateX(calc(-82px + 82px*var(--l-value)));transition:transform .4s cubic-bezier(.22,1,.36,1)}
`;
/** A length of pipe with flow in it, or one that fills up to a value. */
export function LoaderBar(props: LoaderProps) {
  const own = `${React.useId().replaceAll(/\W/g, "")}-loader`;
  return (
    <Loader
      name="bar"
      css={CSS}
      box="-50 -11 100 22"
      wide
      tones={["var(--muted-foreground)", "var(--primary)", "var(--muted-foreground)"]}
      {...props}
    >
      <path d="M-50-9L-50-9A2 2 0 0 1-48-11L-46-11A2 2 0 0 1-44-9L-44 9A2 2 0 0 1-46 11L-48 11A2 2 0 0 1-50 9Z"/>
      <path d="M44-9L44-9A2 2 0 0 1 46-11L48-11A2 2 0 0 1 50-9L50 9A2 2 0 0 1 48 11L46 11A2 2 0 0 1 44 9Z"/>
      <clipPath id={`${own}-c1`}>
      <path d="M-41-5L-41-5A2 2 0 0 1-39-7L39-7A2 2 0 0 1 41-5L41 5A2 2 0 0 1 39 7L-39 7A2 2 0 0 1-41 5Z"/>
      </clipPath>
      <g clipPath={`url(#${own}-c1)`}>
      <g opacity=".28">
      <path d="M-41-7L-41-7L41-7L41 7L-41 7Z"/>
      </g>
      <g className="m a1 flow">
      <path d="M-41-7L-41-7L41-7L41 7L-41 7Z" fill="var(--l-2,currentColor)"/>
      </g>
      </g>
    </Loader>
  );
}
