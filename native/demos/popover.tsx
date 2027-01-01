import { View } from "react-native";
import { Button } from "@/registry/paradise/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverText,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/paradise/ui/popover";

export default function Demo() {
  return (
    <View style={{ alignItems: "flex-start" }}>
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>What is SCH 40?</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Schedule 40</PopoverTitle>
          <PopoverText>How thick the wall of a pipe is. For 6 inch it is 7.1 mm.</PopoverText>
          <Button variant="link">All sizes</Button>
        </PopoverContent>
      </Popover>
    </View>
  );
}
