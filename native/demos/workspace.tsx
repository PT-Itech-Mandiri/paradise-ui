import { Workspace } from "@/registry/paradise/blocks/workspace/workspace";
import { useLook } from "@/registry/paradise/lib/theme";
import { toast } from "@/registry/paradise/ui/toast";

/** Give `onNavigate` your router, and `onMode` the place that keeps your look. */
export default function Demo() {
  const { setLook } = useLook();
  return (
    <Workspace
      onMode={(mode) => setLook({ mode })}
      onNavigate={(page) => toast.add({ title: `Would open ${page}` })}
    />
  );
}
