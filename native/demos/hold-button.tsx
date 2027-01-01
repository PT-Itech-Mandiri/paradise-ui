import { HoldButton } from "@/registry/paradise/ui/hold-button";
import { toast } from "@/registry/paradise/ui/toast";

export default function Demo() {
  return (
    <HoldButton done="Deleted" onConfirm={() => toast.add({ title: "SO-1042 is deleted" })}>
      Hold to delete
    </HoldButton>
  );
}
