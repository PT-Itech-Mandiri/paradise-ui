import { Quotation } from "@/registry/paradise/blocks/quotation/quotation";
import { toast } from "@/registry/paradise/ui/toast";

/** Give `onNavigate` your router. */
export default function Demo() {
  return <Quotation onNavigate={(page) => toast.add({ title: `Would open ${page}` })} />;
}
