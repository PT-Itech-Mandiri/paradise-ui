import { View } from "react-native";
import { PushButton } from "@/registry/paradise/ui/push-button";
import { SoundKey } from "@/registry/paradise/ui/sound-key";

export default function Demo() {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 24 }}>
      <SoundKey />
      <PushButton tone="navy">Try it</PushButton>
    </View>
  );
}
