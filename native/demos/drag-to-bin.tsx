import { View } from "react-native";
import { DRAWINGS } from "@/registry/paradise/lib/gesture-art";
import { Picture } from "@/registry/paradise/lib/picture";
import { DragToBin } from "@/registry/paradise/ui/drag-to-bin";

// A small print with a white edge, as from a photo booth.
const PRINTS = DRAWINGS.map((of) => ({
  id: of.id,
  name: of.name,
  node: (
    <View
      style={{
        flex: 1,
        padding: 6,
        borderRadius: 4,
        backgroundColor: "#F7ECD8",
        boxShadow: "0px 2px 8px 0px rgba(20, 12, 20, 0.26)",
      }}
    >
      <Picture src={of.src} />
    </View>
  ),
}));
export default function Demo() {
  return <DragToBin label="Prints" items={PRINTS} cell={[84, 98]} empty="All thrown away" />;
}
