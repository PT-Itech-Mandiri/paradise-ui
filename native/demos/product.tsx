import { Product } from "@/registry/paradise/blocks/product/product";
import { toast } from "@/registry/paradise/ui/toast";

/** Give `onNavigate` your router. */
export default function Demo() {
  return <Product onNavigate={(page) => toast.add({ title: `Would open ${page}` })} />;
}
