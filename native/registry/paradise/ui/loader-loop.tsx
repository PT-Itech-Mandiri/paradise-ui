// Drawn once, in shared/loaders. Written by native/tools/loaders.mts.
import { type Drawing, Drawn } from "@/registry/paradise/lib/drawing";
import { Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const DRAWING: Drawing = {"seconds":1.4,"box":[100,100],"tones":["mutedForeground","primary","mutedForeground"],"parts":[{"d":"M0-35L0-35A35 35 0 0 1 30.32 17.49A35 35 0 0 1-30.3 17.51A35 35 0 0 1-.02-35","line":15,"butt":true,"opacity":0.28},{"moves":[{"what":"turn","keys":[[0,0,"line"],[1,360]]}],"parts":[{"d":"M35 0L35 0A35 35 0 0 1-10.82 33.29","fill":2,"line":15}]},{"d":"M21.5-2L21.5-2A3 3 0 0 1 24.5-5L45.5-5A3 3 0 0 1 48.5-2L48.5 2A3 3 0 0 1 45.5 5L24.5 5A3 3 0 0 1 21.5 2Z","turned":45},{"d":"M21.5-2L21.5-2A3 3 0 0 1 24.5-5L45.5-5A3 3 0 0 1 48.5-2L48.5 2A3 3 0 0 1 45.5 5L24.5 5A3 3 0 0 1 21.5 2Z","turned":135},{"d":"M21.5-2L21.5-2A3 3 0 0 1 24.5-5L45.5-5A3 3 0 0 1 48.5-2L48.5 2A3 3 0 0 1 45.5 5L24.5 5A3 3 0 0 1 21.5 2Z","turned":225},{"d":"M21.5-2L21.5-2A3 3 0 0 1 24.5-5L45.5-5A3 3 0 0 1 48.5-2L48.5 2A3 3 0 0 1 45.5 5L24.5 5A3 3 0 0 1 21.5 2Z","turned":315}]};
/** Flow going round a loop of pipe with four joints. */
export function LoaderLoop(props: Omit<LoaderProps, "value">) {
  return (
    <Loader box={DRAWING.box} {...props}>
      {(d) => <Drawn drawing={DRAWING} {...d} />}
    </Loader>
  );
}
