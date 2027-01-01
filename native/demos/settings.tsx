import { Settings } from "@/registry/paradise/blocks/settings/settings";
import { toast } from "@/registry/paradise/ui/toast";

/** Give `onNavigate` your router. The choice of light or dark changes the look by itself. */
export default function Demo() {
  return <Settings onNavigate={(page) => toast.add({ title: `Would open ${page}` })} />;
}
