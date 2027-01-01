import { View } from "react-native";
import { IconSend } from "@/registry/paradise/lib/icons";
import { PushButton } from "@/registry/paradise/ui/push-button";

const send = () => new Promise((done) => setTimeout(done, 1600));
export default function Demo() {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "flex-end", gap: 20 }}>
      <PushButton size="lg" onPress={send}>
        <IconSend />
        Send the quotation
      </PushButton>
      <PushButton tone="navy">Keep it</PushButton>
      <PushButton tone="cream" size="sm" style={{ alignSelf: "flex-end" }}>
        Cancel
      </PushButton>
    </View>
  );
}
