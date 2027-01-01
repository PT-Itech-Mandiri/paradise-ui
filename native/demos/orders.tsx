import { Orders } from "@/registry/paradise/blocks/orders/orders";
import { toast } from "@/registry/paradise/ui/toast";

/** Give `onNavigate` your router. */
export default function Demo() {
  return <Orders onNavigate={(page) => toast.add({ title: `Would open ${page}` })} />;
}
