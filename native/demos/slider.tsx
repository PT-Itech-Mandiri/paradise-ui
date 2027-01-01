import { View } from "react-native";
import { Slider } from "@/registry/paradise/ui/slider";

export default function Demo() {
  return (
    <View style={{ gap: 24 }}>
      <Slider label="Discount" defaultValue={5} max={15} />
      <Slider label="Weight in tons" defaultValue={[4, 18]} max={30} />
    </View>
  );
}
