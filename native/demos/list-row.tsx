import { IconAlertTriangle, IconCircleCheck, IconInbox } from "@/registry/paradise/lib/icons";
import { Badge } from "@/registry/paradise/ui/badge";
import { Card } from "@/registry/paradise/ui/card";
import { List, ListRow } from "@/registry/paradise/ui/list-row";
import { Switch } from "@/registry/paradise/ui/switch";
import { toast } from "@/registry/paradise/ui/toast";

export default function Demo() {
  return (
    <Card>
      <List accessibilityLabel="Orders of today">
        <ListRow
          title="SO-1042"
          text="Acme Refinery"
          leading={<IconInbox />}
          trailing={
            <Badge dot variant="info">
              On the road
            </Badge>
          }
          onPress={() => toast.add({ title: "SO-1042" })}
        />
        <ListRow
          title="SO-1043"
          text="Northwind Pipes, 12 valves of 2 inch and the bolts that go with them"
          leading={<IconAlertTriangle />}
          trailing="3 days"
          onPress={() => toast.add({ title: "SO-1043" })}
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
