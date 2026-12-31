"use client";
import {
  IconCopy,
  IconDownload,
  IconEye,
  IconFilter,
  IconPlus,
  IconSearch,
  IconTruck,
  IconX,
} from "@tabler/icons-react";
import * as React from "react";
import { AppShell } from "@/registry/paradise/components/app-shell";
import { useMedia } from "@/registry/paradise/hooks/use-media";
import { Presence } from "@/registry/paradise/lib/motion";
import { think } from "@/registry/paradise/lib/pipo-poses";
import { Badge } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/registry/paradise/ui/context-menu";
import { type Column, DataTable } from "@/registry/paradise/ui/data-table";
import { Drawer, DrawerContent, DrawerTitle } from "@/registry/paradise/ui/drawer";
import { Empty } from "@/registry/paradise/ui/empty";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/registry/paradise/ui/input-group";
import { Pipo } from "@/registry/paradise/ui/pipo";
import { ResizableGroup, ResizableHandle, ResizablePanel } from "@/registry/paradise/ui/resizable";
import { SelectField } from "@/registry/paradise/ui/select";
import { Tag, TagList } from "@/registry/paradise/ui/tag";
import { toast } from "@/registry/paradise/ui/toast";
import { PageHeader } from "@/registry/paradise/ui/top-bar";
import { day, money, type Order, ORDERS, PEOPLE, STATES, type State } from "./data";
import { OrderPanel, STATE } from "./order-panel";

const COLUMNS: Column<Order>[] = [
  {
    id: "id",
    head: "Order",
    cell: (o) => <span className="font-semibold">{o.id}</span>,
    sort: (o) => o.id,
    className: "whitespace-nowrap",
  },
  {
    id: "customer",
    head: "Customer",
    cell: (o) => o.customer,
    sort: (o) => o.customer,
    className: "min-w-40",
  },
  {
    id: "goods",
    head: "Goods",
    cell: (o) => <span className="text-muted-foreground">{o.goods}</span>,
    sort: (o) => o.goods,
    className: "min-w-46 max-sm:hidden",
  },
  {
    id: "day",
    head: "Ordered",
    cell: (o) => day(o.day),
    sort: (o) => o.day,
    className: "whitespace-nowrap max-md:hidden",
  },
  {
    id: "tons",
    head: "Tons",
    cell: (o) => o.tons.toFixed(1),
    sort: (o) => o.tons,
    align: "end",
    className: "max-md:hidden",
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
    sort: (o) => STATES.indexOf(o.state),
  },
];
/** Without the day while an order is open beside the table: it says the day itself. */
const BESIDE = COLUMNS.filter((c) => c.id !== "day");
const ANY = "any";

export function Orders() {
  const [orders, setOrders] = React.useState(ORDERS);
  const [text, setText] = React.useState("");
  const [state, setState] = React.useState<State | typeof ANY>(ANY);
  const [by, setBy] = React.useState(ANY);
  const [chosen, setChosen] = React.useState<ReadonlySet<string>>(new Set());
  const wide = useMedia("(min-width: 1200px)");
  // There is room beside the table on a wide screen, so an order is open from the start.
  const [open, setOpen] = React.useState<string | null>(wide ? "SO-1053" : null);
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(t);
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
  const clear = () => {
    setText("");
    setState(ANY);
    setBy(ANY);
  };
  const remove = (id: string) => {
    setOrders((l) => l.filter((o) => o.id !== id));
    setOpen(null);
    toast.add({ title: `${id} is deleted`, type: "info" });
  };
  const table = (
    <ContextMenu>
      <ContextMenuTrigger className="flex min-h-0 flex-1 select-auto flex-col">
        <DataTable
          label="Orders"
          noun="orders"
          rows={rows}
          columns={order ? BESIDE : COLUMNS}
          rowId={(o) => o.id}
          size={25}
          selected={chosen}
          onSelectedChange={setChosen}
          onRowClick={(o) => setOpen(o.id)}
          active={open}
          loading={loading}
          className="flex-1 bg-card [--box-x:1rem] sm:[--box-x:1.5rem]"
          empty={
            <Empty
              picture={<Pipo pose={think} />}
              title="No order fits"
              action={
                <Button variant="outline" onClick={clear}>
                  Clear the filters
                </Button>
              }
            >
              Try another word, or fewer filters.
            </Empty>
          }
        />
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
      fill
      crumbs={[{ label: "Home", href: "#/screens/dashboard" }, { label: "Orders" }]}
    >
      <div className="flex shrink-0 flex-col gap-3 border-b border-border px-4 py-4 sm:px-6">
        <PageHeader title="Orders">
          <Button variant="outline" className="max-sm:hidden">
            <IconDownload />
            Export
          </Button>
          <Button>
            <IconPlus />
            New order
          </Button>
        </PageHeader>
        <div className="flex flex-wrap items-center gap-2">
          <InputGroup className="w-full sm:w-72">
            <InputGroupAddon>
              <IconSearch />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              aria-label="Search orders"
              placeholder="Number, customer or goods"
              value={text}
              onValueChange={setText}
            />
            {text && (
              <InputGroupButton
                aria-label="Clear the search"
                className="starting:scale-(--m-tick) starting:opacity-0"
                onClick={() => setText("")}
              >
                <IconX />
              </InputGroupButton>
            )}
          </InputGroup>
          <SelectField
            aria-label="State"
            className="w-40 max-sm:flex-1"
            icon={<IconFilter />}
            value={state}
            onValueChange={(v) => setState(v ?? ANY)}
            options={[
              { value: ANY, label: "Any state" },
              ...STATES.map((s) => ({ value: s, label: s })),
            ]}
          />
          <SelectField
            aria-label="Handled by"
            className="w-44 max-sm:flex-1"
            value={by}
            onValueChange={(v) => setBy(v ?? ANY)}
            options={[
              { value: ANY, label: "Anyone" },
              ...PEOPLE.map((p) => ({ value: p, label: p })),
            ]}
          />
          <TagList>
            {state !== ANY && (
              <Tag key="state" onRemove={() => setState(ANY)}>
                {state}
              </Tag>
            )}
            {by !== ANY && (
              <Tag key="by" onRemove={() => setBy(ANY)}>
                {by}
              </Tag>
            )}
          </TagList>
          <div className="ml-auto flex h-(--h-md) items-center gap-2 text-(length:--fs-control) max-sm:hidden">
            <Presence row>
              {chosen.size > 0 && (
                <div key="chosen" className="flex items-center gap-2 whitespace-nowrap">
                  <span className="tabular-nums">{chosen.size} chosen</span>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      toast.add({ title: `${chosen.size} trucks booked`, type: "success" });
                      setChosen(new Set());
                    }}
                  >
                    <IconTruck />
                    Book trucks
                  </Button>
                </div>
              )}
            </Presence>
          </div>
        </div>
      </div>
      {wide ? (
        <ResizableGroup className="min-h-0 flex-1">
          <ResizablePanel defaultSize="69%" minSize="45%" className="flex flex-col">
            {table}
          </ResizablePanel>
          {order && (
            <>
              <ResizableHandle label="Width of the order" />
              <ResizablePanel
                defaultSize="31%"
                minSize="340px"
                className="flex flex-col bg-background"
              >
                {/* It comes in from its side once. From order to order it answers at once. */}
                <div className="flex min-h-0 flex-1 flex-col transition-[opacity,translate] duration-(--m-box) ease-(--ease-glide) starting:translate-x-(--m-slide) starting:opacity-0">
                  <OrderPanel
                    key={order.id}
                    order={order}
                    onDelete={remove}
                    head={
                      <IconButton
                        label="Close the order"
                        size="icon-sm"
                        onClick={() => setOpen(null)}
                      >
                        <IconX />
                      </IconButton>
                    }
                  />
                </div>
              </ResizablePanel>
            </>
          )}
        </ResizableGroup>
      ) : (
        <>
          {table}
          <PhonePanel order={order} onClose={() => setOpen(null)} onDelete={remove} />
        </>
      )}
    </AppShell>
  );
}
function PhonePanel({
  order,
  onClose,
  onDelete,
}: {
  order: Order | undefined;
  onClose: () => void;
  onDelete: (id: string) => void;
}) {
  // The last order stays in the drawer while it slides away.
  const [last, setLast] = React.useState(order);
  if (order && order !== last) setLast(order);
  return (
    <Drawer side="bottom" open={!!order} onOpenChange={(on) => !on && onClose()}>
      <DrawerContent>
        <DrawerTitle className="sr-only">{last?.id}</DrawerTitle>
        {last && <OrderPanel order={last} onDelete={onDelete} head={<span className="w-8" />} />}
      </DrawerContent>
    </Drawer>
  );
}
