import { IconAlertTriangle, IconBox, IconCircleCheck } from "@tabler/icons-react";
import { Badge } from "@/registry/paradise/ui/badge";
import { Card } from "@/registry/paradise/ui/card";
import { List, ListRow } from "@/registry/paradise/ui/list-row";
import { Switch } from "@/registry/paradise/ui/switch";
import { toast } from "@/registry/paradise/ui/toast";

export default function Demo() {
  return (
    <Card className="w-full max-w-md">
      <List aria-label="Orders of today">
        <ListRow
          title="SO-1042"
          text="Acme Refinery"
          leading={<IconBox />}
          trailing={
            <Badge dot variant="info">
              On the road
            </Badge>
          }
          onClick={() => toast.add({ title: "SO-1042" })}
        />
        <ListRow
          title="SO-1043"
          text="Northwind Pipes, 12 valves of 2 inch and the bolts that go with them"
          leading={<IconAlertTriangle />}
          trailing="3 days"
          onClick={() => toast.add({ title: "SO-1043" })}
        />
        <ListRow
          title="Tell me when one is late"
          text="At eight in the morning"
          leading={<IconCircleCheck />}
          control={<Switch defaultChecked />}
        />
      </List>
    </Card>
  );
}
