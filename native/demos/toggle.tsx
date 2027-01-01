import { View } from "react-native";
import { IconBold, IconHeart } from "@/registry/paradise/lib/icons";
import { Toggle } from "@/registry/paradise/ui/toggle";

export default function Demo() {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
      <Toggle accessibilityLabel="Bold" defaultPressed>
        <IconBold />
      </Toggle>
      <Toggle>
        <IconHeart />
        Keep in my list
      </Toggle>
      <Toggle disabled>Off</Toggle>
    </View>
  );
}
