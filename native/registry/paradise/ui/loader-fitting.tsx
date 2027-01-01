// Drawn once, in shared/loaders. Written by native/tools/loaders.mts.
import { type Drawing, Drawn } from "@/registry/paradise/lib/drawing";
import { Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const DRAWING: Drawing = {"seconds":3,"box":[106,106],"tones":["primary","primary","primary"],"parts":[{"moves":[{"what":"fade","keys":[[0,1,"line"],[0.87,1],[0.94,0,"line"],[0.955,0],[1,1]],"rest":1},{"what":"y","keys":[[0,0,"line"],[0.08,0],[0.22,17,"line"],[0.95,17,"line"],[0.951,0,"line"],[1,0]]}],"parts":[{"d":"M-10-.1L-10-.1A9.9 9.9 0 0 1-.1-10L30.1-10A9.9 9.9 0 0 1 40-.1L40 .1A9.9 9.9 0 0 1 30.1 10L-.1 10A9.9 9.9 0 0 1-10 .1Z","turned":180},{"d":"M35-15L35-15A4 4 0 0 1 39-19L43-19A4 4 0 0 1 47-15L47 15A4 4 0 0 1 43 19L39 19A4 4 0 0 1 35 15Z","turned":180},{"moves":[{"what":"turn","keys":[[0,0,"line"],[0.08,0],[0.22,-90,"line"],[0.95,-90,"line"],[0.951,0,"line"],[1,0]]}],"parts":[{"d":"M-10-.1L-10-.1A9.9 9.9 0 0 1-.1-10L30.1-10A9.9 9.9 0 0 1 40-.1L40 .1A9.9 9.9 0 0 1 30.1 10L-.1 10A9.9 9.9 0 0 1-10 .1Z"},{"d":"M35-15L35-15A4 4 0 0 1 39-19L43-19A4 4 0 0 1 47-15L47 15A4 4 0 0 1 43 19L39 19A4 4 0 0 1 35 15Z"}]},{"clip":[-10,-30,70,60,0],"parts":[{"moves":[{"what":"x","keys":[[0,-48,"line"],[0.36,-48],[0.48,0,"line"],[1,0]],"rest":0}],"parts":[{"d":"M-10-.1L-10-.1A9.9 9.9 0 0 1-.1-10L30.1-10A9.9 9.9 0 0 1 40-.1L40 .1A9.9 9.9 0 0 1 30.1 10L-.1 10A9.9 9.9 0 0 1-10 .1Z"},{"about":[41,0],"moves":[{"what":"tall","keys":[[0,0.5,"line"],[0.41,0.5],[0.5,1,"line"],[1,1]],"rest":1}],"parts":[{"d":"M35-15L35-15A4 4 0 0 1 39-19L43-19A4 4 0 0 1 47-15L47 15A4 4 0 0 1 43 19L39 19A4 4 0 0 1 35 15Z"}]}]}]},{"moves":[{"what":"fade","keys":[[0,0,"line"],[0.5,0,"line"],[0.52,1,"line"],[0.95,1,"line"],[0.951,0,"line"],[1,0]],"rest":1},{"what":"y","keys":[[0,18,"line"],[0.58,18,"out"],[0.7,0,"line"],[0.95,0,"line"],[0.951,18,"line"],[1,18]],"rest":0}],"parts":[{"d":"M-4.4-55L-4.4-55A1 1 0 0 1-3.4-56L3.4-56A1 1 0 0 1 4.4-55L4.4-35A1 1 0 0 1 3.4-34L-3.4-34A1 1 0 0 1-4.4-35Z"},{"about":[0,-60],"moves":[{"what":"wide","keys":[[0,0.4,"line"],[0.58,0.4,"out"],[0.72,1,"line"],[0.95,1,"line"],[0.951,0.4,"line"],[1,0.4]],"rest":1}],"parts":[{"d":"M-28-59.6L-28-59.6A5.4 5.4 0 0 1-22.6-65L22.6-65A5.4 5.4 0 0 1 28-59.6L28-59.4A5.4 5.4 0 0 1 22.6-54L-22.6-54A5.4 5.4 0 0 1-28-59.4Z"}]}]}]}]};
/** A straight pipe that becomes an elbow, a tee and a valve. */
export function LoaderFitting(props: Omit<LoaderProps, "value">) {
  return (
    <Loader box={DRAWING.box} {...props}>
      {(d) => <Drawn drawing={DRAWING} {...d} />}
    </Loader>
  );
}
