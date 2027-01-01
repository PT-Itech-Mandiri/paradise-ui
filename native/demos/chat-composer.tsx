import * as React from "react";
import { Text, View } from "react-native";
import { letters, useTheme } from "@/registry/paradise/lib/theme";
import { ChatComposer } from "@/registry/paradise/ui/chat-composer";

export default function Demo() {
  const t = useTheme();
  const [sent, setSent] = React.useState<string[]>([]);
  return (
    <View style={{ alignSelf: "stretch", maxWidth: 448, gap: 12 }}>
      <View accessibilityLabel="Sent" style={{ gap: 4 }}>
        {sent.map((text, i) => (
          // oxlint-disable-next-line react/no-array-index-key
          <Text key={i} style={letters(t, { role: "body" })}>
            {text}
          </Text>
        ))}
      </View>
      <ChatComposer
        onSend={({ text, files }) =>
          setSent((all) => [...all, [text, ...files.map((f) => f.name)].filter(Boolean).join("\n")])
        }
      />
    </View>
  );
}
