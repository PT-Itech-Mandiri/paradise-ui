import { DrawerStack } from "@/registry/paradise/ui/drawer-stack";

export default function Demo() {
  return (
    <DrawerStack
      label="Order SO-1042"
      defaultValue="papers"
      items={[
        {
          id: "lines",
          label: "Lines",
          note: "12 items",
          children: <p>Twelve lines, all in stock. The heaviest box weighs 18 kg.</p>,
        },
        {
          id: "papers",
          label: "Papers",
          note: "3 files",
          children: <p>Invoice, packing list and certificate of origin. All three are signed.</p>,
        },
        {
          id: "notes",
          label: "Notes",
          children: <p>Call the gate before arriving. Deliver to dock 4.</p>,
        },
      ]}
    />
  );
}
