// Drawn once, in shared/loaders. Written by tools/loaders.ts.
import { Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const CSS = `
.pd-loader-loop .m{transform-origin:0 0;will-change:transform,opacity}
.pd-loader-loop .a1{transform:rotate(0deg);animation:pd-loader-loop-1 calc(1.4s/var(--l-speed,1)) linear infinite}
@keyframes pd-loader-loop-1{0%{transform:rotate(0deg);animation-timing-function:linear}100%{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.pd-loader-loop .m{animation:none}}
`;
/** Flow going round a loop of pipe with four joints. */
export function LoaderLoop(props: Omit<LoaderProps, "value">) {
  return (
    <Loader
      name="loop"
      css={CSS}
      box="-50 -50 100 100"
      tones={["var(--muted-foreground)", "var(--primary)", "var(--muted-foreground)"]}
      {...props}
    >
      <g opacity=".28">
      <path d="M0-35L0-35A35 35 0 0 1 30.32 17.49A35 35 0 0 1-30.3 17.51A35 35 0 0 1-.02-35" fill="none" stroke="var(--l-1,currentColor)" strokeWidth="15" strokeLinejoin="round"/>
      </g>
      <g className="m a1">
      <path d="M35 0L35 0A35 35 0 0 1-10.82 33.29" fill="none" stroke="var(--l-2,currentColor)" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
      <g transform="rotate(45)">
      <path d="M21.5-2L21.5-2A3 3 0 0 1 24.5-5L45.5-5A3 3 0 0 1 48.5-2L48.5 2A3 3 0 0 1 45.5 5L24.5 5A3 3 0 0 1 21.5 2Z"/>
      </g>
      <g transform="rotate(135)">
      <path d="M21.5-2L21.5-2A3 3 0 0 1 24.5-5L45.5-5A3 3 0 0 1 48.5-2L48.5 2A3 3 0 0 1 45.5 5L24.5 5A3 3 0 0 1 21.5 2Z"/>
      </g>
      <g transform="rotate(225)">
      <path d="M21.5-2L21.5-2A3 3 0 0 1 24.5-5L45.5-5A3 3 0 0 1 48.5-2L48.5 2A3 3 0 0 1 45.5 5L24.5 5A3 3 0 0 1 21.5 2Z"/>
      </g>
      <g transform="rotate(315)">
      <path d="M21.5-2L21.5-2A3 3 0 0 1 24.5-5L45.5-5A3 3 0 0 1 48.5-2L48.5 2A3 3 0 0 1 45.5 5L24.5 5A3 3 0 0 1 21.5 2Z"/>
      </g>
    </Loader>
  );
}
