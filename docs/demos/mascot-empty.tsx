import { MascotEmpty } from "@/registry/paradise/ui/mascot-empty";
import { PushButton } from "@/registry/paradise/ui/push-button";

export default function Demo() {
  return (
    <MascotEmpty
      mascot="flo"
      pose="think"
      showBadge
      title="No shipments in bay 3"
      description="All pipe bundles from this morning have already cleared the weighbridge."
      action={
        <PushButton size="sm" tone="navy">
          Schedule load
        </PushButton>
      }
      className="w-full max-w-sm"
    />
  );
}
