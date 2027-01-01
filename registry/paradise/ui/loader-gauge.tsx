// Drawn once, in shared/loaders. Written by tools/loaders.ts.
import { Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const CSS = `
.pd-loader-gauge .m{transform-origin:0 0;will-change:transform,opacity}
.pd-loader-gauge .a1{transform:rotate(45deg);animation:pd-loader-gauge-1 calc(2.4s/var(--l-speed,1)) linear infinite}
.pd-loader-gauge .a2{opacity:1;animation:pd-loader-gauge-2 calc(2.4s/var(--l-speed,1)) linear infinite}
@keyframes pd-loader-gauge-1{0%{transform:rotate(-110deg);animation-timing-function:cubic-bezier(.65,0,.35,1)}32%{transform:rotate(5deg);animation-timing-function:cubic-bezier(.65,0,.35,1)}42%{transform:rotate(5deg);animation-timing-function:cubic-bezier(.65,0,.35,1)}70%{transform:rotate(72deg);animation-timing-function:linear}95%{transform:rotate(72deg);animation-timing-function:linear}95.1%{transform:rotate(-110deg);animation-timing-function:linear}100%{transform:rotate(-110deg)}}
@keyframes pd-loader-gauge-2{0%{opacity:1;animation-timing-function:linear}87%{opacity:1;animation-timing-function:cubic-bezier(.65,0,.35,1)}94%{opacity:0;animation-timing-function:linear}95.5%{opacity:0;animation-timing-function:cubic-bezier(.65,0,.35,1)}100%{opacity:1}}
@media (prefers-reduced-motion:reduce){.pd-loader-gauge .m{animation:none}}
.pd-loader-gauge[data-value] .needle{animation:none;transform:rotate(calc(-135deg + 270deg*var(--l-value)));transition:transform .5s cubic-bezier(.22,1,.36,1)}.pd-loader-gauge[data-value] .seen{animation:none;opacity:1}
`;
/** A needle coming up to its mark, or pointing at a value. */
export function LoaderGauge(props: LoaderProps) {
  return (
    <Loader
      name="gauge"
      css={CSS}
      box="-50 -50 100 100"
      tones={["var(--muted-foreground)", "var(--primary)", "var(--muted-foreground)"]}
      {...props}
    >
      <path d="M-28.28 32.28L-28.28 32.28A40 40 0 0 1 0-36A40 40 0 0 1 28.28 32.28" fill="none" stroke="var(--l-1,currentColor)" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round"/>
      <g className="m a2 seen">
      <g transform="translate(0 4)">
      <g className="m a1 needle">
      <g transform="translate(0 -4)">
      <path d="M-5.74 6.79L-5.74 6.79A5 5 0 0 1-7 2.59L-2.05-27.49A1.8 1.8 0 0 1-.27-29L.27-29A1.8 1.8 0 0 1 2.05-27.49L7 2.59A5 5 0 0 1 5.74 6.79L5.14 7.45A7 7 0 0 1-5.14 7.45Z" fill="var(--l-2,currentColor)"/>
      </g>
      </g>
      </g>
      </g>
      <path d="M8.6 4L8.6 4A8.6 8.6 0 0 1-4.3 11.45A8.6 8.6 0 0 1-4.3-3.45A8.6 8.6 0 0 1 8.6 4Z" fill="var(--l-2,currentColor)"/>
    </Loader>
  );
}
