import { IconBox, IconHome, IconMessage, IconTruck } from "@tabler/icons-react";
import { CountBadge } from "@/registry/paradise/ui/badge";
import {
  Sidebar,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/registry/paradise/ui/sidebar";

const HERE = "#/components/sidebar";
export default function Demo() {
  return (
    <SidebarProvider className="h-80 min-h-0 overflow-hidden rounded-(--r-field) border border-border">
      <Sidebar className="h-full" label="Example">
        <SidebarHeader>
          <span className="font-bold group-data-narrow/sidebar:hidden">Example Pipe Co.</span>
        </SidebarHeader>
        <SidebarGroup label="Work">
          <SidebarItem href={HERE} icon={<IconHome />} active>
            Home
          </SidebarItem>
          <SidebarItem
            href={HERE}
            icon={<IconTruck />}
            badge={<CountBadge count={12} label="open" />}
          >
            Orders
          </SidebarItem>
          <SidebarItem href={HERE} icon={<IconBox />}>
            Products
          </SidebarItem>
          <SidebarItem href={HERE} icon={<IconMessage />}>
            Inbox
          </SidebarItem>
        </SidebarGroup>
      </Sidebar>
      <div className="p-4">
        <SidebarTrigger className="ml-0" />
      </div>
    </SidebarProvider>
  );
}
