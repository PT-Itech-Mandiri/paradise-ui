import { IconSend } from "@tabler/icons-react";
import { PushButton } from "@/registry/paradise/ui/push-button";

const send = () => new Promise((done) => setTimeout(done, 1600));
export default function Demo() {
  return (
    <div className="flex flex-wrap items-end gap-5">
      <PushButton size="lg" onClick={send}>
        <IconSend />
        Send the quotation
      </PushButton>
      <PushButton tone="navy">Keep it</PushButton>
      <PushButton tone="cream" size="sm">
        Cancel
      </PushButton>
    </div>
  );
}
