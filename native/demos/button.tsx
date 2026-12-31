import { View } from "react-native";
import { IconChevronRight, IconSearch } from "@/registry/paradise/lib/icons";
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
          <IconSearch />
          Usual
        </Button>
        <Button size="lg">
          Large
          <IconChevronRight />
        </Button>
        <IconButton label="Search" variant="outline">
          <IconSearch />
        </IconButton>
        <Button loading>Sending</Button>
        <Button disabled>Not now</Button>
      </View>
    </View>
  );
}
