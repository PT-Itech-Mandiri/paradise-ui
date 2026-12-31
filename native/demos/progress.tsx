import { View } from "react-native";
import { Progress } from "@/registry/paradise/ui/progress";

export default function Demo() {
  return (
    <View style={{ gap: 20 }}>
      <Progress label="Counting the yard" value={65} />
      <Progress label="Asking the server" value={null} showValue={false} />
    </View>
  );
}
