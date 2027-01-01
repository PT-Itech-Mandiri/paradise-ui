import { View } from "react-native";
import { IconCopy, IconPrinter, IconTrash } from "@/registry/paradise/lib/icons";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { Tooltip, TooltipProvider } from "@/registry/paradise/ui/tooltip";

export default function Demo() {
  return (
    <TooltipProvider>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Tooltip label="Print" keys="Ctrl P">
          <IconButton label="Print" variant="outline">
            <IconPrinter />
          </IconButton>
        </Tooltip>
        <Tooltip label="Copy" keys="Ctrl C">
          <IconButton label="Copy" variant="outline">
            <IconCopy />
          </IconButton>
        </Tooltip>
        <Tooltip label="Delete" side="bottom">
          <IconButton label="Delete" variant="outline">
            <IconTrash />
          </IconButton>
        </Tooltip>
      </View>
    </TooltipProvider>
  );
}
