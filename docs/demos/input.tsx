import { Input } from "@/registry/paradise/ui/input";

export default function Demo() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <Input aria-label="Name" placeholder="Name of the customer" />
      <Input aria-label="Wrong" aria-invalid defaultValue="name@" />
      <Input aria-label="Only to read" readOnly value="Only to read" />
      <Input aria-label="Off" disabled placeholder="Not now" />
    </div>
  );
}
