// Drawn once, in src/loaders/spinners.ts. Written by tools/loaders.ts.
import { Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const CSS = `
.pd-loader-dots .m{transform-origin:0 0;will-change:transform,opacity}
.pd-loader-dots .a1{transform:translateY(0px);animation:pd-loader-dots-1 calc(1.2s/var(--l-speed,1)) linear infinite;animation-delay:calc(-.504s/var(--l-speed,1))}
.pd-loader-dots .a2{transform:translateY(0px);animation:pd-loader-dots-1 calc(1.2s/var(--l-speed,1)) linear infinite;animation-delay:calc(-.336s/var(--l-speed,1))}
.pd-loader-dots .a3{transform:translateY(0px);animation:pd-loader-dots-1 calc(1.2s/var(--l-speed,1)) linear infinite;animation-delay:calc(-.168s/var(--l-speed,1))}
@keyframes pd-loader-dots-1{0%{transform:translateY(0px);animation-timing-function:cubic-bezier(.22,1,.36,1)}22%{transform:translateY(-24px);animation-timing-function:cubic-bezier(.5,0,.75,0)}46%{transform:translateY(0px);animation-timing-function:linear}100%{transform:translateY(0px)}}
@media (prefers-reduced-motion:reduce){.pd-loader-dots .m{animation:none}}
`;
/** Three pipe ends that hop in turn. */
export function LoaderDots(props: Omit<LoaderProps, "value">) {
  return (
    <Loader
      name="dots"
      css={CSS}
      box="-50 -50 100 100"
      tones={["var(--primary)", "var(--chart-4)", "var(--success)"]}
      {...props}
    >
      <g className="m a1">
      <path d="M-18 8L-18 8A15 15 0 0 1-40.5 20.99A15 15 0 0 1-40.5-4.99A15 15 0 0 1-18 8ZM-27 8L-27 8A6 6 0 0 0-36 2.8A6 6 0 0 0-36 13.2A6 6 0 0 0-27 8Z"/>
      </g>
      <g className="m a2">
      <path d="M15 8L15 8A15 15 0 0 1-7.5 20.99A15 15 0 0 1-7.5-4.99A15 15 0 0 1 15 8ZM6 8L6 8A6 6 0 0 0-3 2.8A6 6 0 0 0-3 13.2A6 6 0 0 0 6 8Z" fill="var(--l-2,currentColor)"/>
      </g>
      <g className="m a3">
      <path d="M48 8L48 8A15 15 0 0 1 25.5 20.99A15 15 0 0 1 25.5-4.99A15 15 0 0 1 48 8ZM39 8L39 8A6 6 0 0 0 30 2.8A6 6 0 0 0 30 13.2A6 6 0 0 0 39 8Z" fill="var(--l-3,currentColor)"/>
      </g>
    </Loader>
  );
}
