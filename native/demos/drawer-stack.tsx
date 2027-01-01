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
          children: "Twelve lines, all in stock. The heaviest box weighs 18 kg.",
        },
        {
          id: "papers",
          label: "Papers",
          note: "3 files",
          children: "Packing list, test report and certificate of origin. All three are signed.",
        },
        {
          id: "notes",
          label: "Notes",
          children: "Call the gate before arriving. Deliver to dock 4.",
        },
      ]}
    />
  );
}
