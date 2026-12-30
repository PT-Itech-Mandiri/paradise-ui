import { IconBell } from "@tabler/icons-react";
import { Badge, CountBadge } from "@/registry/paradise/ui/badge";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <Badge>New</Badge>
      <Badge variant="neutral">Draft</Badge>
      <Badge variant="outline">SCH 40</Badge>
      <Badge dot variant="success">
        Delivered
      </Badge>
      <Badge dot variant="warning">
        Packing
      </Badge>
      <Badge dot variant="info">
        On the road
      </Badge>
      <Badge dot variant="destructive">
        Late
      </Badge>
      <span className="relative ml-2">
        <IconBell aria-hidden />
        <CountBadge count={128} label="unread" className="absolute -top-2 left-3" />
      </span>
    </div>
  );
}
