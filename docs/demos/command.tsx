import { IconBox, IconFileInvoice, IconPlus, IconTruck } from "@tabler/icons-react";
import * as React from "react";
import { Button } from "@/registry/paradise/ui/button";
import { CommandPalette } from "@/registry/paradise/ui/command";
import { Kbd, KbdGroup } from "@/registry/paradise/ui/kbd";
import { toast } from "@/registry/paradise/ui/toast";

const say = (title: string) => () => toast.add({ title });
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
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open the palette
        <KbdGroup>
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>
      <CommandPalette open={open} onOpenChange={setOpen} groups={GROUPS} />
    </>
  );
}
