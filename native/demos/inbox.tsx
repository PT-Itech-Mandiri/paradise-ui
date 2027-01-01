import { Inbox } from "@/registry/paradise/blocks/inbox/inbox";
import { toast } from "@/registry/paradise/ui/toast";

/** Give `onNavigate` your router. */
export default function Demo() {
  return <Inbox onNavigate={(page) => toast.add({ title: `Would open ${page}` })} />;
}
