import { View } from "react-native";
import { ChatBubble, ChatTyping } from "@/registry/paradise/ui/chat-bubble";

export default function Demo() {
  return (
    <View style={{ alignSelf: "stretch", maxWidth: 448 }}>
      <ChatBubble name="Planner" time="10:02">
        Where is our pipe?
      </ChatBubble>
      <ChatBubble mine name="You" time="10:05" state="read">
        On truck 7. It is with you before noon.
      </ChatBubble>
      <ChatBubble mine first={false} name="You" time="10:06" state="sent">
        36 pipes, 12.4 tons.
      </ChatBubble>
      <ChatTyping name="Planner" />
    </View>
  );
}
