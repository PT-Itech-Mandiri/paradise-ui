import { View } from "react-native";
import { Button } from "@/registry/paradise/ui/button";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/paradise/ui/drawer";
import { List, ListRow } from "@/registry/paradise/ui/list-row";

export default function Demo() {
  return (
    <View style={{ alignItems: "flex-start" }}>
      <Drawer side="bottom">
        <DrawerTrigger render={<Button variant="outline" />}>From below</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>SO-1042</DrawerTitle>
            <DrawerDescription>Acme Refinery</DrawerDescription>
          </DrawerHeader>
          <DrawerBody style={{ paddingHorizontal: 0 }}>
            <List>
              <ListRow title="Goods" trailing="Seamless pipe 6 in" />
              <ListRow title="Weight" trailing="12.4 t" />
              <ListRow title="Due" trailing="28 December" />
            </List>
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose render={<Button />}>Book a truck</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </View>
  );
}
