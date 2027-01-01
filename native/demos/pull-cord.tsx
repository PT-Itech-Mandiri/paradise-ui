import { PullCord } from "@/registry/paradise/ui/pull-cord";

export default function Demo() {
  return (
    <PullCord
      note="Last fetched 08:40"
      onPull={() => new Promise((done) => setTimeout(done, 1400))}
    >
      Fetch new figures
    </PullCord>
  );
}
