import { SignIn } from "@/registry/paradise/blocks/sign-in/sign-in";
import { toast } from "@/registry/paradise/ui/toast";

/** Give `onSignIn` your server and `onNavigate` your router. */
export default function Demo() {
  return <SignIn onNavigate={(page) => toast.add({ title: `Would open ${page}` })} />;
}
