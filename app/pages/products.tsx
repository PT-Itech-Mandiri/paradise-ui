import { NAMESPACE } from "@/address";
import { PipeSpecCard } from "@/registry/paradise/blocks/pipe-spec-card/pipe-spec-card";
import { WallpaperCard } from "@/registry/paradise/blocks/wallpaper-card/wallpaper-card";
import { WorkItemList } from "@/registry/paradise/blocks/work-item-row/work-item-row";
import { useLook } from "@/registry/paradise/lib/theme-switch";
import { Badge } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import { PageHeader } from "@/registry/paradise/ui/top-bar";
import { type AccentId, accentColours, styleColours, type StyleId } from "@/themes/colours";
import { STYLES } from "@/themes/shape";

type ProductPreset = {
  id: StyleId;
  accent: AccentId;
  product: string;
  blockId: string;
  summary: string;
  render: () => React.ReactNode;
};

const PRODUCTS: ProductPreset[] = [
  {
    id: "linen",
    accent: "red",
    product: "Work items",
    blockId: "work-item-row",
    summary: "Warm tinted neutrals, crisp 6px controls and tight rows.",
    render: () => <WorkItemList />,
  },
  {
    id: "foundry",
    accent: "orange",
    product: "Product sheets",
    blockId: "pipe-spec-card",
    summary: "Mill-scale dark slate and daylight grey, zero radius, cap orange lead.",
    render: () => <PipeSpecCard />,
  },
  {
    id: "brand",
    accent: "red",
    product: "Pictures",
    blockId: "wallpaper-card",
    summary: "Marble cream and reception paper, bold tight headings, pill buttons.",
    render: () => <WallpaperCard />,
  },
];

const SWATCH_KEYS = ["background", "card", "muted", "primary", "secondary", "sidebar"] as const;

/** Three styles, each with a block that shows what it is good at. */
export default function Products() {
  const { look, setLook } = useLook();
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
      <PageHeader
        title="Product presets"
        note="Three styles, each with a ready-made block that shows what it is good at."
      />
      <div className="flex flex-col gap-8">
        {PRODUCTS.map((p) => {
          const colours = {
            ...styleColours(p.id, look.mode),
            ...accentColours(p.accent, look.mode),
          };
          return (
            <section
              key={p.id}
              data-style={p.id}
              data-accent={p.accent}
              aria-label={p.product}
              className="flex flex-col gap-6 rounded-2xl bg-background p-6 text-foreground outline-1 outline-border sm:p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-2xl font-(weight:--w-title) tracking-(--track-title)">
                      {p.product}
                    </h2>
                    <Badge variant="outline">{STYLES[p.id].name} preset</Badge>
                    <code className="rounded-(--r-tag) bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
                      shadcn add {NAMESPACE}/{p.id} {NAMESPACE}/{p.blockId}
                    </code>
                  </div>
                  <p className="max-w-[68ch] text-sm text-muted-foreground">{p.summary}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5" aria-label={`${p.product} palette`}>
                    {SWATCH_KEYS.map((k) => (
                      <span
                        key={k}
                        title={`${k}: ${colours[k]}`}
                        className="size-5 rounded-full border border-input"
                        style={{ background: colours[k] }}
                      />
                    ))}
                  </div>
                  <Button
                    size="sm"
                    variant={look.style === p.id ? "secondary" : "outline"}
                    onClick={() => setLook({ style: p.id, accent: p.accent })}
                  >
                    {look.style === p.id ? "Active" : "Apply preset"}
                  </Button>
                </div>
              </div>
              <div className={p.id === "linen" ? "w-full" : "max-w-xl"}>{p.render()}</div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
