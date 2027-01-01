// Drawn once, in shared/loaders. Written by tools/loaders.ts.
import { Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const CSS = `
.pd-loader-wheel .m{transform-origin:0 0;will-change:transform,opacity}
.pd-loader-wheel .a1{transform:rotate(0deg);animation:pd-loader-wheel-1 calc(1.8s/var(--l-speed,1)) linear infinite}
@keyframes pd-loader-wheel-1{0%{transform:rotate(0deg);animation-timing-function:cubic-bezier(.65,0,.35,1)}46%{transform:rotate(144deg);animation-timing-function:cubic-bezier(.65,0,.35,1)}50%{transform:rotate(144deg);animation-timing-function:cubic-bezier(.65,0,.35,1)}96%{transform:rotate(288deg);animation-timing-function:cubic-bezier(.65,0,.35,1)}100%{transform:rotate(288deg)}}
@media (prefers-reduced-motion:reduce){.pd-loader-wheel .m{animation:none}}
`;
/** A handwheel given two good turns. */
export function LoaderWheel(props: Omit<LoaderProps, "value">) {
  return (
    <Loader
      name="wheel"
      css={CSS}
      box="-50 -50 100 100"
      tones={["var(--info)", "var(--primary)", "var(--muted-foreground)"]}
      {...props}
    >
      <g className="m a1">
      <path d="M46 0L46 0A46 46 0 0 1-23 39.84A46 46 0 0 1-23-39.84A46 46 0 0 1 46 0ZM5.4 0L5.4 0A5.4 5.4 0 0 0-2.7-4.68A5.4 5.4 0 0 0-2.7 4.68A5.4 5.4 0 0 0 5.4 0ZM4.4-15.92L4.4-15.92A4 4 0 0 0 6.53-12.38L6.53-12.38A14 14 0 0 1 9.76-10.04L9.76-10.04A4 4 0 0 0 13.78-9.1L27.02-13.41A4 4 0 0 0 29.11-19.43L29.11-19.43A35 35 0 0 0 9.48-33.69L9.48-33.69A4 4 0 0 0 4.4-29.84ZM16.5-.73L16.5-.73A4 4 0 0 0 13.79 2.39L13.79 2.39A14 14 0 0 1 12.56 6.18L12.56 6.18A4 4 0 0 0 12.92 10.29L21.1 21.55A4 4 0 0 0 27.48 21.68L27.48 21.68A35 35 0 0 0 34.97-1.39L34.97-1.39A4 4 0 0 0 29.74-5.04ZM5.8 15.47L5.8 15.47A4 4 0 0 0 1.99 13.86L1.99 13.86A14 14 0 0 1-1.99 13.86L-1.99 13.86A4 4 0 0 0-5.8 15.47L-13.98 26.73A4 4 0 0 0-12.13 32.83L-12.13 32.83A35 35 0 0 0 12.13 32.83L12.13 32.83A4 4 0 0 0 13.98 26.73ZM-12.92 10.29L-12.92 10.29A4 4 0 0 0-12.56 6.18L-12.56 6.18A14 14 0 0 1-13.79 2.39L-13.79 2.39A4 4 0 0 0-16.5-.73L-29.74-5.04A4 4 0 0 0-34.97-1.39L-34.97-1.39A35 35 0 0 0-27.48 21.68L-27.48 21.68A4 4 0 0 0-21.1 21.55ZM-13.78-9.1L-13.78-9.1A4 4 0 0 0-9.76-10.04L-9.76-10.04A14 14 0 0 1-6.53-12.38L-6.53-12.38A4 4 0 0 0-4.4-15.92L-4.4-29.84A4 4 0 0 0-9.48-33.69L-9.48-33.69A35 35 0 0 0-29.11-19.43L-29.11-19.43A4 4 0 0 0-27.02-13.41Z"/>
      </g>
    </Loader>
  );
}
