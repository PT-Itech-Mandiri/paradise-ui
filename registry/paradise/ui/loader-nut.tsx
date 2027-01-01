// Drawn once, in shared/loaders. Written by tools/loaders.ts.
import * as React from "react";
import { Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const CSS = `
.pd-loader-nut .m{transform-origin:0 0;will-change:transform,opacity}
.pd-loader-nut .a1{transform:translateX(0px);animation:pd-loader-nut-1 calc(.8s/var(--l-speed,1)) linear infinite}
.pd-loader-nut .a2{transform:translateY(0px);animation:pd-loader-nut-2 calc(.8s/var(--l-speed,1)) linear infinite}
@keyframes pd-loader-nut-1{0%{transform:translateX(0px);animation-timing-function:linear}100%{transform:translateX(-10.4px)}}
@keyframes pd-loader-nut-2{0%{transform:translateY(0px);animation-timing-function:linear}100%{transform:translateY(20px)}}
@media (prefers-reduced-motion:reduce){.pd-loader-nut .m{animation:none}}
`;
/** A nut running along a thread. */
export function LoaderNut(props: Omit<LoaderProps, "value">) {
  const own = `${React.useId().replaceAll(/\W/g, "")}-loader`;
  return (
    <Loader
      name="nut"
      css={CSS}
      box="-50 -50 100 100"
      tones={["var(--muted-foreground)", "var(--primary)", "var(--muted-foreground)"]}
      {...props}
    >
      <clipPath id={`${own}-c1`}>
      <path d="M-49-8L-49-8A3 3 0 0 1-46-11L46-11A3 3 0 0 1 49-8L49 8A3 3 0 0 1 46 11L-46 11A3 3 0 0 1-49 8Z"/>
      </clipPath>
      <g clipPath={`url(#${own}-c1)`}>
      <g className="m a1">
      <path d="M-51.75-9.18L-51.75-9.18A1.6 1.6 0 0 1-50.17-11L-47-11A1.6 1.6 0 0 1-45.41-9.62L-42.85 9.18A1.6 1.6 0 0 1-44.43 11L-47.6 11A1.6 1.6 0 0 1-49.19 9.62Z"/>
      <path d="M-41.35-9.18L-41.35-9.18A1.6 1.6 0 0 1-39.77-11L-36.6-11A1.6 1.6 0 0 1-35.01-9.62L-32.45 9.18A1.6 1.6 0 0 1-34.03 11L-37.2 11A1.6 1.6 0 0 1-38.79 9.62Z"/>
      <path d="M-30.95-9.18L-30.95-9.18A1.6 1.6 0 0 1-29.37-11L-26.2-11A1.6 1.6 0 0 1-24.61-9.62L-22.05 9.18A1.6 1.6 0 0 1-23.63 11L-26.8 11A1.6 1.6 0 0 1-28.39 9.62Z"/>
      <path d="M-20.55-9.18L-20.55-9.18A1.6 1.6 0 0 1-18.97-11L-15.8-11A1.6 1.6 0 0 1-14.21-9.62L-11.65 9.18A1.6 1.6 0 0 1-13.23 11L-16.4 11A1.6 1.6 0 0 1-17.99 9.62Z"/>
      <path d="M-10.15-9.18L-10.15-9.18A1.6 1.6 0 0 1-8.57-11L-5.4-11A1.6 1.6 0 0 1-3.81-9.62L-1.25 9.18A1.6 1.6 0 0 1-2.83 11L-6 11A1.6 1.6 0 0 1-7.59 9.62Z"/>
      <path d="M.25-9.18L.25-9.18A1.6 1.6 0 0 1 1.83-11L5-11A1.6 1.6 0 0 1 6.59-9.62L9.15 9.18A1.6 1.6 0 0 1 7.57 11L4.4 11A1.6 1.6 0 0 1 2.81 9.62Z"/>
      <path d="M10.65-9.18L10.65-9.18A1.6 1.6 0 0 1 12.23-11L15.4-11A1.6 1.6 0 0 1 16.99-9.62L19.55 9.18A1.6 1.6 0 0 1 17.97 11L14.8 11A1.6 1.6 0 0 1 13.21 9.62Z"/>
      <path d="M21.05-9.18L21.05-9.18A1.6 1.6 0 0 1 22.63-11L25.8-11A1.6 1.6 0 0 1 27.39-9.62L29.95 9.18A1.6 1.6 0 0 1 28.37 11L25.2 11A1.6 1.6 0 0 1 23.61 9.62Z"/>
      <path d="M31.45-9.18L31.45-9.18A1.6 1.6 0 0 1 33.03-11L36.2-11A1.6 1.6 0 0 1 37.79-9.62L40.35 9.18A1.6 1.6 0 0 1 38.77 11L35.6 11A1.6 1.6 0 0 1 34.01 9.62Z"/>
      <path d="M41.85-9.18L41.85-9.18A1.6 1.6 0 0 1 43.43-11L46.6-11A1.6 1.6 0 0 1 48.19-9.62L50.75 9.18A1.6 1.6 0 0 1 49.17 11L46 11A1.6 1.6 0 0 1 44.41 9.62Z"/>
      <path d="M52.25-9.18L52.25-9.18A1.6 1.6 0 0 1 53.83-11L57-11A1.6 1.6 0 0 1 58.59-9.62L61.15 9.18A1.6 1.6 0 0 1 59.57 11L56.4 11A1.6 1.6 0 0 1 54.81 9.62Z"/>
      </g>
      </g>
      <clipPath id={`${own}-c2`}>
      <path d="M-15-20L-15-20A5 5 0 0 1-10-25L10-25A5 5 0 0 1 15-20L15 20A5 5 0 0 1 10 25L-10 25A5 5 0 0 1-15 20Z"/>
      </clipPath>
      <g clipPath={`url(#${own}-c2)`}>
      <g className="m a2">
      <path d="M-15-46.2L-15-46.2A2 2 0 0 1-13-48.2L13-48.2A2 2 0 0 1 15-46.2L15-33.8A2 2 0 0 1 13-31.8L-13-31.8A2 2 0 0 1-15-33.8Z" fill="var(--l-2,currentColor)"/>
      <path d="M-15-26.2L-15-26.2A2 2 0 0 1-13-28.2L13-28.2A2 2 0 0 1 15-26.2L15-13.8A2 2 0 0 1 13-11.8L-13-11.8A2 2 0 0 1-15-13.8Z" fill="var(--l-2,currentColor)"/>
      <path d="M-15-6.2L-15-6.2A2 2 0 0 1-13-8.2L13-8.2A2 2 0 0 1 15-6.2L15 6.2A2 2 0 0 1 13 8.2L-13 8.2A2 2 0 0 1-15 6.2Z" fill="var(--l-2,currentColor)"/>
      <path d="M-15 13.8L-15 13.8A2 2 0 0 1-13 11.8L13 11.8A2 2 0 0 1 15 13.8L15 26.2A2 2 0 0 1 13 28.2L-13 28.2A2 2 0 0 1-15 26.2Z" fill="var(--l-2,currentColor)"/>
      </g>
      </g>
    </Loader>
  );
}
