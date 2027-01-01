import * as React from "react";
import { View } from "react-native";
import { IconHome, IconInbox, IconList, IconSettings } from "@/registry/paradise/lib/icons";
import { useTheme } from "@/registry/paradise/lib/theme";
import { BottomBar, BottomBarItem } from "@/registry/paradise/ui/bottom-bar";
import { Text } from "@/registry/paradise/ui/text";

const PLACES = [
  { id: "home", name: "Home", icon: <IconHome /> },
  { id: "tasks", name: "Tasks", icon: <IconList /> },
  { id: "inbox", name: "Inbox", icon: <IconInbox />, waiting: 3 },
  { id: "settings", name: "Settings", icon: <IconSettings /> },
];
export default function Demo() {
  const t = useTheme();
  const [at, setAt] = React.useState("home");
  return (
    <View
      style={{
        width: "100%",
        maxWidth: 384,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: t.colors.border,
        borderRadius: t.radius.box,
        backgroundColor: t.colors.background,
      }}
    >
      <Text ink="mutedForeground" style={{ padding: 16 }}>
        On a page it stays at the foot of the phone.
      </Text>
      <BottomBar fixed={false} label="Demo places">
        {PLACES.map((p) => (
          <BottomBarItem
            key={p.id}
            icon={p.icon}
            badge={p.waiting}
            active={at === p.id}
            onPress={() => setAt(p.id)}
          >
            {p.name}
          </BottomBarItem>
        ))}
      </BottomBar>
    </View>
  );
}
