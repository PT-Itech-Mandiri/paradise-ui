import * as React from "react";
import { View } from "react-native";
import { SlideUnlock } from "@/registry/paradise/ui/slide-unlock";
import { Text } from "@/registry/paradise/ui/text";

export default function Demo() {
  const [count, setCount] = React.useState(0);
  return (
    <View style={{ alignItems: "center", gap: 8 }}>
      <SlideUnlock
        label="Slide to release order"
        done="Released"
        onUnlock={() => setCount((n) => n + 1)}
      />
      <Text role="caption" ink="mutedForeground">
        {`${count} released`}
      </Text>
    </View>
  );
}
