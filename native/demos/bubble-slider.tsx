import { View } from "react-native";
import { BubbleSlider } from "@/registry/paradise/ui/bubble-slider";

export default function Demo() {
  return (
    <View style={{ paddingTop: 40, maxWidth: 384, width: "100%" }}>
      <BubbleSlider label="Discount" defaultValue={35} format={(n) => `${n} %`} />
    </View>
  );
}
