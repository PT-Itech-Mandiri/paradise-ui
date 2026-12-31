"use client";
import {
  IconCheck,
  IconCopy,
  IconDots,
  IconPrinter,
  IconTrash,
  IconTruck,
  IconX,
} from "@tabler/icons-react";
import * as React from "react";
import { useWork } from "@/registry/paradise/hooks/use-work";
import { Turn } from "@/registry/paradise/lib/motion";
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
import { Spinner } from "@/registry/paradise/ui/spinner";
import { Tab, TabPanel, TabPanels, Tabs, TabsList } from "@/registry/paradise/ui/tabs";
import { Timeline, TimelineItem } from "@/registry/paradise/ui/timeline";
import { toast } from "@/registry/paradise/ui/toast";
import { day, money, type Order, type State } from "./data";

/** In front of the words, so that it works with any button a project has. */
const SIGN = {
  idle: <IconTruck aria-hidden />,
  loading: <Spinner />,
  done: <IconCheck aria-label="Done" />,
  error: <IconX aria-label="That did not work" />,
};

export const STATE: Record<State, BadgeVariant> = {
  New: "neutral",
  Late: "destructive",
  Packing: "warning",
  "On the road": "info",
  Delivered: "success",
};
/** The order beside the table, and in a drawer on a phone. */
export function OrderPanel({
  order,
  onDelete,
  head,
}: {
  order: Order;
  onDelete: (id: string) => void;
  head?: React.ReactNode;
}) {
  const [asking, setAsking] = React.useState(false);
  const truck = useWork(async () => {
    await new Promise((done) => setTimeout(done, 700));
    toast.add({
      title: `Truck booked for ${order.id}`,
      type: "success",
      actionProps: { children: "Undo" },
    });
  });
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-xl wrap-anywhere font-heading font-(weight:--w-title) tracking-(--track-title)">
            {order.id}
          </h2>
          <p className="text-(length:--fs-control) text-muted-foreground">{order.customer}</p>
        </div>
        <Badge dot variant={STATE[order.state]} className="mt-1">
          {order.state}
        </Badge>
        {head}
      </div>
      <div className="flex gap-2">
        <Button
          className="flex-1"
          aria-busy={truck.state === "loading"}
          onClick={() => void truck.run()}
        >
          <Turn on={truck.state} way="pop" className="flex">
            {SIGN[truck.state]}
          </Turn>
          Book a truck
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
              <MenuItem icon={<IconTrash />} danger onClick={() => setAsking(true)}>
                Delete order
              </MenuItem>
            </MenuContent>
          </Menu>
        </ButtonGroup>
      </div>
      <Tabs defaultValue="facts" className="gap-3">
        <TabsList aria-label="Parts of the order">
          <Tab value="facts">Facts</Tab>
          <Tab value="way">On its way</Tab>
          <Tab value="talk">Remarks</Tab>
        </TabsList>
        <TabPanels>
          <TabPanel value="facts" className="flex flex-col gap-4">
            <DescriptionList
              items={[
                { term: "Goods", value: order.goods },
                { term: "Ordered", value: day(order.day) },
                { term: "Weight", value: `${order.tons.toFixed(1)} t` },
                { term: "Value", value: money(order.value) },
                {
                  term: "Handled by",
                  value: (
                    <span className="flex items-center gap-2">
                      <Avatar name={order.by} size="sm" />
                      {order.by}
                    </span>
                  ),
                },
              ]}
            />
            <Separator label="Papers" />
            <div className="flex flex-col gap-2">
              <FileItem
                name={`${order.id}-packing-list.pdf`}
                size={184_000}
                href="#/screens/orders"
              />
              <FileItem
                name="mill-certificate.pdf"
                size={2_410_000}
                note="Heat 77A120"
                href="#/screens/orders"
              />
            </div>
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
            <Comment name="Rudi Elbow" role="Warehouse" time="2 hours ago">
              The end caps are on. Two pipes have a scratch, photos are with the papers.
            </Comment>
          </TabPanel>
        </TabPanels>
      </Tabs>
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
    </div>
  );
}
