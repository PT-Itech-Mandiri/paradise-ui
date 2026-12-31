import { FeelProvider } from "@/registry/paradise/lib/click-sound";
import { PushButton } from "@/registry/paradise/ui/push-button";
import { SoundKey } from "@/registry/paradise/ui/sound-key";

export default function Demo() {
  return (
    <FeelProvider>
      <div className="flex flex-wrap items-center gap-6">
        <SoundKey />
        <PushButton tone="navy">Listen</PushButton>
      </div>
    </FeelProvider>
  );
}
