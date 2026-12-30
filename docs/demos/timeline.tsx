import { IconCheck, IconPackage, IconTruck } from "@tabler/icons-react";
import { Timeline, TimelineItem } from "@/registry/paradise/ui/timeline";

export default function Demo() {
  return (
    <Timeline className="w-full max-w-sm">
      <TimelineItem
        icon={<IconTruck />}
        tone="primary"
        title="Left the warehouse"
        time="Today, 09:40"
      >
        Truck 7, two pallets
      </TimelineItem>
      <TimelineItem icon={<IconPackage />} title="Packed" time="Today, 08:15" />
      <TimelineItem
        icon={<IconCheck />}
        tone="success"
        title="Order confirmed"
        time="Yesterday, 16:02"
      />
    </Timeline>
  );
}
