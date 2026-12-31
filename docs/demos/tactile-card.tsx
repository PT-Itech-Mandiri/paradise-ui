import { Badge } from "@/registry/paradise/ui/badge";
import { TactileCard } from "@/registry/paradise/ui/tactile-card";

export default function Demo() {
  return (
    <TactileCard tone="navy" onClick={() => undefined} className="w-full max-w-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold text-muted-foreground">LOT H-884</span>
        <Badge variant="success" dot>
          Cleared
        </Badge>
      </div>
      <p className="mt-2 font-heading text-base font-extrabold">12 in Seamless SCH 80</p>
      <p className="mt-1 text-sm text-muted-foreground">
        18 lengths ready at west rack for afternoon loading.
      </p>
    </TactileCard>
  );
}
