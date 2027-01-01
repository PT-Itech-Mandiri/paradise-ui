"use client";
import {
  IconDownload,
  IconFileInvoice,
  IconPackage,
  IconPlus,
  IconTruck,
  IconUserPlus,
} from "@tabler/icons-react";
import * as React from "react";
import { AppShell } from "@/registry/paradise/components/app-shell";
import { Presence, Turn } from "@/registry/paradise/lib/motion";
import { Alert } from "@/registry/paradise/ui/alert";
import { Badge, type BadgeVariant } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import { Card, CardAction, CardBody, CardHeader, CardTitle } from "@/registry/paradise/ui/card";
import {
  AreaChartView,
  BarChartView,
  DonutChart,
  LineChartView,
  RankBars,
  Sparkline,
} from "@/registry/paradise/ui/chart";
import { Bento, type BentoItem } from "@/registry/paradise/ui/bento";
import { type DateRange, DateRangePicker } from "@/registry/paradise/ui/date-picker";
import { EditableTable } from "@/registry/paradise/ui/editable-table";
import { Kanban } from "@/registry/paradise/ui/kanban";
import { Link } from "@/registry/paradise/ui/link";
import { Meter } from "@/registry/paradise/ui/meter";
import { Progress } from "@/registry/paradise/ui/progress";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { Skeleton } from "@/registry/paradise/ui/skeleton";
import { Stat } from "@/registry/paradise/ui/stat";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/paradise/ui/table";
import { Timeline, TimelineItem } from "@/registry/paradise/ui/timeline";
import { toast } from "@/registry/paradise/ui/toast";
import { PageHeader } from "@/registry/paradise/ui/top-bar";
import { DUE, GROUPS, MONTHS, RACKS, type State, TONS, WEEKS } from "./data";
import { BOARD, COUNTS, COUNT_COLUMNS, TILES } from "./work";

const STATE: Record<State, BadgeVariant> = {
  Late: "destructive",
  Packing: "warning",
  "On the road": "info",
  Delivered: "success",
};
const tons = (n: number) => `${n.toLocaleString("en")} t`;

export function Dashboard() {
  const [view, setView] = React.useState<"months" | "groups">("months");
  const [range, setRange] = React.useState<DateRange | undefined>({
    from: new Date(2026, 6, 1),
    to: new Date(2026, 11, 31),
  });
  const [warned, setWarned] = React.useState(true);
  const [tiles, setTiles] = React.useState<BentoItem[]>(TILES);
  const [board, setBoard] = React.useState(BOARD);
  const [counts, setCounts] = React.useState(COUNTS);
  const [counting, setCounting] = React.useState(false);
  const count = () => {
    setCounting(true);
    setTimeout(() => setCounting(false), 1200);
  };
  return (
    <AppShell page="dashboard" crumbs={[{ label: "Home" }]}>
      <PageHeader title="Good morning, Mira" note="Five orders are due before the holidays.">
        <DateRangePicker
          aria-label="Dates of the numbers"
          value={range}
          onValueChange={setRange}
          className="w-auto"
        />
        <Button
          variant="outline"
          onClick={() =>
            toast.add({
              title: "The report is ready",
              description: "December, 4 pages",
              type: "success",
            })
          }
        >
          <IconDownload />
          Report
        </Button>
        <Button render={<a href="#/screens/quotation" />} nativeButton={false}>
          <IconPlus />
          New quotation
        </Button>
      </PageHeader>
      <Presence>
        {warned && (
          <Alert
            key="rack"
            tone="warning"
            title="Rack B is nearly full"
            onClose={() => setWarned(false)}
          >
            41 tons of 6 inch pipe arrive on Friday.{" "}
            <Link href="#/screens/product">Find room for them</Link>
          </Alert>
        )}
      </Presence>
      <div className="grid grid-cols-2 gap-(--gap-box) lg:grid-cols-4">
        <Stat label="Sold in December" value="1,084" unit="t" change={8} note="on November">
          <Sparkline
            label="Rising since September"
            values={[771, 831, 789, 899, 938, 1084]}
            className="mt-2"
          />
        </Stat>
        <Stat label="Open quotations" value="49" change={-6} good={false} note="on last week">
          <Sparkline
            label="52, now 49"
            color="var(--chart-2)"
            values={[34, 41, 38, 47, 44, 52, 49]}
            className="mt-2"
          />
        </Stat>
        <Stat label="Delivered on time" value="94" unit="%" change={3} note="on November">
          <Sparkline
            label="Rising to 94 percent"
            color="var(--chart-3)"
            values={[88, 90, 87, 91, 91, 94]}
            className="mt-2"
          />
        </Stat>
        <Stat label="Days to pay" value="37" change={-4} note="on November">
          <Sparkline
            label="Falling to 37 days"
            color="var(--chart-4)"
            values={[44, 43, 45, 41, 41, 37]}
            className="mt-2"
          />
        </Stat>
      </div>
      <div className="grid grid-cols-1 gap-(--gap-box) lg:grid-cols-[1.7fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Tons sold</CardTitle>
            <CardAction>
              <SegmentedControl
                size="sm"
                label="Show tons sold by"
                value={view}
                onValueChange={setView}
                options={[
                  { value: "months", label: "Months" },
                  { value: "groups", label: "Groups" },
                ]}
              />
            </CardAction>
          </CardHeader>
          <CardBody className="min-h-76">
            <Turn as="div" way="side" on={view === "months" ? 0 : 1}>
              {view === "months" ? (
                <BarChartView
                  label="Tons sold in each month by group"
                  stacked
                  data={MONTHS}
                  x="month"
                  format={tons}
                  series={[
                    { key: "pipe", label: "Pipe" },
                    { key: "fittings", label: "Fittings" },
                    { key: "valves", label: "Valves" },
                  ]}
                />
              ) : (
                <DonutChart
                  label="Tons sold in December by group"
                  parts={GROUPS}
                  format={tons}
                  totalLabel="in December"
                  className="pt-6"
                />
              )}
            </Turn>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Room in the warehouse</CardTitle>
            <CardAction>
              <Button variant="ghost" size="sm" loading={counting} onClick={count}>
                Count again
              </Button>
            </CardAction>
          </CardHeader>
          <CardBody className="flex flex-col gap-4">
            <Turn as="div" way="fade" on={counting} className="flex flex-col gap-4">
              {RACKS.map((r) =>
                counting ? (
                  <Skeleton key={r.label} className="h-9" />
                ) : (
                  <Meter key={r.label} label={r.label} value={r.value} tone={r.tone} />
                ),
              )}
            </Turn>
            <Progress
              label="Year count, 312 of 480 shelves"
              value={65}
              className="mt-auto border-t border-border pt-4"
            />
          </CardBody>
        </Card>
      </div>
      <div className="grid grid-cols-1 gap-(--gap-box) lg:grid-cols-[1.7fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Due soon</CardTitle>
            <CardAction>
              <Link href="#/screens/orders" className="text-(length:--fs-control) font-semibold">
                All orders
              </Link>
            </CardAction>
          </CardHeader>
          <Table label="Orders that are due soon">
            <TableHead>
              <tr>
                <TableHeader>Order</TableHeader>
                <TableHeader>Customer</TableHeader>
                <TableHeader className="max-xl:hidden">Goods</TableHeader>
                <TableHeader align="end">Tons</TableHeader>
                <TableHeader>Due</TableHeader>
                <TableHeader>State</TableHeader>
              </tr>
            </TableHead>
            <TableBody>
              {DUE.map((o) => (
                <TableRow key={o.id}>
                  <TableCell className="font-semibold whitespace-nowrap">{o.id}</TableCell>
                  <TableCell className="min-w-36">{o.customer}</TableCell>
                  <TableCell className="text-muted-foreground max-xl:hidden">{o.goods}</TableCell>
                  <TableCell align="end">{o.tons.toFixed(1)}</TableCell>
                  <TableCell className="whitespace-nowrap">{o.due}</TableCell>
                  <TableCell>
                    <Badge dot variant={STATE[o.state]}>
                      {o.state}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Today</CardTitle>
          </CardHeader>
          <CardBody>
            <Timeline>
              <TimelineItem
                icon={<IconTruck />}
                tone="success"
                title="SO-1051 left for Contoso Water"
                time="09:40"
              >
                2 pallets, truck 7
              </TimelineItem>
              <TimelineItem
                icon={<IconFileInvoice />}
                tone="primary"
                title="Quotation QT-338 accepted"
                time="09:12"
              />
              <TimelineItem
                icon={<IconPackage />}
                tone="warning"
                title="8 gaskets missing in SO-1047"
                time="08:55"
              />
              <TimelineItem
                icon={<IconUserPlus />}
                title="Tom Valve joined the team"
                time="08:30"
              />
            </Timeline>
          </CardBody>
        </Card>
      </div>
      <div className="grid grid-cols-1 gap-(--gap-box) lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quotations asked and won</CardTitle>
          </CardHeader>
          <CardBody>
            <LineChartView
              label="Quotations asked and won in each week"
              data={WEEKS}
              x="week"
              height={200}
              series={[
                { key: "asked", label: "Asked" },
                { key: "won", label: "Won" },
              ]}
            />
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>In and out of the yard</CardTitle>
          </CardHeader>
          <CardBody>
            <AreaChartView
              label="Tons in and out of the yard in each day of this week"
              data={TONS}
              x="day"
              height={200}
              format={tons}
              series={[
                { key: "in", label: "In", color: "var(--chart-3)" },
                { key: "out", label: "Out", color: "var(--chart-2)" },
              ]}
            />
          </CardBody>
        </Card>
      </div>
      <Bento label="Goods and counts" items={tiles} onItemsChange={setTiles}>
        {(t) =>
          t.id === "goods" ? (
            <>
              <h2 className="mb-3 font-heading font-(weight:--w-title)">Tons by goods</h2>
              <RankBars label="Tons by goods in December" items={GROUPS} format={tons} />
            </>
          ) : (
            <>
              <h2 className="mb-3 font-heading font-(weight:--w-title)">Counts to check</h2>
              <EditableTable
                label="Counts to check"
                rows={counts}
                onRowsChange={setCounts}
                columns={COUNT_COLUMNS}
                rowId={(c) => c.id}
                rowName={(c) => c.item}
              />
            </>
          )
        }
      </Bento>
      <Card>
        <CardHeader>
          <CardTitle>Work of this week</CardTitle>
        </CardHeader>
        <CardBody>
          <Kanban
            label="Orders of this week"
            columns={board}
            onColumnsChange={setBoard}
            cardName={(c) => c.id}
          >
            {(c) => (
              <>
                <p className="font-semibold">{c.id}</p>
                <p className="text-(length:--fs-small) text-muted-foreground">{c.customer}</p>
              </>
            )}
          </Kanban>
        </CardBody>
      </Card>
    </AppShell>
  );
}
