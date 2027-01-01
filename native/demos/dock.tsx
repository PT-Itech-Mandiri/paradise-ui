import * as React from "react";
import { View } from "react-native";
import {
  IconBooks,
  IconCalendar,
  IconCamera,
  IconHome,
  IconMap2,
  IconMusic,
  IconNotes,
} from "@/registry/paradise/lib/icons";
import { Dock } from "@/registry/paradise/ui/dock";
import { Text } from "@/registry/paradise/ui/text";

const PLACES = [
  ["Home", IconHome],
  ["Notes", IconNotes],
  ["Plans", IconCalendar],
  ["Books", IconBooks],
  ["Map", IconMap2],
  ["Music", IconMusic],
  ["Camera", IconCamera],
] as const;
export default function Demo() {
  const [at, setAt] = React.useState("Home");
  return (
    <View style={{ width: "100%", alignItems: "center", gap: 24 }}>
      <Dock
        label="Places"
        items={PLACES.map(([label, Icon]) => ({
          id: label,
          label,
          icon: <Icon />,
          current: at === label,
          onPress: () => setAt(label),
        }))}
      />
      <Text>You are at {at}</Text>
    </View>
  );
}
