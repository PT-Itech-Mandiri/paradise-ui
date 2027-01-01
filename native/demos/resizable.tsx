import { View } from "react-native";
import { useTheme } from "@/registry/paradise/lib/theme";
import { ResizableGroup, ResizableHandle, ResizablePanel } from "@/registry/paradise/ui/resizable";

export default function Demo() {
  const t = useTheme();
  return (
    <View
      style={{
        height: 224,
        width: "100%",
        maxWidth: 576,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: t.colors.edge,
        borderRadius: t.radius.field,
        backgroundColor: t.colors.card,
      }}
    >
      <ResizableGroup>
        <ResizablePanel defaultSize="35%" minSize="20%" style={{ padding: 16 }}>
          Orders
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel minSize="30%" style={{ padding: 16 }}>
          The order that is open
        </ResizablePanel>
      </ResizableGroup>
    </View>
  );
}
