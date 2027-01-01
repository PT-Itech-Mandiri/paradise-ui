import { View } from "react-native";
import { IconBox, IconHome, IconMessage, IconTruck } from "@/registry/paradise/lib/icons";
import { useTheme } from "@/registry/paradise/lib/theme";
import { CountBadge } from "@/registry/paradise/ui/badge";
import {
  Sidebar,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/registry/paradise/ui/sidebar";

function Name() {
  const { narrow, phone } = useSidebar();
  return narrow && !phone ? null : <SidebarHeader>Example menu</SidebarHeader>;
}
export default function Demo() {
  const t = useTheme();
  return (
    <View
      style={{
        height: 320,
        width: "100%",
        overflow: "hidden",
        borderWidth: 1,
        borderColor: t.colors.border,
        borderRadius: t.radius.field,
      }}
    >
      <SidebarProvider>
        <Sidebar label="Example">
          <Name />
          <SidebarGroup label="Work">
            <SidebarItem icon={<IconHome />} active>
              Home
            </SidebarItem>
            <SidebarItem icon={<IconTruck />} badge={<CountBadge count={12} label="open" />}>
              Orders
            </SidebarItem>
            <SidebarItem icon={<IconBox />}>Products</SidebarItem>
            <SidebarItem icon={<IconMessage />}>Inbox</SidebarItem>
          </SidebarGroup>
        </Sidebar>
        <View style={{ flex: 1, padding: 16 }}>
          <SidebarTrigger style={{ marginStart: 0 }} />
        </View>
      </SidebarProvider>
    </View>
  );
}
