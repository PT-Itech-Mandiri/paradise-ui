// Drawn once, in src/loaders/spinners.ts. Written by tools/loaders.ts.
import { Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const CSS = `
.pd-loader-flange .m{transform-origin:0 0;will-change:transform,opacity}
.pd-loader-flange .a1{opacity:1;animation:pd-loader-flange-1 calc(1.8s/var(--l-speed,1)) linear infinite}
.pd-loader-flange .a2{opacity:0;animation:pd-loader-flange-2 calc(1.8s/var(--l-speed,1)) linear infinite}
.pd-loader-flange .a3{opacity:1;animation:pd-loader-flange-3 calc(1.8s/var(--l-speed,1)) linear infinite}
.pd-loader-flange .a4{opacity:0;animation:pd-loader-flange-4 calc(1.8s/var(--l-speed,1)) linear infinite}
.pd-loader-flange .a5{opacity:1;animation:pd-loader-flange-5 calc(1.8s/var(--l-speed,1)) linear infinite}
.pd-loader-flange .a6{opacity:0;animation:pd-loader-flange-6 calc(1.8s/var(--l-speed,1)) linear infinite}
.pd-loader-flange .a7{transform:rotate(0deg);animation:pd-loader-flange-7 calc(1.8s/var(--l-speed,1)) linear infinite}
@keyframes pd-loader-flange-1{0%{opacity:0;animation-timing-function:linear}8.33%{opacity:.167;animation-timing-function:linear}16.67%{opacity:.882;animation-timing-function:linear}25%{opacity:1;animation-timing-function:linear}33.33%{opacity:1;animation-timing-function:linear}41.67%{opacity:1;animation-timing-function:linear}50%{opacity:.936;animation-timing-function:linear}58.33%{opacity:.62;animation-timing-function:linear}66.67%{opacity:.141;animation-timing-function:linear}75%{opacity:.011;animation-timing-function:linear}83.33%{opacity:0;animation-timing-function:linear}91.67%{opacity:0;animation-timing-function:linear}100%{opacity:0}}
@keyframes pd-loader-flange-2{0%{opacity:0;animation-timing-function:linear}8.33%{opacity:0;animation-timing-function:linear}16.67%{opacity:0;animation-timing-function:linear}25%{opacity:.046;animation-timing-function:linear}33.33%{opacity:.651;animation-timing-function:linear}41.67%{opacity:.992;animation-timing-function:linear}50%{opacity:1;animation-timing-function:linear}58.33%{opacity:1;animation-timing-function:linear}66.67%{opacity:.977;animation-timing-function:linear}75%{opacity:.8;animation-timing-function:linear}83.33%{opacity:.278;animation-timing-function:linear}91.67%{opacity:.04;animation-timing-function:linear}100%{opacity:0}}
@keyframes pd-loader-flange-3{0%{opacity:0;animation-timing-function:linear}8.33%{opacity:0;animation-timing-function:linear}16.67%{opacity:0;animation-timing-function:linear}25%{opacity:0;animation-timing-function:linear}33.33%{opacity:0;animation-timing-function:linear}41.67%{opacity:.004;animation-timing-function:linear}50%{opacity:.286;animation-timing-function:linear}58.33%{opacity:.938;animation-timing-function:linear}66.67%{opacity:1;animation-timing-function:linear}75%{opacity:1;animation-timing-function:linear}83.33%{opacity:.996;animation-timing-function:linear}91.67%{opacity:.903;animation-timing-function:linear}100%{opacity:.5}}
@keyframes pd-loader-flange-4{0%{opacity:.5;animation-timing-function:linear}8.33%{opacity:.097;animation-timing-function:linear}16.67%{opacity:.004;animation-timing-function:linear}25%{opacity:0;animation-timing-function:linear}33.33%{opacity:0;animation-timing-function:linear}41.67%{opacity:0;animation-timing-function:linear}50%{opacity:0;animation-timing-function:linear}58.33%{opacity:0;animation-timing-function:linear}66.67%{opacity:.092;animation-timing-function:linear}75%{opacity:.792;animation-timing-function:linear}83.33%{opacity:.999;animation-timing-function:linear}91.67%{opacity:1;animation-timing-function:linear}100%{opacity:1}}
@keyframes pd-loader-flange-5{0%{opacity:1;animation-timing-function:linear}8.33%{opacity:.96;animation-timing-function:linear}16.67%{opacity:.722;animation-timing-function:linear}25%{opacity:.2;animation-timing-function:linear}33.33%{opacity:.023;animation-timing-function:linear}41.67%{opacity:0;animation-timing-function:linear}50%{opacity:0;animation-timing-function:linear}58.33%{opacity:0;animation-timing-function:linear}66.67%{opacity:0;animation-timing-function:linear}75%{opacity:0;animation-timing-function:linear}83.33%{opacity:.018;animation-timing-function:linear}91.67%{opacity:.46;animation-timing-function:linear}100%{opacity:.973}}
@keyframes pd-loader-flange-6{0%{opacity:.973;animation-timing-function:linear}8.33%{opacity:1;animation-timing-function:linear}16.67%{opacity:1;animation-timing-function:linear}25%{opacity:.989;animation-timing-function:linear}33.33%{opacity:.859;animation-timing-function:linear}41.67%{opacity:.38;animation-timing-function:linear}50%{opacity:.064;animation-timing-function:linear}58.33%{opacity:0;animation-timing-function:linear}66.67%{opacity:0;animation-timing-function:linear}75%{opacity:0;animation-timing-function:linear}83.33%{opacity:0;animation-timing-function:linear}91.67%{opacity:0;animation-timing-function:linear}100%{opacity:0}}
@keyframes pd-loader-flange-7{0%{transform:rotate(0deg);animation-timing-function:linear}100%{transform:rotate(60deg)}}
@media (prefers-reduced-motion:reduce){.pd-loader-flange .m{animation:none}}
`;
/** A flange turning slowly while its bolts light up one after another. */
export function LoaderFlange(props: Omit<LoaderProps, "value">) {
  return (
    <Loader
      name="flange"
      css={CSS}
      box="-50 -50 100 100"
      tones={["var(--muted-foreground)", "var(--primary)", "var(--muted-foreground)"]}
      {...props}
    >
      <g className="m a7">
      <path d="M47 0L47 0A47 47 0 0 1-23.5 40.7A47 47 0 0 1-23.5-40.7A47 47 0 0 1 47 0ZM13 0L13 0A13 13 0 0 0-6.5-11.26A13 13 0 0 0-6.5 11.26A13 13 0 0 0 13 0ZM39 0L39 0A9 9 0 0 0 25.5-7.79A9 9 0 0 0 25.5 7.79A9 9 0 0 0 39 0ZM24 25.98L24 25.98A9 9 0 0 0 10.5 18.19A9 9 0 0 0 10.5 33.77A9 9 0 0 0 24 25.98ZM-6 25.98L-6 25.98A9 9 0 0 0-19.5 18.19A9 9 0 0 0-19.5 33.77A9 9 0 0 0-6 25.98ZM-21 0L-21 0A9 9 0 0 0-34.5-7.79A9 9 0 0 0-34.5 7.79A9 9 0 0 0-21 0ZM-6-25.98L-6-25.98A9 9 0 0 0-19.5-33.77A9 9 0 0 0-19.5-18.19A9 9 0 0 0-6-25.98ZM24-25.98L24-25.98A9 9 0 0 0 10.5-33.77A9 9 0 0 0 10.5-18.19A9 9 0 0 0 24-25.98Z"/>
      <g className="m a1">
      <path d="M39.4 0L39.4 0A9.4 9.4 0 0 1 25.3 8.14A9.4 9.4 0 0 1 25.3-8.14A9.4 9.4 0 0 1 39.4 0Z" fill="var(--l-2,currentColor)"/>
      </g>
      <g className="m a2">
      <path d="M24.4 25.98L24.4 25.98A9.4 9.4 0 0 1 10.3 34.12A9.4 9.4 0 0 1 10.3 17.84A9.4 9.4 0 0 1 24.4 25.98Z" fill="var(--l-2,currentColor)"/>
      </g>
      <g className="m a3">
      <path d="M-5.6 25.98L-5.6 25.98A9.4 9.4 0 0 1-19.7 34.12A9.4 9.4 0 0 1-19.7 17.84A9.4 9.4 0 0 1-5.6 25.98Z" fill="var(--l-2,currentColor)"/>
      </g>
      <g className="m a4">
      <path d="M-20.6 0L-20.6 0A9.4 9.4 0 0 1-34.7 8.14A9.4 9.4 0 0 1-34.7-8.14A9.4 9.4 0 0 1-20.6 0Z" fill="var(--l-2,currentColor)"/>
      </g>
      <g className="m a5">
      <path d="M-5.6-25.98L-5.6-25.98A9.4 9.4 0 0 1-19.7-17.84A9.4 9.4 0 0 1-19.7-34.12A9.4 9.4 0 0 1-5.6-25.98Z" fill="var(--l-2,currentColor)"/>
      </g>
      <g className="m a6">
      <path d="M24.4-25.98L24.4-25.98A9.4 9.4 0 0 1 10.3-17.84A9.4 9.4 0 0 1 10.3-34.12A9.4 9.4 0 0 1 24.4-25.98Z" fill="var(--l-2,currentColor)"/>
      </g>
      </g>
    </Loader>
  );
}
