import { View } from "react-native";
import { Badge } from "@/registry/paradise/ui/badge";
import { TactileCard } from "@/registry/paradise/ui/tactile-card";
import { Text } from "@/registry/paradise/ui/text";

export default function Demo() {
  return (
    <TactileCard tone="navy" onPress={() => undefined} style={{ width: "100%", maxWidth: 320 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <Text role="code" ink="mutedForeground">
          TRIP 0884
        </Text>
        <Badge variant="success" dot>
          Ready
        </Badge>
      </View>
      <Text role="subheading" style={{ marginTop: 8 }}>
        Lake walk, north shore
      </Text>
      <Text ink="mutedForeground" style={{ marginTop: 4 }}>
        18 places left for the afternoon group.
      </Text>
    </TactileCard>
  );
}
