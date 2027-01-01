import { View } from "react-native";
import { Avatar, AvatarGroup } from "@/registry/paradise/ui/avatar";

const CREW = [
  "Ada Flange",
  "Mira Gasket",
  "Rudi Elbow",
  "Tom Valve",
  "Sari Weldneck",
  "Budi Reducer",
];
export default function Demo() {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 20 }}>
      <Avatar name="Ada Flange" size="sm" />
      <Avatar name="Mira Gasket" status="online" />
      <Avatar name="Rudi Elbow" size="lg" status="away" />
      <Avatar name="Tom Valve" size="xl" />
      <AvatarGroup names={CREW} />
    </View>
  );
}
