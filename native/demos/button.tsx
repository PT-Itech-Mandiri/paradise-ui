import { View } from "react-native";
import { IconArrowRight, IconPlus } from "@/registry/paradise/lib/icons";
import { Button } from "@/registry/paradise/ui/button";
import { IconButton } from "@/registry/paradise/ui/icon-button";

const row = {
  flexDirection: "row",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "center",
  gap: 12,
} as const;
export default function Demo() {
  return (
    <View style={{ gap: 20 }}>
      <View style={row}>
        <Button>Send order</Button>
        <Button variant="secondary">Keep draft</Button>
        <Button variant="outline">Preview</Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="destructive">Delete</Button>
        <Button variant="link">Read more</Button>
      </View>
      <View style={row}>
        <Button size="sm">Small</Button>
        <Button>
          <IconPlus />
          Usual
        </Button>
        <Button size="lg">
          Large
          <IconArrowRight />
        </Button>
        <IconButton label="Add" variant="outline">
          <IconPlus />
        </IconButton>
        <Button loading>Sending</Button>
        <Button disabled>Not now</Button>
      </View>
    </View>
  );
}
