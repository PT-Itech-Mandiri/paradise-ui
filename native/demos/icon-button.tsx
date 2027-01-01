import { View } from "react-native";
import { IconPlus, IconPrinter, IconTrash } from "@/registry/paradise/lib/icons";
import { IconButton } from "@/registry/paradise/ui/icon-button";

export default function Demo() {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
      <IconButton label="Print">
        <IconPrinter />
      </IconButton>
      <IconButton label="Add" variant="outline">
        <IconPlus />
      </IconButton>
      <IconButton label="Delete" variant="destructive" size="icon-sm">
        <IconTrash />
      </IconButton>
      <IconButton label="Add an order" variant="default" size="icon-lg">
        <IconPlus />
      </IconButton>
    </View>
  );
}
