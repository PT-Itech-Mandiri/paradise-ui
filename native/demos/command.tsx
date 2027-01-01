import * as React from "react";
import { View } from "react-native";
import { IconBox, IconFileInvoice, IconPlus, IconTruck } from "@/registry/paradise/lib/icons";
import { Button } from "@/registry/paradise/ui/button";
import { CommandPalette } from "@/registry/paradise/ui/command";
import { Kbd, KbdGroup } from "@/registry/paradise/ui/kbd";
import { toast } from "@/registry/paradise/ui/toast";

const say = (title: string) => () => void toast.add({ title });
const GROUPS = [
  {
    label: "Pages",
    items: [
      { id: "orders", label: "Orders", icon: <IconTruck />, run: say("Orders") },
      {
        id: "products",
        label: "Products",
        icon: <IconBox />,
        words: "stock goods",
        run: say("Products"),
      },
    ],
  },
  {
    label: "Actions",
    items: [
      { id: "new", label: "New order", icon: <IconPlus />, keys: "N", run: say("New order") },
      {
        id: "quote",
        label: "New quotation",
        icon: <IconFileInvoice />,
        words: "price offer",
        run: say("New quotation"),
      },
    ],
  },
];
export default function Demo() {
  const [open, setOpen] = React.useState(false);
  return (
    <View style={{ alignItems: "flex-start" }}>
      <Button variant="outline" onPress={() => setOpen(true)}>
        Open the palette
        <KbdGroup>
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>
      <CommandPalette open={open} onOpenChange={setOpen} groups={GROUPS} />
    </View>
  );
}
