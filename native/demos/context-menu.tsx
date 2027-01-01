import { Text } from "react-native";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/registry/paradise/ui/context-menu";

export default function Demo() {
  const t = useTheme();
  return (
    <ContextMenu>
      <ContextMenuTrigger
        style={{
          height: 144,
          alignSelf: "stretch",
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 24,
          borderRadius: t.radius.field,
          borderWidth: 2,
          borderStyle: "dashed",
          borderColor: t.colors.input,
        }}
      >
        <Text
          style={[letters(t, { role: "body", ink: "mutedForeground" }), { textAlign: "center" }]}
        >
          Right click here, or press long
        </Text>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>Open</ContextMenuItem>
        <ContextMenuItem keys="Ctrl C">Copy</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem danger>Delete</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
