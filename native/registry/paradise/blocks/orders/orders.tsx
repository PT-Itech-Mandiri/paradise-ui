import * as React from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";
import { AppShell, type Navigate } from "@/registry/paradise/components/app-shell";
import {
  IconCopy,
  IconDownload,
  IconEye,
  IconFilter,
  IconPlus,
  IconSearch,
  IconTruck,
  IconX,
} from "@/registry/paradise/lib/icons";
import { useWidth } from "@/registry/paradise/lib/layout";
import { useTheme } from "@/registry/paradise/lib/theme";
import { Badge } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import { Card } from "@/registry/paradise/ui/card";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/registry/paradise/ui/context-menu";
import { type Column, DataTable } from "@/registry/paradise/ui/data-table";
import { Drawer, DrawerBody, DrawerContent, DrawerTitle } from "@/registry/paradise/ui/drawer";
import { Drawing, Empty } from "@/registry/paradise/ui/empty";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/registry/paradise/ui/input-group";
import { SelectField } from "@/registry/paradise/ui/select";
import { Tag, TagList } from "@/registry/paradise/ui/tag";
import { Text } from "@/registry/paradise/ui/text";
import { toast } from "@/registry/paradise/ui/toast";
import { PageHeader } from "@/registry/paradise/ui/top-bar";
import { day, money, type Order, ORDERS, PEOPLE, STATES, type State } from "./data";
import { OrderPanel, STATE } from "./order-panel";

const ANY = "any";
/** Two facts in one cell of a phone. A component of its own, so the table takes the width told to it. */
function Numbered({ order }: { order: Order }) {
  return (
    <View>
      <Text role="label">{order.id}</Text>
      <Text role="caption" ink="mutedForeground">
        {order.customer}
      </Text>
    </View>
  );
}
function Worth({ order }: { order: Order }) {
  return (
    <View style={{ alignItems: "flex-end", gap: 2 }}>
      <Text role="small">{money(order.value)}</Text>
      <Badge dot variant={STATE[order.state]}>
        {order.state}
      </Badge>
    </View>
  );
}
const state = (o: Order) => STATES.indexOf(o.state);
/** What there is room for: a phone has two columns, and only a wide one shows goods, day and weight. */
function columnsFor(width: number, beside: boolean): Column<Order>[] {
  if (width < 520)
    return [
      {
        id: "id",
        head: "Order",
        cell: (o) => <Numbered order={o} />,
        sort: (o) => o.id,
        width: 124,
      },
      {
        id: "value",
        head: "Value",
        cell: (o) => <Worth order={o} />,
        sort: (o) => o.value,
        align: "end",
        width: 100,
      },
    ];
  const all: (Column<Order> & { from?: number })[] = [
    { id: "id", head: "Order", cell: (o) => o.id, sort: (o) => o.id, width: 88 },
    { id: "customer", head: "Customer", cell: (o) => o.customer, sort: (o) => o.customer },
    { id: "goods", head: "Goods", cell: (o) => o.goods, sort: (o) => o.goods, from: 860 },
    {
      id: "day",
      head: "Ordered",
      cell: (o) => day(o.day),
      sort: (o) => o.day,
      from: beside ? Number.POSITIVE_INFINITY : 1000,
    },
    {
      id: "tons",
      head: "Tons",
      cell: (o) => o.tons.toFixed(1),
      sort: (o) => o.tons,
      align: "end",
      from: 640,
    },
    { id: "value", head: "Value", cell: (o) => money(o.value), sort: (o) => o.value, align: "end" },
    {
      id: "state",
      head: "State",
      cell: (o) => (
        <Badge dot variant={STATE[o.state]}>
          {o.state}
        </Badge>
      ),
      sort: state,
      width: 100,
    },
  ];
  return all.filter((c) => width >= (c.from ?? 0));
}

export function Orders({ onNavigate }: { onNavigate?: Navigate }) {
  const t = useTheme();
  const window = useWindowDimensions().width;
  const [width, onLayout] = useWidth();
  const beside = width >= 860;
  const [orders, setOrders] = React.useState(ORDERS);
  const [text, setText] = React.useState("");
  const [state, setState] = React.useState<State | typeof ANY>(ANY);
  const [by, setBy] = React.useState<string>(ANY);
  const [chosen, setChosen] = React.useState<ReadonlySet<string>>(new Set());
  // There is room beside the table on a wide screen, so an order is open from the start.
  const [open, setOpen] = React.useState<string | null>(window >= 1200 ? "SO-1053" : null);
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);
  const rows = React.useMemo(() => {
    const find = text.trim().toLowerCase();
    return orders.filter(
      (o) =>
        (state === ANY || o.state === state) &&
        (by === ANY || o.by === by) &&
        (!find || `${o.id} ${o.customer} ${o.goods}`.toLowerCase().includes(find)),
    );
  }, [orders, text, state, by]);
  const order = orders.find((o) => o.id === open);
  // The last order stays in the drawer while it slides away.
  const [last, setLast] = React.useState(order);
  if (order && order !== last) setLast(order);
  const clear = () => {
    setText("");
    setState(ANY);
    setBy(ANY);
  };
  const remove = (id: string) => {
    setOrders((l) => l.filter((o) => o.id !== id));
    setChosen((now) => new Set([...now].filter((one) => one !== id)));
    setOpen(null);
    toast.add({ title: `${id} is deleted`, type: "info" });
  };
  const table = (
    <ContextMenu>
      <ContextMenuTrigger>
        <Card style={{ overflow: "hidden" }}>
          <DataTable
            label="Orders"
            noun="orders"
            rows={rows}
            columns={columnsFor(width, beside && !!order)}
            rowId={(o) => o.id}
            rowName={(o) => o.id}
            size={25}
            selected={chosen}
            onSelectedChange={setChosen}
            onRowClick={(o) => setOpen(o.id)}
            active={open}
            loading={loading}
            empty={
              <Empty
                picture={<Drawing of="rack" />}
                title="No order fits"
                action={
                  <Button variant="outline" onPress={clear}>
                    Clear the filters
                  </Button>
                }
              >
                Try another word, or fewer filters.
              </Empty>
            }
          />
        </Card>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem icon={<IconEye />}>Open</ContextMenuItem>
        <ContextMenuItem icon={<IconCopy />} keys="Ctrl C">
          Copy the number
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem icon={<IconDownload />}>Export this list</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
  return (
    <AppShell
      page="orders"
      crumbs={[{ label: "Home", page: "dashboard" }, { label: "Orders" }]}
      onNavigate={onNavigate}
    >
      <PageHeader title="Orders">
        <Button variant="outline">
          <IconDownload />
          Export
        </Button>
        <Button>
          <IconPlus />
          New order
        </Button>
      </PageHeader>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
        <InputGroup style={{ width: width < 640 ? "100%" : 288 }}>
          <InputGroupAddon>
            <IconSearch />
          </InputGroupAddon>
          <InputGroupInput
            inputMode="search"
            accessibilityLabel="Search orders"
            placeholder="Number, customer or goods"
            value={text}
            onChangeText={setText}
          />
          {!!text && (
            <InputGroupButton accessibilityLabel="Clear the search" onPress={() => setText("")}>
              <IconX />
            </InputGroupButton>
          )}
        </InputGroup>
        <SelectField
          accessibilityLabel="State"
          style={width < 640 ? { flex: 1, minWidth: 130 } : { width: 170 }}
          icon={<IconFilter />}
          value={state}
          onValueChange={setState}
          options={[
            { value: ANY as State | typeof ANY, label: "Any state" },
            ...STATES.map((s) => ({ value: s, label: s })),
          ]}
        />
        <SelectField
          accessibilityLabel="Handled by"
          style={width < 640 ? { flex: 1, minWidth: 130 } : { width: 180 }}
          value={by}
          onValueChange={setBy}
          options={[
            { value: ANY, label: "Anyone" },
            ...PEOPLE.map((p) => ({ value: p, label: p })),
          ]}
        />
        <TagList>
          {state !== ANY && (
            <Tag key="state" onRemove={() => setState(ANY)} removeLabel={`Remove ${state}`}>
              {state}
            </Tag>
          )}
          {by !== ANY && (
            <Tag key="by" onRemove={() => setBy(ANY)} removeLabel={`Remove ${by}`}>
              {by}
            </Tag>
          )}
        </TagList>
        {chosen.size > 0 && (
          <View style={{ marginStart: "auto", flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Text role="small">{chosen.size} chosen</Text>
            <Button
              size="sm"
              variant="secondary"
              onPress={() => {
                toast.add({ title: `${chosen.size} trucks booked`, type: "success" });
                setChosen(new Set());
              }}
            >
              <IconTruck />
              Book trucks
            </Button>
          </View>
        )}
      </View>
      <View
        onLayout={onLayout}
        style={{ flexDirection: "row", alignItems: "flex-start", gap: t.size.gapBox }}
      >
        <View style={{ flex: 1, minWidth: 0 }}>{table}</View>
        {beside && order && (
          <Card style={{ width: 340 }}>
            <ScrollView contentContainerStyle={{ padding: 20 }}>
              <OrderPanel
                key={order.id}
                order={order}
                onDelete={remove}
                head={
                  <IconButton label="Close the order" size="icon-sm" onPress={() => setOpen(null)}>
                    <IconX />
                  </IconButton>
                }
              />
            </ScrollView>
          </Card>
        )}
      </View>
      <Drawer side="bottom" open={!beside && !!order} onOpenChange={(on) => !on && setOpen(null)}>
        <DrawerContent>
          <DrawerBody style={{ paddingTop: 16 }}>
            {last && (
              <OrderPanel
                key={last.id}
                order={last}
                onDelete={remove}
                title={<DrawerTitle>{last.id}</DrawerTitle>}
                head={<View style={{ width: 24 }} />}
              />
            )}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </AppShell>
  );
}
