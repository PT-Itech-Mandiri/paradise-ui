import { PaperTray } from "@/registry/paradise/ui/paper-tray";

export default function Demo() {
  return <PaperTray label="Supplier papers" accept=".pdf,.xlsx,image/*" max={6} />;
}
