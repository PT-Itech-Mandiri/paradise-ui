// Drawn once, in src/loaders/spinners.ts. Written by tools/loaders.ts.
import { Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const CSS = `
.pd-loader-ring .m{transform-origin:0 0;will-change:transform,opacity}
.pd-loader-ring .a1{stroke-dashoffset:.4;animation:pd-loader-ring-1 calc(2.2s/var(--l-speed,1)) linear infinite}
.pd-loader-ring .a2{transform:rotate(0deg);animation:pd-loader-ring-2 calc(2.2s/var(--l-speed,1)) linear infinite}
@keyframes pd-loader-ring-1{0%{stroke-dashoffset:.98;animation-timing-function:cubic-bezier(.65,0,.35,1)}50%{stroke-dashoffset:0;animation-timing-function:cubic-bezier(.65,0,.35,1)}58%{stroke-dashoffset:0;animation-timing-function:cubic-bezier(.65,0,.35,1)}100%{stroke-dashoffset:.98}}
@keyframes pd-loader-ring-2{0%{transform:rotate(0deg);animation-timing-function:cubic-bezier(.65,0,.35,1)}50%{transform:rotate(0deg);animation-timing-function:cubic-bezier(.65,0,.35,1)}58%{transform:rotate(0deg);animation-timing-function:cubic-bezier(.65,0,.35,1)}100%{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.pd-loader-ring .m{animation:none}}
.pd-loader-ring[data-value] .m{animation:none;transform:none}.pd-loader-ring[data-value] .fill{stroke-dashoffset:calc(1 - var(--l-value));transition:stroke-dashoffset .4s cubic-bezier(.22,1,.36,1)}
`;
/** A round pipe that fills and empties, or fills up to a value. */
export function LoaderRing(props: LoaderProps) {
  return (
    <Loader
      name="ring"
      css={CSS}
      box="-50 -50 100 100"
      tones={["var(--muted-foreground)", "var(--primary)", "var(--muted-foreground)"]}
      {...props}
    >
      <g opacity=".28">
      <path d="M0-39L0-39A39 39 0 0 1 33.78 19.49A39 39 0 0 1-33.77 19.51A39 39 0 0 1-.03-39" fill="none" stroke="var(--l-1,currentColor)" strokeWidth="15" strokeLinejoin="round"/>
      </g>
      <g className="m a2 spin">
      <path d="M0-39L0-39A39 39 0 0 1 33.78 19.49A39 39 0 0 1-33.77 19.51A39 39 0 0 1-.03-39" fill="none" stroke="var(--l-2,currentColor)" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" className="m a1 fill"/>
      </g>
    </Loader>
  );
}
