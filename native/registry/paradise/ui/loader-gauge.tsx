// Drawn once, in shared/loaders. Written by native/tools/loaders.mts.
import { type Drawing, Drawn } from "@/registry/paradise/lib/drawing";
import { Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const DRAWING: Drawing = {"seconds":2.4,"box":[100,100],"tones":["mutedForeground","primary","mutedForeground"],"parts":[{"d":"M-28.28 32.28L-28.28 32.28A40 40 0 0 1 0-36A40 40 0 0 1 28.28 32.28","line":11},{"name":"seen","moves":[{"what":"fade","keys":[[0,1,"line"],[0.87,1],[0.94,0,"line"],[0.955,0],[1,1]],"rest":1}],"parts":[{"d":"M-5.74 6.79L-5.74 6.79A5 5 0 0 1-7 2.59L-2.05-27.49A1.8 1.8 0 0 1-.27-29L.27-29A1.8 1.8 0 0 1 2.05-27.49L7 2.59A5 5 0 0 1 5.74 6.79L5.14 7.45A7 7 0 0 1-5.14 7.45Z","fill":2,"about":[0,4],"name":"needle","moves":[{"what":"turn","keys":[[0,-110],[0.32,5],[0.42,5],[0.7,72,"line"],[0.95,72,"line"],[0.951,-110,"line"],[1,-110]],"rest":45}]}]},{"d":"M8.6 4L8.6 4A8.6 8.6 0 0 1-4.3 11.45A8.6 8.6 0 0 1-4.3-3.45A8.6 8.6 0 0 1 8.6 4Z","fill":2}]};
/** A needle coming up to its mark, or pointing at a value. */
export function LoaderGauge(props: LoaderProps) {
  return (
    <Loader box={DRAWING.box} {...props}>
      {(d) => <Drawn drawing={DRAWING} {...d} />}
    </Loader>
  );
}
