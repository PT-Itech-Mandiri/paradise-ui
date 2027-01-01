// Drawn once, in shared/loaders. Written by native/tools/loaders.mts.
import { type Drawing, Drawn } from "@/registry/paradise/lib/drawing";
import { Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const DRAWING: Drawing = {"seconds":1.2,"box":[100,100],"tones":["primary","chart4","success"],"parts":[{"d":"M-18 8L-18 8A15 15 0 0 1-40.5 20.99A15 15 0 0 1-40.5-4.99A15 15 0 0 1-18 8ZM-27 8L-27 8A6 6 0 0 0-36 2.8A6 6 0 0 0-36 13.2A6 6 0 0 0-27 8Z","fill":1,"moves":[{"what":"y","keys":[[0,0,"out"],[0.22,-24,"in"],[0.46,0,"line"],[1,0]],"ahead":0.42000000000000004}]},{"d":"M15 8L15 8A15 15 0 0 1-7.5 20.99A15 15 0 0 1-7.5-4.99A15 15 0 0 1 15 8ZM6 8L6 8A6 6 0 0 0-3 2.8A6 6 0 0 0-3 13.2A6 6 0 0 0 6 8Z","fill":2,"moves":[{"what":"y","keys":[[0,0,"out"],[0.22,-24,"in"],[0.46,0,"line"],[1,0]],"ahead":0.28}]},{"d":"M48 8L48 8A15 15 0 0 1 25.5 20.99A15 15 0 0 1 25.5-4.99A15 15 0 0 1 48 8ZM39 8L39 8A6 6 0 0 0 30 2.8A6 6 0 0 0 30 13.2A6 6 0 0 0 39 8Z","fill":3,"moves":[{"what":"y","keys":[[0,0,"out"],[0.22,-24,"in"],[0.46,0,"line"],[1,0]],"ahead":0.14}]}]};
/** Three pipe ends that hop in turn. */
export function LoaderDots(props: Omit<LoaderProps, "value">) {
  return (
    <Loader box={DRAWING.box} {...props}>
      {(d) => <Drawn drawing={DRAWING} {...d} />}
    </Loader>
  );
}
