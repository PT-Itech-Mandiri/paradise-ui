import { View } from "react-native";
import { Badge, CountBadge } from "@/registry/paradise/ui/badge";

export default function Demo() {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
      <Badge>Draft</Badge>
      <Badge dot variant="info">
        On the road
      </Badge>
      <Badge dot variant="success">
        Paid
      </Badge>
      <Badge dot variant="warning">
        Waits for papers
      </Badge>
      <Badge variant="destructive">Late</Badge>
      <Badge variant="outline">Copy</Badge>
      <CountBadge count={128} label="unread" />
    </View>
  );
}
