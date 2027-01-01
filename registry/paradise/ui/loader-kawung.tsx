// Drawn once, in shared/loaders. Written by tools/loaders.ts.
import { Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const CSS = `
.pd-loader-kawung .m{transform-origin:0 0;will-change:transform,opacity}
.pd-loader-kawung .a1{transform:scale(1);animation:pd-loader-kawung-1 calc(2.4s/var(--l-speed,1)) linear infinite}
.pd-loader-kawung .a2{transform:scale(1);animation:pd-loader-kawung-1 calc(2.4s/var(--l-speed,1)) linear infinite;animation-delay:calc(-1.2s/var(--l-speed,1))}
.pd-loader-kawung .a3{transform:rotate(0deg);animation:pd-loader-kawung-2 calc(2.4s/var(--l-speed,1)) linear infinite}
@keyframes pd-loader-kawung-1{0%{transform:scale(1);animation-timing-function:cubic-bezier(.65,0,.35,1)}50%{transform:scale(.56);animation-timing-function:cubic-bezier(.65,0,.35,1)}100%{transform:scale(1)}}
@keyframes pd-loader-kawung-2{0%{transform:rotate(0deg);animation-timing-function:cubic-bezier(.65,0,.35,1)}50%{transform:rotate(90deg);animation-timing-function:cubic-bezier(.65,0,.35,1)}100%{transform:rotate(180deg)}}
@media (prefers-reduced-motion:reduce){.pd-loader-kawung .m{animation:none}}
`;
/** The four petals of the kawung batik, turning and opening by twos. */
export function LoaderKawung(props: Omit<LoaderProps, "value">) {
  return (
    <Loader
      name="kawung"
      css={CSS}
      box="-50 -50 100 100"
      tones={["var(--primary)", "var(--chart-4)", "var(--muted-foreground)"]}
      {...props}
    >
      <g className="m a3">
      <g transform="rotate(45)">
      <g transform="translate(5 0)">
      <g className="m a1">
      <g transform="translate(-5 0)">
      <path d="M49 0L49 0A22 14.5 0 0 1 16 12.56A22 14.5 0 0 1 16-12.56A22 14.5 0 0 1 49 0ZM36.5 0L36.5 0A9.5 3.8 0 0 0 22.25-3.29A9.5 3.8 0 0 0 22.25 3.29A9.5 3.8 0 0 0 36.5 0Z"/>
      </g>
      </g>
      </g>
      </g>
      <g transform="rotate(135)">
      <g transform="translate(5 0)">
      <g className="m a2">
      <g transform="translate(-5 0)">
      <path d="M49 0L49 0A22 14.5 0 0 1 16 12.56A22 14.5 0 0 1 16-12.56A22 14.5 0 0 1 49 0ZM36.5 0L36.5 0A9.5 3.8 0 0 0 22.25-3.29A9.5 3.8 0 0 0 22.25 3.29A9.5 3.8 0 0 0 36.5 0Z" fill="var(--l-2,currentColor)"/>
      </g>
      </g>
      </g>
      </g>
      <g transform="rotate(225)">
      <g transform="translate(5 0)">
      <g className="m a1">
      <g transform="translate(-5 0)">
      <path d="M49 0L49 0A22 14.5 0 0 1 16 12.56A22 14.5 0 0 1 16-12.56A22 14.5 0 0 1 49 0ZM36.5 0L36.5 0A9.5 3.8 0 0 0 22.25-3.29A9.5 3.8 0 0 0 22.25 3.29A9.5 3.8 0 0 0 36.5 0Z"/>
      </g>
      </g>
      </g>
      </g>
      <g transform="rotate(315)">
      <g transform="translate(5 0)">
      <g className="m a2">
      <g transform="translate(-5 0)">
      <path d="M49 0L49 0A22 14.5 0 0 1 16 12.56A22 14.5 0 0 1 16-12.56A22 14.5 0 0 1 49 0ZM36.5 0L36.5 0A9.5 3.8 0 0 0 22.25-3.29A9.5 3.8 0 0 0 22.25 3.29A9.5 3.8 0 0 0 36.5 0Z" fill="var(--l-2,currentColor)"/>
      </g>
      </g>
      </g>
      </g>
      </g>
    </Loader>
  );
}
