import { flange } from "@/registry/paradise/lib/glyphs";
import { Glyph } from "@/registry/paradise/ui/glyph";
import {
  PreviewCard,
  PreviewCardContent,
  PreviewCardTrigger,
} from "@/registry/paradise/ui/preview-card";

export default function Demo() {
  return (
    <p>
      The order has 24 pieces of{" "}
      <PreviewCard>
        <PreviewCardTrigger href="#/screens/product">weld neck flange</PreviewCardTrigger>
        <PreviewCardContent>
          <div className="flex items-center gap-3">
            <Glyph icon={flange} className="size-11 text-link" />
            <div>
              <p className="font-semibold">Weld neck flange 4 in</p>
              <p className="text-muted-foreground">312 in stock</p>
            </div>
          </div>
        </PreviewCardContent>
      </PreviewCard>{" "}
      in it.
    </p>
  );
}
