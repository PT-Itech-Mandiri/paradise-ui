import { Library } from "@/registry/paradise/blocks/library/library";
import { toast } from "@/registry/paradise/ui/toast";

/** Give `onNavigate` your router. */
export default function Demo() {
  return <Library onNavigate={(page) => toast.add({ title: `Would open ${page}` })} />;
}
