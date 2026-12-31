import { GuardButton } from "@/registry/paradise/ui/guard-button";

export default function Demo() {
  return (
    <GuardButton onConfirm={() => new Promise((done) => setTimeout(done, 900))}>
      Cancel order SO-1042
    </GuardButton>
  );
}
