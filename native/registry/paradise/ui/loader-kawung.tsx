// Drawn once, in shared/loaders. Written by native/tools/loaders.mts.
import { type Drawing, Drawn } from "@/registry/paradise/lib/drawing";
import { Loader, type LoaderProps } from "@/registry/paradise/ui/spinner";

const DRAWING: Drawing = {"seconds":2.4,"box":[100,100],"tones":["primary","chart4","mutedForeground"],"parts":[{"moves":[{"what":"turn","keys":[[0,0],[0.5,90],[1,180]]}],"parts":[{"turned":45,"parts":[{"about":[5,0],"moves":[{"what":"size","keys":[[0,1],[0.5,0.56],[1,1]],"ahead":0,"rest":1}],"parts":[{"d":"M49 0L49 0A22 14.5 0 0 1 16 12.56A22 14.5 0 0 1 16-12.56A22 14.5 0 0 1 49 0ZM36.5 0L36.5 0A9.5 3.8 0 0 0 22.25-3.29A9.5 3.8 0 0 0 22.25 3.29A9.5 3.8 0 0 0 36.5 0Z","fill":1}]}]},{"turned":135,"parts":[{"about":[5,0],"moves":[{"what":"size","keys":[[0,1],[0.5,0.56],[1,1]],"ahead":0.5,"rest":1}],"parts":[{"d":"M49 0L49 0A22 14.5 0 0 1 16 12.56A22 14.5 0 0 1 16-12.56A22 14.5 0 0 1 49 0ZM36.5 0L36.5 0A9.5 3.8 0 0 0 22.25-3.29A9.5 3.8 0 0 0 22.25 3.29A9.5 3.8 0 0 0 36.5 0Z","fill":2}]}]},{"turned":225,"parts":[{"about":[5,0],"moves":[{"what":"size","keys":[[0,1],[0.5,0.56],[1,1]],"ahead":0,"rest":1}],"parts":[{"d":"M49 0L49 0A22 14.5 0 0 1 16 12.56A22 14.5 0 0 1 16-12.56A22 14.5 0 0 1 49 0ZM36.5 0L36.5 0A9.5 3.8 0 0 0 22.25-3.29A9.5 3.8 0 0 0 22.25 3.29A9.5 3.8 0 0 0 36.5 0Z","fill":1}]}]},{"turned":315,"parts":[{"about":[5,0],"moves":[{"what":"size","keys":[[0,1],[0.5,0.56],[1,1]],"ahead":0.5,"rest":1}],"parts":[{"d":"M49 0L49 0A22 14.5 0 0 1 16 12.56A22 14.5 0 0 1 16-12.56A22 14.5 0 0 1 49 0ZM36.5 0L36.5 0A9.5 3.8 0 0 0 22.25-3.29A9.5 3.8 0 0 0 22.25 3.29A9.5 3.8 0 0 0 36.5 0Z","fill":2}]}]}]}]};
/** The four petals of the kawung batik, turning and opening by twos. */
export function LoaderKawung(props: Omit<LoaderProps, "value">) {
  return (
    <Loader box={DRAWING.box} {...props}>
      {(d) => <Drawn drawing={DRAWING} {...d} />}
    </Loader>
  );
}
