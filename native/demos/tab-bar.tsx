import * as React from "react";
import { IconBox, IconHome, IconMessage, IconSettings } from "@/registry/paradise/lib/icons";
import { Card } from "@/registry/paradise/ui/card";
import { TabBar, TabBarItem } from "@/registry/paradise/ui/tab-bar";

export default function Demo() {
  const [at, setAt] = React.useState("orders");
  return (
    <Card style={{ overflow: "hidden" }}>
      <TabBar label="Places" value={at} onValueChange={setAt} safe={false}>
        <TabBarItem value="home" icon={<IconHome />}>
          Home
        </TabBarItem>
        <TabBarItem value="orders" icon={<IconBox />}>
          Orders
        </TabBarItem>
        <TabBarItem value="messages" icon={<IconMessage />} count={3} countLabel="unread">
          Messages
        </TabBarItem>
        <TabBarItem value="settings" icon={<IconSettings />}>
          Settings
        </TabBarItem>
      </TabBar>
    </Card>
  );
}
