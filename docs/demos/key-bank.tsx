import { KeyBank } from "@/registry/paradise/ui/key-bank";

export default function Demo() {
  return (
    <KeyBank
      label="Show orders"
      options={[
        { value: "open", label: "Open" },
        { value: "ready", label: "Ready" },
        { value: "sent", label: "Sent" },
        { value: "all", label: "All" },
      ]}
    />
  );
}
