import { Dashboard } from "@/registry/paradise/blocks/dashboard/dashboard";
import { toast } from "@/registry/paradise/ui/toast";

/** Give `onNavigate` your router. */
export default function Demo() {
  return <Dashboard onNavigate={(page) => toast.add({ title: `Would open ${page}` })} />;
}
