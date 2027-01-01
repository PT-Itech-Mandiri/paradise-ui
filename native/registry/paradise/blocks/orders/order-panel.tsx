import * as React from "react";
import { View } from "react-native";
import {
  IconCheck,
  IconCopy,
  IconDots,
  IconPrinter,
  IconTrash,
  IconTruck,
} from "@/registry/paradise/lib/icons";
import { useTheme } from "@/registry/paradise/lib/theme";
import { AlertDialog, AlertDialogContent } from "@/registry/paradise/ui/alert-dialog";
import { Avatar } from "@/registry/paradise/ui/avatar";
import { Badge, type BadgeVariant } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import { ButtonGroup } from "@/registry/paradise/ui/button-group";
import { Comment } from "@/registry/paradise/ui/comment";
import { DescriptionList } from "@/registry/paradise/ui/description-list";
import { FileItem } from "@/registry/paradise/ui/file-item";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/registry/paradise/ui/menu";
import { Separator } from "@/registry/paradise/ui/separator";
import { Tab, TabPanel, Tabs, TabsList } from "@/registry/paradise/ui/tabs";
import { Text } from "@/registry/paradise/ui/text";
import { Timeline, TimelineItem } from "@/registry/paradise/ui/timeline";
import { toast } from "@/registry/paradise/ui/toast";
import { day, money, type Order, type State } from "./data";

export const STATE: Record<State, BadgeVariant> = {
  New: "neutral",
  Late: "destructive",
  Packing: "warning",
  "On the road": "info",
  Delivered: "success",
};
/** The order beside the table, and in a drawer on a phone. `title` is its heading. */
export function OrderPanel({
  order,
  onDelete,
  title,
  head,
}: {
  order: Order;
  onDelete: (id: string) => void;
  title?: React.ReactNode;
  head?: React.ReactNode;
}) {
  const t = useTheme();
  const [asking, setAsking] = React.useState(false);
  const [truck, setTruck] = React.useState<"idle" | "loading" | "done">("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const book = () => {
    if (truck === "loading") return;
    setTruck("loading");
    timer.current = setTimeout(() => {
      setTruck("done");
      toast.add({
        title: `Truck booked for ${order.id}`,
        type: "success",
        actionProps: { children: "Undo", onPress: () => setTruck("idle") },
      });
      timer.current = setTimeout(() => setTruck("idle"), 1600);
    }, 700);
  };
  return (
    <View style={{ gap: 16 }}>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          {title ?? <Text role="heading">{order.id}</Text>}
          <Text role="small" ink="mutedForeground">
            {order.customer}
          </Text>
        </View>
        <Badge dot variant={STATE[order.state]}>
          {order.state}
        </Badge>
        {head}
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Button loading={truck === "loading"} onPress={book} style={{ flex: 1 }}>
          {truck === "done" ? <IconCheck /> : <IconTruck />}
          {truck === "done" ? "Booked" : "Book a truck"}
        </Button>
        <ButtonGroup>
          <IconButton label="Print the delivery note" variant="outline">
            <IconPrinter />
          </IconButton>
          <Menu>
            <MenuTrigger render={<IconButton label="More actions" variant="outline" />}>
              <IconDots />
            </MenuTrigger>
            <MenuContent>
              <MenuItem icon={<IconCopy />}>Order the same again</MenuItem>
              <MenuSeparator />
              <MenuItem icon={<IconTrash />} danger onPress={() => setAsking(true)}>
                Delete order
              </MenuItem>
            </MenuContent>
          </Menu>
        </ButtonGroup>
      </View>
      <Tabs defaultValue="facts" style={{ gap: 12 }}>
        <TabsList accessibilityLabel="Parts of the order">
          <Tab value="facts">Facts</Tab>
          <Tab value="way">On its way</Tab>
          <Tab value="talk">Remarks</Tab>
        </TabsList>
        <TabPanel value="facts" style={{ gap: 16 }}>
          <DescriptionList
            items={[
              { term: "Goods", value: order.goods },
              { term: "Ordered", value: day(order.day) },
              { term: "Weight", value: `${order.tons.toFixed(1)} t` },
              { term: "Value", value: money(order.value) },
              {
                term: "Handled by",
                value: (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Avatar name={order.by} size="sm" />
                    <Text role="small">{order.by}</Text>
                  </View>
                ),
              },
            ]}
          />
          <Separator label="Papers" />
          <View style={{ gap: 8 }}>
            <FileItem name={`${order.id}-packing-list.pdf`} size={184_000} />
            <FileItem name="mill-certificate.pdf" size={2_410_000} note="Heat 77A120" />
          </View>
        </TabPanel>
        <TabPanel value="way">
          <Timeline>
            <TimelineItem
              tone="success"
              title="Order confirmed"
              time={`${day(order.day)}, 09:20`}
            />
            <TimelineItem
              tone={order.state === "New" ? "default" : "success"}
              title="Packed"
              time="Warehouse 2"
            />
            <TimelineItem
              tone={order.state === "Late" ? "destructive" : "default"}
              title={order.state === "Late" ? "Truck has not left" : "On the road"}
            />
            <TimelineItem
              tone={order.state === "Delivered" ? "success" : "default"}
              title="Signed for"
            />
          </Timeline>
        </TabPanel>
        <TabPanel value="talk">
          <Comment name="Warehouse lead" role="Warehouse" time="2 hours ago">
            The end caps are on. Two pipes have a scratch, photos are with the papers.
          </Comment>
        </TabPanel>
      </Tabs>
      <View style={{ height: t.size.padCell }} />
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent
          danger
          icon={<IconTrash />}
          title={`Delete ${order.id}?`}
          action="Delete order"
          onAction={() => onDelete(order.id)}
        >
          Its papers and remarks go with it. This cannot be undone.
        </AlertDialogContent>
      </AlertDialog>
    </View>
  );
}
